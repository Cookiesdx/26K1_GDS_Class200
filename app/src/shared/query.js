const num = (v) => (v === undefined || v === '' ? NaN : Number(v));
const typeParam = (v) => (v && v !== 'all' && v !== 'Tất cả' ? String(v) : null);
const bad = (res, msg) => res.status(400).json({ error: msg });

module.exports = { num, typeParam, bad };
