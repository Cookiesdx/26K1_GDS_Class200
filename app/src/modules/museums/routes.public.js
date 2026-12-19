const express = require('express');
const repo = require('./repository');
const { shape } = require('./serializer');
const { showSql } = require('../geo/sql-display');
const { typeParam } = require('../../shared/query');

const router = express.Router();
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: e.message }); });

router.get('/museums', wrap(async (req, res) => {
  const q = (req.query.q || '').trim() || null;
  const type = typeParam(req.query.type);
  const params = [q, type];
  const { rows } = await repo.list(params);
  res.json({ count: rows.length, items: rows.map((r) => shape(r)), sql: showSql(repo.listSql(repo.COLS_DISPLAY), params) });
}));

router.get('/museums/:id', wrap(async (req, res) => {
  const { rows } = await repo.byId(req.params.id);
  if (!rows.length) return res.status(404).json({ error: 'Không tìm thấy bảo tàng' });
  res.json(shape(rows[0], { full: true }));
}));

module.exports = router;
