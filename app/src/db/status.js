const pool = require('./pool');
const cfg = require('../config/env');

async function logDbStatus() {
  try {
    const { rows } = await pool.query(`
      SELECT current_database() AS db, current_user AS usr,
             inet_server_addr()::text AS host, inet_server_port() AS port,
             (SELECT count(*) FROM museums)::int AS museums,
             (SELECT count(*) FROM exhibits)::int AS exhibits`);
    const r = rows[0];
    console.log(`[db] ${r.db} @ ${r.host || cfg.db.host}:${r.port || cfg.db.port} as ${r.usr} — ${r.museums} museums, ${r.exhibits} exhibits`);
  } catch (e) {
    console.error(`[db] connection FAILED (${cfg.db.database} @ ${cfg.db.host}:${cfg.db.port}): ${e.message}`);
    process.exitCode = 1;
    throw e;
  }
}

module.exports = { logDbStatus };
