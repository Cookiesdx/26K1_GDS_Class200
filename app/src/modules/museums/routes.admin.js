const express = require('express');
const pool = require('../../db/pool');
const repo = require('./repository');
const { adminListItem } = require('./serializer');
const { museumInput } = require('./service');
const { adminWrap } = require('../../middleware/async-handler');
const { AppError } = require('../../errors/AppError');
const { clean, idParam, pageParams } = require('../../shared/validation');

const router = express.Router();

/* ---------- Trang ---------- */
const page = (view, nav, title, crumbs, extra = {}) => (req, res) => res.render(view, { nav, title, crumbs, ...extra(req) });
const none = () => ({});

router.get('/bao-tang', page('admin/museums', 'museums', 'Bảo tàng', [['Quản trị', null], ['Bảo tàng', null]], none));
router.get('/bao-tang/them', page('admin/museum-form', 'museums', 'Thêm bảo tàng', [['Quản trị', null], ['Bảo tàng', '/admin/bao-tang'], ['Thêm bảo tàng', null]], () => ({ id: null })));
router.get('/bao-tang/:id(\\d+)/sua', page('admin/museum-form', 'museums', 'Sửa bảo tàng', [['Quản trị', null], ['Bảo tàng', '/admin/bao-tang'], ['Sửa bảo tàng', null]], (req) => ({ id: Number(req.params.id) })));

/* ---------- API ---------- */
router.get('/api/museums', adminWrap(async (req, res) => {
  const q = clean(req.query.q);
  const type = clean(req.query.type) && clean(req.query.type) !== 'all' ? clean(req.query.type) : null;
  const { size, offset } = pageParams(req, 8);
  const params = [q, type, size, offset];
  const [list, total] = await Promise.all([
    repo.adminList(params),
    repo.adminCount([q, type]),
  ]);
  res.json({ total: total.rows[0].n, pageSize: size, items: list.rows.map(adminListItem) });
}));

router.get('/api/museums/:id', adminWrap(async (req, res) => {
  const { rows } = await repo.adminById(idParam(req));
  if (!rows.length) throw new AppError(404, 'Không tìm thấy bảo tàng');
  const r = rows[0];
  res.json({ ...r, id: Number(r.id), lat: Number(r.lat), lng: Number(r.lng) });
}));

router.post('/api/museums', adminWrap(async (req, res) => {
  const v = museumInput(req.body);
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    await c.query('LOCK TABLE museums IN SHARE ROW EXCLUSIVE MODE');
    const { rows } = await repo.insert(
      [v.name, v.website, v.note, v.lat, v.lng, v.bus_route, v.address, v.type, v.opening_hours, v.services, v.ticket_prices],
      c
    );
    await c.query('COMMIT');
    res.status(201).json({ id: Number(rows[0].id) });
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}));

router.put('/api/museums/:id', adminWrap(async (req, res) => {
  const id = idParam(req);
  const v = museumInput(req.body);
  const r = await repo.update([v.name, v.website, v.note, v.lat, v.lng, v.bus_route, v.address, v.type, v.opening_hours, v.services, v.ticket_prices, id]);
  if (!r.rowCount) throw new AppError(404, 'Không tìm thấy bảo tàng');
  res.json({ ok: true, id });
}));

router.delete('/api/museums/:id', adminWrap(async (req, res) => {
  const r = await repo.remove(idParam(req));
  if (!r.rowCount) throw new AppError(404, 'Không tìm thấy bảo tàng');
  res.json({ ok: true, name: r.rows[0].name });
}));

module.exports = router;
