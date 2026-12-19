// Thay $1,$2... bằng giá trị thật để hiển thị câu lệnh cho người học (bỏ các bộ lọc tuỳ chọn đang để trống)
function showSql(sql, params) {
  let lines = sql.replace(/\n\s{2,}/g, '\n  ').trim().split('\n');
  params.forEach((p, i) => {
    if (p === null || p === undefined) lines = lines.filter((l) => !new RegExp('\\$' + (i + 1) + '(?!\\d)').test(l));
  });
  let hasWhere = false;
  lines = lines.map((l) => {
    const t = l.trim();
    if (/^FROM\b/i.test(t)) hasWhere = false;
    if (/^WHERE\b/i.test(t)) hasWhere = true;
    else if (/^AND\b/i.test(t) && !hasWhere) { hasWhere = true; return l.replace(/AND\b/, 'WHERE'); }
    return l;
  });
  let s = lines.join('\n');
  params.forEach((p, i) => {
    if (p === null || p === undefined) return;
    const lit = typeof p === 'number' ? String(p) : `'${String(p).replace(/'/g, "''")}'`;
    s = s.replace(new RegExp('\\$' + (i + 1) + '(?!\\d)', 'g'), lit);
  });
  return s;
}

module.exports = { showSql };
