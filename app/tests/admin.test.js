const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { createApp, request } = require('./helpers');
const pool = require('../src/db/pool');
const { hashPassword } = require('../src/modules/auth/password');

const app = createApp();
const agent = request.agent(app);
const email = `test-admin-${Date.now()}@example.com`;
const password = 'test-password-123';

const UPLOAD_DIR = path.join(__dirname, '..', 'public', 'uploads');
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

let museumId;
let exhibitId;
let uploadedFile;

before(async () => {
  await pool.query(
    "INSERT INTO users (email, password, nickname, role) VALUES ($1, $2, $3, 'admin')",
    [email, await hashPassword(password), 'Test Admin']
  );
  const res = await agent.post('/admin/api/login').send({ email, password });
  assert.equal(res.status, 200, JSON.stringify(res.body));
});

after(async () => {
  if (uploadedFile) fs.rmSync(path.join(UPLOAD_DIR, uploadedFile), { force: true });
  await pool.query('DELETE FROM users WHERE email = $1', [email]);
  await pool.end();
});

test('unauthenticated admin access is blocked', async () => {
  const page = await request(app).get('/admin');
  assert.equal(page.status, 302);
  assert.equal(page.headers.location, '/admin/login');

  const api = await request(app).get('/admin/api/meta');
  assert.equal(api.status, 401);
});

test('admin dashboard and pages render', async () => {
  for (const [url, marker] of [
    ['/admin', 'Tổng quan'],
    ['/admin/bao-tang', 'Quản lý bảo tàng'],
    ['/admin/bao-tang/them', 'Thêm bảo tàng'],
    ['/admin/hien-vat', 'Quản lý hiện vật'],
  ]) {
    const res = await agent.get(url);
    assert.equal(res.status, 200, `${url}: status`);
    assert.ok(res.text.includes(marker), `${url}: missing ${marker}`);
  }
});

test('admin meta and stats respond', async () => {
  const meta = await agent.get('/admin/api/meta');
  assert.equal(meta.status, 200);
  assert.equal(meta.body.types.length, 4);
  assert.ok(meta.body.museums.length > 0);

  const stats = await agent.get('/admin/api/stats');
  assert.equal(stats.status, 200);
  assert.ok(stats.body.museums > 0);
  assert.ok(stats.body.exhibits > 0);
});

test('admin paginates museum and exhibit lists', async () => {
  const museums = await agent.get('/admin/api/museums?page=1');
  assert.equal(museums.status, 200);
  assert.ok(museums.body.total >= 17);
  assert.equal(museums.body.items.length, museums.body.pageSize);

  const exhibits = await agent.get('/admin/api/exhibits?page=1');
  assert.equal(exhibits.status, 200);
  assert.ok(exhibits.body.total >= 80);
});

test('museum CRUD round-trip', async () => {
  const name = `Test Museum ${Date.now()}`;
  const created = await agent.post('/admin/api/museums').send({
    name,
    type: 'Lịch sử',
    address: 'Địa chỉ kiểm thử',
    lat: '21.03',
    lng: '105.85',
    website: '',
    note: '',
    bus_route: '09A',
    opening_hours: 'Hằng ngày (Cả ngày): 08:00 – 17:00',
    ticket_prices: 'Người lớn: 40.000 đ',
    services: '',
  });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  museumId = created.body.id;

  const read = await agent.get(`/admin/api/museums/${museumId}`);
  assert.equal(read.status, 200);
  assert.equal(read.body.name, name);

  const updated = await agent.put(`/admin/api/museums/${museumId}`).send({
    ...read.body,
    name: `${name} (updated)`,
    lat: read.body.lat,
    lng: read.body.lng,
  });
  assert.equal(updated.status, 200, JSON.stringify(updated.body));

  const reread = await agent.get(`/admin/api/museums/${museumId}`);
  assert.equal(reread.body.name, `${name} (updated)`);

  const exhibit = await agent.post('/admin/api/exhibits').send({
    museum_id: museumId,
    name: 'Test Exhibit',
    description: 'Mô tả kiểm thử',
    image_url: '',
    source_url: '',
    item_no: '',
  });
  assert.equal(exhibit.status, 201, JSON.stringify(exhibit.body));
  exhibitId = exhibit.body.id;

  const readExhibit = await agent.get(`/admin/api/exhibits/${exhibitId}`);
  assert.equal(readExhibit.status, 200);
  assert.equal(readExhibit.body.name, 'Test Exhibit');

  const updatedExhibit = await agent.put(`/admin/api/exhibits/${exhibitId}`).send({
    museum_id: museumId,
    name: 'Test Exhibit (updated)',
    description: 'Mô tả mới',
    image_url: '',
    source_url: '',
    item_no: '',
  });
  assert.equal(updatedExhibit.status, 200, JSON.stringify(updatedExhibit.body));

  const deletedExhibit = await agent.delete(`/admin/api/exhibits/${exhibitId}`);
  assert.equal(deletedExhibit.status, 200);
  exhibitId = undefined;

  const deletedMuseum = await agent.delete(`/admin/api/museums/${museumId}`);
  assert.equal(deletedMuseum.status, 200);
  museumId = undefined;
});

test('image upload accepts a valid PNG', async () => {
  const res = await agent
    .post('/admin/api/upload')
    .set('Content-Type', 'image/png')
    .send(PNG);
  assert.equal(res.status, 201, JSON.stringify(res.body));
  assert.match(res.body.url, /^\/uploads\/[a-f0-9]{24}\.png$/);
  uploadedFile = path.basename(res.body.url);
  assert.equal(fs.existsSync(path.join(UPLOAD_DIR, uploadedFile)), true);
});

test('image upload rejects invalid bytes', async () => {
  const res = await agent
    .post('/admin/api/upload')
    .set('Content-Type', 'image/png')
    .send(Buffer.from('not an image at all'));
  assert.equal(res.status, 415);
});

test('logout clears the session', async () => {
  const out = await agent.post('/admin/api/logout');
  assert.equal(out.status, 200);
  const page = await agent.get('/admin');
  assert.equal(page.status, 302);
  assert.equal(page.headers.location, '/admin/login');
});
