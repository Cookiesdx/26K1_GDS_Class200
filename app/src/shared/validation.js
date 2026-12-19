const { AppError } = require('../errors/AppError');

const clean = (v) => {
  if (v === undefined || v === null) return null;
  const s = String(v).replace(/\r\n?/g, '\n').trim();
  return s === '' ? null : s;
};

const need = (cond, msg) => { if (!cond) throw new AppError(400, msg); };

const isUrl = (s) => { try { return ['http:', 'https:'].includes(new URL(s).protocol); } catch { return false; } };
const isImageRef = (s) => isUrl(s) || /^\/uploads\/[\w.-]+$/.test(s);

const idParam = (req) => {
  const n = Number(req.params.id);
  if (!Number.isInteger(n) || n < 1) throw new AppError(400, 'Mã không hợp lệ');
  return n;
};

const pageParams = (req, def) => {
  const all = req.query.all === '1';
  const size = all ? 500 : Math.min(Math.max(parseInt(req.query.pageSize, 10) || def, 1), 100);
  const pg = Math.max(parseInt(req.query.page, 10) || 1, 1);
  return { size, offset: (pg - 1) * size, page: pg };
};

// Chấp nhận cả dấu phẩy thập phân kiểu Việt Nam (21,03)
const coord = (x) => (x === '' || x == null ? NaN : Number(String(x).trim().replace(',', '.')));

module.exports = { clean, need, isUrl, isImageRef, idParam, pageParams, coord };
