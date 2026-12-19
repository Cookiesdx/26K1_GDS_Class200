/* Chạy thủ công khi cần: đảm bảo cột users.role và băm các mật khẩu còn ở dạng văn bản thường. */
const fs = require('fs');
const path = require('path');
const pool = require('../src/db/pool');
const { hashPassword, isHashed } = require('../src/modules/auth/password');

async function ensureAuthSchema() {
  await pool.query(fs.readFileSync(path.join(__dirname, '..', 'db', '02_admin_setup.sql'), 'utf8'));
  const { rows } = await pool.query('SELECT id, password FROM users');
  let n = 0;
  for (const u of rows) {
    if (!isHashed(u.password)) {
      await pool.query('UPDATE users SET password = $1 WHERE id = $2', [await hashPassword(u.password), u.id]);
      n++;
    }
  }
  if (n) console.log(`[auth] Đã băm mật khẩu cho ${n} tài khoản (trước đó lưu văn bản thường).`);
  return { hashed: n };
}

module.exports = { ensureAuthSchema };

if (require.main === module) {
  ensureAuthSchema()
    .then(() => pool.end())
    .catch((e) => { console.error('Lỗi:', e.message); pool.end().finally(() => process.exit(1)); });
}
