/* Chụp fixture vàng cho API công khai: node tests/capture-golden.js */
const fs = require('fs');
const path = require('path');
const pool = require('../src/db/pool');
const { createApp, PUBLIC_CASES, normalize, call } = require('./helpers');

(async () => {
  const app = createApp();
  const out = {};
  for (const c of PUBLIC_CASES) {
    const res = await call(app, c);
    out[c.name] = { status: res.status, body: normalize(res.body) };
  }
  fs.writeFileSync(path.join(__dirname, 'golden', 'api.json'), JSON.stringify(out, null, 2) + '\n');
  console.log(`Đã chụp ${Object.keys(out).length} fixture vào tests/golden/api.json`);
  await pool.end();
})().catch(async (e) => { console.error(e); await pool.end(); process.exit(1); });
