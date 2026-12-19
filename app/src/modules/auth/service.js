const pool = require('../../db/pool');
const { hashPassword, isHashed, verifyPassword, DUMMY_HASH } = require('./password');
const limit = require('./rate-limit');

// Bảng users có cột role; nếu chưa có cột thì coi mọi tài khoản là quản trị viên.
const isAdminRow = (u) => u.role === undefined || u.role === 'admin';

async function login(email, password, ip) {
  const wait = limit.limited(ip);
  if (wait) return { error: `Thử sai quá nhiều lần. Vui lòng đợi khoảng ${wait} phút.`, status: 429 };

  const { rows } = await pool.query('SELECT * FROM users WHERE lower(email) = lower($1)', [String(email || '').trim()]);
  const u = rows[0];
  const ok = await verifyPassword(password || '', u ? u.password : DUMMY_HASH);

  if (!u || !ok || !isAdminRow(u)) {
    limit.addFail(ip);
    return { error: 'Email hoặc mật khẩu không đúng, hoặc tài khoản không có quyền quản trị.', status: 401 };
  }

  limit.clear(ip);
  if (!isHashed(u.password)) await pool.query('UPDATE users SET password = $1 WHERE id = $2', [await hashPassword(password), u.id]);
  return { user: u };
}

module.exports = { login, isAdminRow };
