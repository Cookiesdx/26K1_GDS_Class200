const express = require('express');
const { login } = require('./service');
const { setSession, clearSession } = require('./session');
const { sameOrigin } = require('../../middleware/auth');

const router = express.Router();

router.get('/login', (req, res) => {
  if (req.admin) return res.redirect('/admin');
  res.render('admin/login', { title: 'Đăng nhập quản trị' });
});

router.use('/api', sameOrigin);

router.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) return res.status(400).json({ error: 'Nhập email và mật khẩu.' });
    const r = await login(email, password, req.ip);
    if (r.error) return res.status(r.status).json({ error: r.error });
    setSession(res, r.user.id);
    res.json({ ok: true, next: '/admin' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Lỗi máy chủ: ' + e.message });
  }
});

router.post('/api/logout', (req, res) => {
  clearSession(res);
  res.json({ ok: true });
});

module.exports = router;
