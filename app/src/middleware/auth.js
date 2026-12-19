const pool = require('../db/pool');
const { readSession } = require('../modules/auth/session');
const { isAdminRow } = require('../modules/auth/service');

async function attach(req, res, next) {
  req.admin = null;
  res.locals.admin = null;
  const uid = readSession(req);
  if (uid) {
    try {
      const { rows } = await pool.query('SELECT * FROM users WHERE id = $1', [uid]);
      if (rows[0] && isAdminRow(rows[0])) {
        req.admin = { id: Number(rows[0].id), email: rows[0].email, nickname: rows[0].nickname };
        res.locals.admin = req.admin;
      }
    } catch (e) {
      return next(e);
    }
  }
  next();
}

const requireAdminPage = (req, res, next) => (req.admin ? next() : res.redirect('/admin/login'));
const requireAdminApi = (req, res, next) => (req.admin ? next() : res.status(401).json({ error: 'Cần đăng nhập quản trị viên' }));

// Chặn gửi chéo trang: yêu cầu ghi dữ liệu có Origin thì phải cùng máy chủ
function sameOrigin(req, res, next) {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const o = req.headers.origin;
  if (o) {
    try {
      if (new URL(o).host !== req.headers.host) return res.status(403).json({ error: 'Yêu cầu không hợp lệ (khác nguồn)' });
    } catch {
      return res.status(403).json({ error: 'Yêu cầu không hợp lệ' });
    }
  }
  next();
}

module.exports = { attach, requireAdminPage, requireAdminApi, sameOrigin };
