// One-off copy of all data from the MySQL database into an empty Postgres database.
//
// Usage (from server/):
//   MYSQL_URL=mysql://user:pass@host:3306/db \
//   POSTGRES_URL=postgres://user:pass@host:5432/db \
//   node scripts/copy-mysql-to-postgres.js [--check]
//
//   --check        run the pre-flight checks and print counts; copies no rows
//                  (it still creates the empty schema on the target, as app startup would)
//   DB_SSL=false   target Postgres without SSL (local); SSL is on by default
//   MYSQL_SSL=true source MySQL over SSL
//
// Rows are read raw and written with queryInterface.bulkInsert, never through the
// models: User's beforeCreate hook would re-hash the bcrypt passwords. Ids and
// timestamps are copied as-is. Emails are lowercased (after checking that no two
// differ only by case).

const { Sequelize, QueryTypes } = require('sequelize');

const { MYSQL_URL, POSTGRES_URL } = process.env;
const CHECK_ONLY = process.argv.includes('--check');
const TABLES = ['user', 'post', 'comment']; // FK order
const BATCH_SIZE = 500;

if (!MYSQL_URL || !POSTGRES_URL) {
  console.error('Set MYSQL_URL and POSTGRES_URL.');
  process.exit(1);
}

// Bind the app's models to the target database (connection.js reads DATABASE_URL)
process.env.DATABASE_URL = POSTGRES_URL;
const target = require('../config/connection');
require('../models');

const source = new Sequelize(MYSQL_URL, {
  dialect: 'mysql',
  timezone: '+00:00', // Sequelize stored DATETIMEs as UTC; read them back as UTC
  logging: false,
  dialectOptions: process.env.MYSQL_SSL === 'true' ? { ssl: { rejectUnauthorized: false } } : {},
});

const fail = (msg) => {
  const err = new Error(msg);
  err.preflight = true;
  throw err;
};

const sourceRows = (table) => source.query(`SELECT * FROM \`${table}\``, { type: QueryTypes.SELECT });

const sourceCount = async (table) =>
  (await source.query(`SELECT COUNT(*) AS n FROM \`${table}\``, { type: QueryTypes.SELECT }))[0].n;

const targetCount = async (table) =>
  Number((await target.query(`SELECT COUNT(*) AS n FROM "${table}"`, { type: QueryTypes.SELECT }))[0].n);

const targetColumns = async (table) =>
  (await target.query(
    `SELECT column_name FROM information_schema.columns WHERE table_schema = current_schema() AND table_name = :table`,
    { replacements: { table }, type: QueryTypes.SELECT }
  )).map((r) => r.column_name);

// Normalize a value so source and target rows can be compared
const norm = (v) => {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.toISOString();
  return String(v);
};

// Find values that collide once lowercased
const caseCollisions = (rows, column) => {
  const seen = new Map();
  for (const row of rows) {
    const key = String(row[column]).toLowerCase();
    seen.set(key, [...(seen.get(key) || []), row[column]]);
  }
  return [...seen.values()].filter((vals) => vals.length > 1);
};

async function preflight(data) {
  const problems = [];

  // Columns: every source column must exist in the target. Leftover columns that
  // are NULL in every row (old sync({ alter }) debris) are dropped with a warning;
  // anything holding data stops the copy.
  for (const table of TABLES) {
    const cols = await targetColumns(table);
    const srcCols = data[table].length ? Object.keys(data[table][0]) : [];
    for (const col of srcCols.filter((c) => !cols.includes(c))) {
      const nonNull = data[table].filter((r) => r[col] !== null).length;
      if (nonNull) {
        problems.push(`${table}.${col}: not in target, and ${nonNull} row(s) have data in it`);
      } else {
        console.warn(`Skipping ${table}.${col}: not in target and NULL in every row.`);
        data[table].forEach((r) => delete r[col]);
      }
    }
  }

  // Emails and usernames that differ only by case
  for (const column of ['email', 'username']) {
    for (const group of caseCollisions(data.user, column)) {
      problems.push(`user.${column} differs only by case: ${group.join(' / ')}`);
    }
  }

  // Orphans: Postgres enforces the foreign keys on insert
  const ids = (table) => new Set(data[table].map((r) => r.id));
  const userIds = ids('user');
  const postIds = ids('post');
  const orphans = [
    ['post', 'user_id', userIds],
    ['comment', 'user_id', userIds],
    ['comment', 'post_id', postIds],
  ];
  for (const [table, column, parents] of orphans) {
    const bad = data[table].filter((r) => r[column] !== null && !parents.has(r[column]));
    if (bad.length) problems.push(`${table}.${column}: ${bad.length} row(s) point at missing rows, e.g. ${bad[0].id}`);
  }

  return problems;
}

async function verify(data) {
  const mismatches = [];

  for (const table of TABLES) {
    const copied = await target.query(`SELECT * FROM "${table}"`, { type: QueryTypes.SELECT });
    const byId = new Map(copied.map((r) => [String(r.id).toLowerCase(), r]));

    for (const row of data[table]) {
      const got = byId.get(String(row.id).toLowerCase());
      if (!got) {
        mismatches.push(`${table} ${row.id}: missing in target`);
        continue;
      }
      for (const [col, val] of Object.entries(row)) {
        const a = col === 'id' || col.endsWith('_id') ? norm(val)?.toLowerCase() : norm(val);
        const b = col === 'id' || col.endsWith('_id') ? norm(got[col])?.toLowerCase() : norm(got[col]);
        if (a !== b) mismatches.push(`${table} ${row.id}.${col}: ${a} != ${b}`);
      }
    }

    // Compare timestamps as stored text on both sides, so a timezone shift in
    // parsing can't hide behind a round trip
    const fmt = (rows) => new Map(rows.map((r) => [String(r.id).toLowerCase(), `${r.c}|${r.u}`]));
    const srcTs = fmt(await source.query(
      `SELECT id, DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') AS c, DATE_FORMAT(updated_at, '%Y-%m-%d %H:%i:%s') AS u FROM \`${table}\``,
      { type: QueryTypes.SELECT }
    ));
    const dstTs = fmt(await target.query(
      `SELECT id::text AS id, to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') AS c, to_char(updated_at AT TIME ZONE 'UTC', 'YYYY-MM-DD HH24:MI:SS') AS u FROM "${table}"`,
      { type: QueryTypes.SELECT }
    ));
    for (const [id, ts] of srcTs) {
      if (dstTs.get(id) !== ts) mismatches.push(`${table} ${id} timestamps: ${ts} != ${dstTs.get(id)}`);
    }
  }

  return mismatches;
}

async function main() {
  await source.authenticate();
  await target.authenticate();

  // Create the schema on an empty target the same way the app does at startup
  await target.sync();

  for (const table of TABLES) {
    const n = await targetCount(table);
    if (n > 0) fail(`Target table "${table}" already has ${n} row(s). Refusing to copy into a non-empty database.`);
  }

  const data = {};
  for (const table of TABLES) data[table] = await sourceRows(table);

  const problems = await preflight(data);
  if (problems.length) {
    console.error('Pre-flight checks failed:');
    problems.forEach((p) => console.error(`  - ${p}`));
    fail('Fix the source data (or the script) and run again. Nothing was written.');
  }
  console.log('Pre-flight checks passed.');

  if (!CHECK_ONLY) {
    const rowsFor = (table) =>
      table === 'user'
        ? data.user.map((r) => ({ ...r, email: String(r.email).trim().toLowerCase() }))
        : data[table];

    await target.transaction(async (transaction) => {
      const qi = target.getQueryInterface();
      for (const table of TABLES) {
        const rows = rowsFor(table);
        for (let i = 0; i < rows.length; i += BATCH_SIZE) {
          await qi.bulkInsert(table, rows.slice(i, i + BATCH_SIZE), { transaction });
        }
        console.log(`Copied ${rows.length} ${table} row(s).`);
      }
    });

    // Compare against what was written (emails as normalized)
    const expected = { ...data, user: data.user.map((r) => ({ ...r, email: String(r.email).trim().toLowerCase() })) };
    const mismatches = await verify(expected);
    if (mismatches.length) {
      console.error(`Verification found ${mismatches.length} mismatch(es):`);
      mismatches.slice(0, 20).forEach((m) => console.error(`  - ${m}`));
      process.exitCode = 1;
    } else {
      console.log('Verification passed: every row and timestamp matches the source.');
    }
  }

  console.log('\nRow counts      mysql  postgres');
  for (const table of TABLES) {
    console.log(`  ${table.padEnd(12)} ${String(await sourceCount(table)).padStart(6)}  ${String(await targetCount(table)).padStart(8)}`);
  }
  if (CHECK_ONLY) console.log('\n--check: no rows were copied.');
}

main()
  .catch((err) => {
    console.error(err.preflight ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await source.close();
    await target.close();
  });
