const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { logDbStatus } = require('../src/db/status');
const pool = require('../src/db/pool');
const golden = require('./golden/api.json');

test('logDbStatus reports database and row counts', async () => {
  const lines = [];
  const original = console.log;
  console.log = (...args) => lines.push(args.join(' '));
  try {
    await logDbStatus();
  } finally {
    console.log = original;
  }
  const expectedDb = process.env.PGDATABASE || 'gis';
  assert.equal(lines.length, 1);
  assert.match(lines[0], new RegExp(`^\\[db\\] ${expectedDb} @ .+ as .+ — ${golden.stats.body.total} museums, ${golden.stats.body.exhibits} exhibits$`));
});

after(() => pool.end());
