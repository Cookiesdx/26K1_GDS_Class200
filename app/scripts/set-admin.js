/* Tạo hoặc đổi mật khẩu quản trị viên:
     node scripts/set-admin.js <email> <mat-khau> [biet-danh]
   Ví dụ: npm run admin:set -- admin@gmail.com MatKhauMoi123 */
require('dotenv').config();
const pool = require('../src/db/pool');
const { hashPassword } = require('../src/modules/auth/password');
const { ensureAuthSchema } = require('./ensure-auth-schema');

(async () => {
  const [email, password, nickname] = process.argv.slice(2);
  if (!email || !password) { console.error('Cách dùng: node scripts/set-admin.js <email> <mat-khau> [biet-danh]'); process.exit(1); }
  if (password.length < 8) { console.error('Mật khẩu cần ít nhất 8 ký tự.'); process.exit(1); }
  await ensureAuthSchema();
  const hash = await hashPassword(password);
  const up = await pool.query("UPDATE users SET password = $2, role = 'admin' WHERE lower(email) = lower($1) RETURNING id", [email, hash]);
  if (up.rowCount) console.log(`Đã đổi mật khẩu cho ${email}.`);
  else {
    await pool.query("INSERT INTO users (email, password, nickname, role) VALUES ($1, $2, $3, 'admin')", [email, hash, nickname || 'Quản trị viên']);
    console.log(`Đã tạo quản trị viên ${email}.`);
  }
  await pool.end();
})().catch((e) => { console.error('Lỗi:', e.message); process.exit(1); });
