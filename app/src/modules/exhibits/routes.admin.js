const express = require('express');
const pool = require('../../db/pool');
const repo = require('./repository');
const { exhibitInput } = require('./service');
const { adminWrap } = require('../../middleware/async-handler');
const { AppError } = require('../../errors/AppError');
const { clean, need, idParam, pageParams } = require('../../shared/validation');

const router = express.Router();

/* ---------- Trang ---------- */
const page = (view, nav, title, crumbs, extra = {}) => (req, res) => res.render(view, { nav, title, crumbs, ...extra(req) });
const none = () => ({});

router.get('/hien-vat', page('admin/exhibits', 'exhibits', 'Hiện vật', [['Quản trị', null], ['Hiện vật', null]], none));
router.get('/hien-vat/them', page('admin/exhibit-form', 'exhibits', 'Thêm hiện vật', [['Quản trị', null], ['Hiện vật', '/admin/hien-vat'], ['Thêm hiện vật', null]], (req) => ({ id: null, presetMuseum: req.query.bao_tang || '' })));
router.get('/hien-vat/:id(\\d+)/sua', page('admin/exhibit-form', 'exhibits', 'Sửa hiện vật', [['Quản trị', null], ['Hiện vật', '/admin/hien-vat'], ['Sửa hiện vật', null]], (req) => ({ id: Number(req.params.id), presetMuseum: '' })));

/* ---------- API ---------- */
router.get('/api/exhibits', adminWrap(async (req, res) => {
  const q = clean(req.query.q);
  const museum = req.query.museum ? parseInt(req.query.museum, 10) : null;
  const { size, offset } = pageParams(req, 8);
  const params = [q, museum, size, offset];
  const [list, total] = await Promise.all([
    repo.adminList(params),
    repo.adminCount([q, museum]),
  ]);
  res.json({ total: total.rows[0].n, pageSize: size, items: list.rows.map((r) => ({ ...r, museum_id: Number(r.museum_id) })) });
}));

router.get('/api/exhibits/:id', adminWrap(async (req, res) => {
  const { rows } = await repo.adminById(idParam(req));
  if (!rows.length) throw new AppError(404, 'Không tìm thấy hiện vật');
  res.json({ ...rows[0], museum_id: Number(rows[0].museum_id) });
}));

router.post('/api/exhibits', adminWrap(async (req, res) => {
  const v = exhibitInput(req.body);
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    await c.query('SELECT pg_advisory_xact_lock($1)', [v.museum_id]);
    const no = v.item_no ?? (await repo.nextItemNo(c, v.museum_id)).rows[0].n;
    need(no <= 32767, 'Số thứ tự vượt giới hạn.');
    const { rows } = await repo.insert([v.museum_id, no, v.name, v.description, v.image_url, v.source_url], c);
    await c.query('COMMIT');
    res.status(201).json({ id: rows[0].id });
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}));

router.put('/api/exhibits/:id', adminWrap(async (req, res) => {
  const id = idParam(req);
  const v = exhibitInput(req.body);
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    await c.query('SELECT pg_advisory_xact_lock($1)', [v.museum_id]);
    const cur = await repo.currentForUpdate(c, id);
    if (!cur.rowCount) throw new AppError(404, 'Không tìm thấy hiện vật');
    let no = v.item_no;
    if (no === null) {
      no = Number(cur.rows[0].museum_id) === v.museum_id
        ? cur.rows[0].item_no
        : (await repo.nextItemNo(c, v.museum_id)).rows[0].n;
    }
    await repo.update([v.museum_id, no, v.name, v.description, v.image_url, v.source_url, id], c);
    await c.query('COMMIT');
    res.json({ ok: true, id });
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}));

router.delete('/api/exhibits/:id', adminWrap(async (req, res) => {
  const r = await repo.remove(idParam(req));
  if (!r.rowCount) throw new AppError(404, 'Không tìm thấy hiện vật');
  res.json({ ok: true, name: r.rows[0].name });
}));

module.exports = router;
