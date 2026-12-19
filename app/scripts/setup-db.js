/* Nạp dữ liệu vào PostgreSQL bằng công cụ gốc:  node scripts/setup-db.js [--reset]
   Yêu cầu: psql có trong PATH; database mặc định gis (đổi bằng PGDATABASE).
   Không cần psql? Không còn nhánh Node — xem techdept.md để biết lịch sử. */
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const DB = process.env.PGDATABASE || 'gis';
const ADMIN_DB = 'postgres';
const reset = process.argv.includes('--reset');
const dumpFile = path.join(__dirname, '..', 'db', 'du_lieu_bao_tang.sql');
const grantsFile = path.join(__dirname, '..', 'db', 'grants.sql');

const sqlLiteral = (s) => `'${String(s).replace(/'/g, "''")}'`;
const sqlIdent = (s) => `"${String(s).replace(/"/g, '""')}"`;

function psql(args, { capture = false, allowFail = false } = {}) {
  const r = spawnSync('psql', args, { env: process.env, encoding: 'utf8', stdio: capture ? ['ignore', 'pipe', 'pipe'] : 'inherit' });
  if (r.error) {
    console.error('Không chạy được psql. Hãy cài PostgreSQL client và thêm vào PATH.');
    process.exit(1);
  }
  if (r.status !== 0 && !allowFail) {
    if (capture) process.stderr.write(r.stderr || '');
    process.exit(r.status || 1);
  }
  return r;
}

const dbExists = () => psql(['-d', ADMIN_DB, '-tAc', `SELECT 1 FROM pg_database WHERE datname = ${sqlLiteral(DB)}`], { capture: true }).stdout.trim() === '1';
const schemaExists = () => psql(['-d', DB, '-tAc', "SELECT 1 FROM information_schema.schemata WHERE schema_name = 'bao_tang'"], { capture: true }).stdout.trim() === '1';

if (!fs.existsSync(dumpFile)) { console.error('Thiếu', dumpFile); process.exit(1); }
if (!fs.existsSync(grantsFile)) { console.error('Thiếu', grantsFile); process.exit(1); }

psql(['--version'], { capture: true });

if (!dbExists()) {
  psql(['-d', ADMIN_DB, '-v', 'ON_ERROR_STOP=1', '-c', `CREATE DATABASE ${sqlIdent(DB)}`]);
  console.log(`Đã tạo database ${DB}.`);
}

psql(['-d', DB, '-v', 'ON_ERROR_STOP=1', '-c', 'CREATE EXTENSION IF NOT EXISTS postgis; CREATE EXTENSION IF NOT EXISTS unaccent;']);

if (reset && schemaExists()) {
  psql(['-d', DB, '-v', 'ON_ERROR_STOP=1', '-c', 'DROP SCHEMA IF EXISTS bao_tang CASCADE']);
}

if (schemaExists()) {
  console.log('Schema bao_tang đã có, bỏ qua bước nạp dữ liệu (dùng --reset để nạp lại).');
} else {
  psql(['-d', DB, '-v', 'ON_ERROR_STOP=1', '--single-transaction', '-f', dumpFile]);
  console.log('Đã nạp db/du_lieu_bao_tang.sql.');
}

const grants = psql(['-d', DB, '-v', 'ON_ERROR_STOP=1', '-f', grantsFile], { allowFail: true });
if (grants.status !== 0) {
  console.warn('Bỏ qua db/grants.sql: cần quyền tạo role webgis_viewer. Dump và schema vẫn hợp lệ.');
}

const counts = psql(['-d', DB, '-tAc', 'SELECT (SELECT count(*) FROM bao_tang.museums), (SELECT count(*) FROM bao_tang.exhibits)'], { capture: true });
console.log(`Xong: database ${DB} — museums, exhibits = ${counts.stdout.trim()}`);
