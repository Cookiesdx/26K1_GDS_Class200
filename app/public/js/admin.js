/* Tiện ích dùng chung cho khu quản trị */
window.ADM = (() => {
  const { esc, debounce } = window.Format;
  const $ = (s, r = document) => r.querySelector(s);

  async function api(url, { method = 'GET', body, raw, type } = {}) {
    const opt = { method, credentials: 'same-origin', headers: {} };
    if (raw) { opt.body = raw; opt.headers['Content-Type'] = type; }
    else if (body !== undefined) { opt.body = JSON.stringify(body); opt.headers['Content-Type'] = 'application/json'; }
    const r = await fetch(url, opt);
    const data = await r.json().catch(() => ({}));
    if (r.status === 401 && !url.endsWith('/login')) { location.href = '/admin/login'; throw new Error('Phiên đăng nhập đã hết hạn'); }
    if (!r.ok) throw new Error(data.error || `Lỗi ${r.status}`);
    return data;
  }

  function toast(msg, bad) {
    const el = document.createElement('div'); el.className = 'toast' + (bad ? ' bad' : ''); el.setAttribute('role', 'status'); el.textContent = msg;
    document.body.appendChild(el); setTimeout(() => el.remove(), 3200);
  }
  // Thông báo hiện ở trang kế tiếp (sau khi lưu xong và chuyển về danh sách)
  const flash = (msg) => { try { sessionStorage.setItem('adm-flash', msg); } catch { /* bỏ qua */ } };
  document.addEventListener('DOMContentLoaded', () => {
    try { const m = sessionStorage.getItem('adm-flash'); if (m) { sessionStorage.removeItem('adm-flash'); toast(m); } } catch { /* bỏ qua */ }
    const lo = $('#btn-logout');
    if (lo) lo.onclick = async () => { try { await api('/admin/api/logout', { method: 'POST' }); } finally { location.href = '/admin/login'; } };
  });

  function confirmBox(title, msg, okLabel = 'Đồng ý', danger = false) {
    const d = $('#confirm'); $('#cf-title').textContent = title; $('#cf-msg').textContent = msg;
    const yes = $('#cf-yes'); yes.textContent = okLabel; yes.className = 'b ' + (danger ? 'del' : 'pri');
    return new Promise((resolve) => {
      const done = (v) => { d.close(); yes.onclick = no.onclick = null; resolve(v); };
      const no = $('#cf-no'); yes.onclick = () => done(true); no.onclick = () => done(false);
      d.addEventListener('cancel', () => done(false), { once: true });
      d.showModal(); no.focus();
    });
  }

  const TYPE_CLS = { 'Lịch sử': 'ls', 'Quân sự': 'qs', 'Văn nghệ': 'vn', 'Tự nhiên': 'tn' };
  const typeCls = (t) => TYPE_CLS[t] || 'ls';
  const initials = (name) => String(name || '?').replace(/^(Bảo tàng|Nhà)\s+/i, '').split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  const host = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return ''; } };
  const thumb = (url, alt) => `<div class="thumb">${url ? `<img src="${esc(url)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.replaceWith(document.createTextNode('Ảnh'))">` : 'Ảnh'}</div>`;

  function pager(el, { page, total, size }, go) {
    const pages = Math.max(1, Math.ceil(total / size));
    const nums = []; for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i);
    let html = '', prev = 0;
    nums.forEach((n) => { if (n - prev > 1) html += '<span style="align-self:center">…</span>'; html += `<button class="pg ${n === page ? 'on' : ''}" type="button" data-p="${n}" ${n === page ? 'aria-current="page"' : ''}>${n}</button>`; prev = n; });
    el.innerHTML = `<span>Trang ${page} / ${pages}</span><div><button class="pg" type="button" data-p="${page - 1}" ${page <= 1 ? 'disabled' : ''}>Trước</button>${html}<button class="pg" type="button" data-p="${page + 1}" ${page >= pages ? 'disabled' : ''}>Tiếp</button></div>`;
    el.querySelectorAll('[data-p]').forEach((b) => (b.onclick = () => go(Number(b.dataset.p))));
  }

  function downloadCsv(filename, header, rows) {
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const csv = '﻿' + [header, ...rows].map((r) => r.map(q).join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = filename;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  return { esc, $, debounce, api, toast, flash, confirmBox, typeCls, initials, host, thumb, pager, downloadCsv };
})();
