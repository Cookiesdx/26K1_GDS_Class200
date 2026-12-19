const express = require('express');
const repo = require('./repository');
const exhibitsRepo = require('../exhibits/repository');
const { shape } = require('./serializer');
const { TYPES } = require('./constants');

const router = express.Router();

router.get('/bao-tang', (req, res) => res.render('museums', { page: 'museums', title: 'Bảo tàng ở Hà Nội', types: TYPES }));

router.get('/bao-tang/:id', async (req, res, next) => {
  try {
    const { rows } = await repo.byId(req.params.id);
    if (!rows.length) return res.status(404).render('404', { page: '', title: 'Không tìm thấy' });
    const museum = shape(rows[0], { full: true });
    const ex = await exhibitsRepo.byMuseum(rows[0].exhibit_museum_id);
    res.render('museum', { page: 'museums', title: museum.name, museum, exhibits: ex.rows });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
