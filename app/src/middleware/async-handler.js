const { AppError } = require('../errors/AppError');

const publicWrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  console.error(e);
  res.status(500).json({ error: e.message });
});

const adminWrap = (fn) => (req, res) => fn(req, res).catch((e) => {
  if (e instanceof AppError) return res.status(e.status).json({ error: e.message });
  if (e.code === '23505') return res.status(409).json({ error: 'Dữ liệu bị trùng (ví dụ số thứ tự hiện vật đã có trong bảo tàng này).' });
  if (e.code === '23503') return res.status(400).json({ error: 'Bảo tàng được chọn không tồn tại.' });
  console.error(e);
  res.status(500).json({ error: 'Lỗi máy chủ: ' + e.message });
});

module.exports = { publicWrap, adminWrap };
