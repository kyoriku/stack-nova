# MySQL to Postgres migration

Goal: move StackNova's database from MySQL to Postgres on Railway to cut costs. The site stays live; everything is rehearsed locally first.

Rules: work on `update/postgres-migration`, don't push or merge until cutover, don't touch Railway or production data (the owner does the cutover).

## Code changes
- [x] `mysql2` replaced by `pg` + `pg-hstore` (`mysql2` kept as a devDependency for the copy script; remove after cutover)
- [x] `config/connection.js`: `postgres` dialect, `DB_HOST`/`DB_PORT` (default localhost/5432), SSL only on the `DATABASE_URL` branch (`DB_SSL=false` turns it off)
- [x] `db/schema.sql` is a Postgres `CREATE DATABASE`
- [x] One-off slug scripts removed (were gitignored in `server/db-migration/`; moved to the macOS Trash)
- [x] Emails stored lowercased (model setter) and lowercased on login and Google OAuth lookup
- [x] Usernames case-insensitive like MySQL: unique index on `lower(username)`, case-insensitive profile lookup, profile cache keys lowercased
- [x] UUID guards: comment `PUT`/`DELETE /:id` and comment `post_id` (`utils/uuidUtils.js`)
- [x] Mass-assignment fixes: `createUser` takes only username/email/password, `updatePost` only title/content
- [x] `seeds/seed.js` imported a missing `config/redis`; now `config/redisCache`
- [x] `scripts/copy-mysql-to-postgres.js`: pre-flight checks, copy in one transaction, row and timestamp verification
  - Pre-flight fails on emails/usernames differing only by case, orphaned FKs, or source columns with data that the models don't have
  - Source columns missing from the models but NULL in every row are skipped (local MySQL `user` has stray all-NULL `user_id`/`post_id` from old `sync({ alter })` runs; prod may too)

## Local rehearsal
- [x] App boots against an empty local Postgres and `sync()` builds the schema
- [x] Seed runs on Postgres
- [x] API smoke test on seeded Postgres: mixed-case signup/login, case-insensitive duplicate username/email rejected, profile by other-case URL, UUID guards return 404, slug collisions get -1/-2, update ignores injected `user_id`/`id`, comment CRUD, sitemap, health
- [x] Copy script tested end to end from old local MySQL dev data into a scratch Postgres DB (verification passed, rerun refused)
- [x] Owner dumped prod (`~/Downloads/stacknova-prod.sql`, 2026-12-07; keep until cutover is done) and it's loaded into local MySQL `stacknova_db`
- [x] Copy script `--check` passes against the prod copy: 14 users / 51 posts / 50 comments, no case collisions, no orphans, no stray columns, no emails with uppercase
- [x] Copy script ran into local Postgres `stacknova_db` and verification passed
- [ ] Browser checks against Postgres:
  - [x] Email/password login, including a mixed-case email (test account `MigrationTester`, credentials in `server/.env.development` comments)
  - [x] Google OAuth: owner's existing Google account (`Austin`) matched after the copy, no duplicate user created
  - [x] Post create, edit, delete, including slug collisions on create and on edit (edit retry left a stale excerpt: fixed in `5cd4923`, an existing bug, not caused by the migration)
  - [x] Comment create, edit, delete
  - [x] Profile pages, including a different-case username URL (`/user/tom` for `Tom`)
  - [x] Legacy UUID post URL returns a clean 404 (redirect was removed in `a5bcb59`)
  - [x] `/sitemap.xml` (52 URLs: home + 51 prod posts)
  - [x] `/health`
- [x] Railway cutover checklist written (below)

Test rows created during the checks live only in local Postgres; the cutover copies Railway MySQL directly, so none of them reach prod.

## Local setup
- Postgres: Homebrew `postgresql@17` on localhost:5432, trust auth, user `austin`
- `server/.env.development` (gitignored) points `DB_*` at local Postgres; the old MySQL credentials are kept there as comments
- Local `stacknova_db` in Postgres holds the prod copy (browser checks will add test rows)
- MySQL: Homebrew `mysql` (start with `brew services run mysql`)
- Client dev server runs on port 5173 (3000 is used by another project); see `.claude/launch.json` (gitignored)

## Running the copy locally
```bash
cd server
MYSQL_URL=mysql://root:URL_ENCODED_PASSWORD@localhost:3306/stacknova_db \
POSTGRES_URL=postgres://localhost:5432/stacknova_db \
DB_SSL=false node scripts/copy-mysql-to-postgres.js --check
```
Drop `--check` to copy. The target must be empty; the script refuses otherwise.

## Railway cutover checklist

Do the copy and the switch at a quiet time: anything written to MySQL between the copy (step 7) and the new deploy (step 9) is not carried over. Step 11 checks for that.

### Before (live site unaffected)
1. ~~Merge PR #233 (password-hash fix), then rebase this branch onto `main`.~~ Done 2026-12-07 (`00fd124`).
2. Push `update/postgres-migration` and open a PR. Don't merge yet.
3. In the Railway project: **+ New → Database → PostgreSQL**. Keep the service name `Postgres` (step 8 references it by name).
4. Turn on **Settings → Networking → Public Access** for Postgres, and for MySQL if it's off. The copy runs from your machine and needs both public URLs.
5. Note the app service's current `DATABASE_URL` value (the MySQL reference) for rollback.
6. Dry run from your machine. It creates the empty schema on Railway Postgres and runs the pre-flight checks; it copies no rows:
   ```bash
   cd ~/projects/personal/stack-nova/server
   read -rs "MYSQL_URL?MySQL MYSQL_PUBLIC_URL: "; echo
   read -rs "POSTGRES_URL?Postgres DATABASE_PUBLIC_URL: "; echo
   export MYSQL_URL POSTGRES_URL MYSQL_SSL=true NODE_ENV=production
   node scripts/copy-mysql-to-postgres.js --check
   ```
   Expect `Pre-flight checks passed.` If MySQL refuses the connection, retry with `MYSQL_SSL=false`.

### Cutover (a few minutes)
7. Same terminal: `node scripts/copy-mysql-to-postgres.js`. Expect `Verification passed` and matching counts. Write the counts down.
8. App service → Variables: set `DATABASE_URL` to `${{Postgres.DATABASE_URL}}`. **Alt-click Deploy** to save it without redeploying, so the running MySQL deployment keeps going.
9. Merge the PR. The autodeploy builds the new code with the new `DATABASE_URL`; the old deployment serves until the new one is up. Check the deploy picked up the variable (no staged-changes banner left).
10. Smoke test prod: `/health` says `"database":"Connected"`, homepage, a post, your profile, Google login, create and delete a comment, `/sitemap.xml`.
11. Compare MySQL's row counts (Data tab) with step 7. If any table grew, those rows were written during the window and need copying by hand.

### After
12. Turn off Public Access on both databases. This also makes the MySQL password pasted in the migration chat useless from outside.
13. Pause MySQL: on its active deployment, **⋮ → Remove**. Confirm the volume is still listed afterwards. Keep `~/Downloads/stacknova-prod.sql`.
14. After a week without problems: delete the MySQL service, then a cleanup PR removing `mysql2`, the copy script and this file, followed by the Dependabot `npm update` pass.

### Rollback (any time before MySQL is deleted)
Set `DATABASE_URL` back to the value from step 5 (alt-click Deploy), then revert the merge on GitHub; the autodeploy brings back the MySQL code. Anything written to Postgres after cutover has to be copied back by hand.

### Notes
- SSL: Railway Postgres uses an SSL-enabled image and the app keeps SSL on for `DATABASE_URL`. If the deploy fails with an SSL error, set `DB_SSL=false` on the app service.
- Redis: no flush needed. Post cache keys and data are unchanged; profile cache keys are now lowercase, so the old mixed-case ones are never read and expire within 24h.
- Sessions survive the switch: they live in Redis and user ids are preserved.
