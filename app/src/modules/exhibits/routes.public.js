const express = require('express');
const repo = require('./repository');
const { typeParam } = require('../../shared/query');

const router = express.Router();
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: e.message }); });

router.get('/exhibits', wrap(async (req, res) => {
  const q = (req.query.q || '').trim() || null;
  const type = typeParam(req.query.type);
  const museum = req.query.museum ? parseInt(req.query.museum, 10) : null;
  const { rows } = await repo.publicList([q, type, museum]);
  res.json({ count: rows.length, items: rows });
}));

module.exports = router;
