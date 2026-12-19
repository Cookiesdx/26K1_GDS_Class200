const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp, PUBLIC_CASES, normalize, call } = require('./helpers');
const pool = require('../src/db/pool');
const golden = require('./golden/api.json');

const app = createApp();

test('public API matches golden fixtures', async (t) => {
  for (const c of PUBLIC_CASES) {
    await t.test(c.name, async () => {
      const res = await call(app, c);
      assert.equal(res.status, golden[c.name].status, `${c.name}: status`);
      assert.deepEqual(normalize(res.body), golden[c.name].body, `${c.name}: body`);
    });
  }
});

after(() => pool.end());
