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
  - [ ] Google OAuth (owner signs in; `CLIENT_URL=http://localhost:5173` is set in `server/.env.development`)
  - [x] Post create, edit, delete, including slug collisions on create and on edit (edit retry left a stale excerpt: fixed in `78b6b18`, an existing bug, not caused by the migration)
  - [x] Comment create, edit, delete
  - [x] Profile pages, including a different-case username URL (`/user/tom` for `Tom`)
  - [x] Legacy UUID post URL returns a clean 404 (redirect was removed in `a5bcb59`)
  - [x] `/sitemap.xml` (52 URLs: home + 51 prod posts)
  - [x] `/health`
- [ ] Railway cutover checklist written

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
