const express = require('express');
const { requireAdminApi, requireAdminPage } = require('../../middleware/auth');
const { adminWrap } = require('../../middleware/async-handler');
const { TYPES } = require('../museums/constants');
const museumsRepo = require('../museums/repository');
const adminRepo = require('./repository');

const router = express.Router();

router.use((req, res, next) => { res.set('Cache-Control', 'no-store'); next(); });

router.use('/api', requireAdminApi);
router.use((req, res, next) => (req.path.startsWith('/api/') ? next() : requireAdminPage(req, res, next)));

router.use(async (req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  try {
    res.locals.counts = await adminRepo.counts();
    res.locals.TYPES = TYPES;
    next();
  } catch (e) {
    next(e);
  }
});

router.get('/', (req, res) => res.render('admin/dashboard', {
  nav: 'dashboard',
  title: 'Tổng quan',
  crumbs: [['Quản trị', null], ['Tổng quan', null]],
}));

router.get('/api/meta', adminWrap(async (_req, res) => {
  const { rows } = await museumsRepo.adminMeta();
  res.json({ types: TYPES, museums: rows.map((r) => ({ id: Number(r.id), name: r.name })) });
}));

router.get('/api/stats', adminWrap(async (_req, res) => {
  res.json(await adminRepo.stats());
}));

router.use(require('../museums/routes.admin'));
router.use(require('../exhibits/routes.admin'));
router.use(require('../uploads/routes'));

router.use('/api', (req, res) => res.status(404).json({ error: 'Không có API này' }));

module.exports = router;
