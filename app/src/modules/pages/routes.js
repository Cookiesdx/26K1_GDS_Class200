const express = require('express');
const repo = require('./repository');
const { TYPES } = require('../museums/constants');
const exhibitsRepo = require('../exhibits/repository');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const [hero, feat, st] = await Promise.all([repo.pick('hero'), repo.pick('feature'), repo.stats()]);
    res.render('index', {
      page: 'home',
      title: 'Dấu ấn Hà Nội',
      types: TYPES,
      hero: hero.rows[0],
      feat: feat.rows[0],
      stats: st.rows[0],
      origin: { lat: 21.0285, lng: 105.8523 },
    });
  } catch (e) {
    next(e);
  }
});

router.get('/hien-vat', async (req, res, next) => {
  try {
    const { rows } = await exhibitsRepo.pageMuseumOptions();
    res.render('exhibits', { page: 'exhibits', title: 'Hiện vật & bộ sưu tập', types: TYPES, museums: rows });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
