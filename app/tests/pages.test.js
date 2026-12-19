const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { createApp, request } = require('./helpers');
const pool = require('../src/db/pool');
const golden = require('./golden/api.json');

const app = createApp();
const museum = golden['museum-1'].body;

test('home page renders', async () => {
  const res = await request(app).get('/');
  assert.equal(res.status, 200);
  assert.match(res.headers['content-type'], /text\/html/);
  assert.match(res.text, /Dấu ấn Hà Nội/);
});

test('museums page renders', async () => {
  const res = await request(app).get('/bao-tang');
  assert.equal(res.status, 200);
  assert.match(res.text, /Bảo tàng ở Hà Nội/);
});

test('exhibits page renders', async () => {
  const res = await request(app).get('/hien-vat');
  assert.equal(res.status, 200);
  assert.match(res.text, /Hiện vật/);
});

test('museum detail page renders', async () => {
  const res = await request(app).get(`/bao-tang/${museum.id}`);
  assert.equal(res.status, 200);
  assert.ok(res.text.includes(museum.name), `missing ${museum.name}`);
});

test('unknown path returns 404 page', async () => {
  const res = await request(app).get('/khong-ton-tai');
  assert.equal(res.status, 404);
  assert.match(res.text, /Không tìm thấy/);
});

test('Leaflet is served locally', async () => {
  const css = await request(app).get('/vendor/leaflet/leaflet.css');
  assert.equal(css.status, 200);
  assert.match(css.headers['content-type'], /text\/css/);
  const js = await request(app).get('/vendor/leaflet/leaflet.js');
  assert.equal(js.status, 200);
});

test('Fontsource CSS is served locally', async () => {
  const res = await request(app).get('/vendor/fontsource/be-vietnam-pro/400.css');
  assert.equal(res.status, 200);
  assert.match(res.headers['content-type'], /text\/css/);
});

after(() => pool.end());
