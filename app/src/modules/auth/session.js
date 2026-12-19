const crypto = require('crypto');

const COOKIE = 'hn_admin';
const TTL_SEC = 8 * 3600;

let SECRET = process.env.SESSION_SECRET;
if (!SECRET || SECRET.length < 16) {
  SECRET = crypto.randomBytes(32).toString('hex');
  console.warn('[auth] Chưa đặt SESSION_SECRET (>= 16 ký tự) trong .env: dùng khoá ngẫu nhiên, phiên đăng nhập sẽ mất mỗi lần khởi động lại.');
}

const mac = (payload) => crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');

function makeToken(uid) {
  const payload = `${uid}.${Math.floor(Date.now() / 1000) + TTL_SEC}`;
  return `${payload}.${mac(payload)}`;
}

function readToken(token) {
  const parts = String(token || '').split('.');
  if (parts.length !== 3) return null;
  const payload = `${parts[0]}.${parts[1]}`;
  const a = Buffer.from(parts[2]);
  const b = Buffer.from(mac(payload));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  if (Number(parts[1]) < Date.now() / 1000) return null;
  return Number(parts[0]);
}

function cookies(req) {
  const out = {};
  String(req.headers.cookie || '').split(';').forEach((p) => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}

const cookieOpts = () => `Path=/; HttpOnly; SameSite=Lax${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;

const readSession = (req) => readToken(cookies(req)[COOKIE]);

const setSession = (res, uid) => res.append('Set-Cookie', `${COOKIE}=${makeToken(uid)}; Max-Age=${TTL_SEC}; ${cookieOpts()}`);
const clearSession = (res) => res.append('Set-Cookie', `${COOKIE}=; Max-Age=0; ${cookieOpts()}`);

module.exports = { COOKIE, TTL_SEC, makeToken, readToken, readSession, cookies, setSession, clearSession };
