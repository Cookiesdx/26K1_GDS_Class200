const express = require('express');
const { adminWrap } = require('../../middleware/async-handler');
const { save } = require('./storage');

const router = express.Router();

router.post('/api/upload', express.raw({ type: ['image/jpeg', 'image/png', 'image/webp'], limit: '6mb' }), adminWrap(async (req, res) => {
  const url = save(req.body);
  res.status(201).json({ url });
}));

module.exports = router;
