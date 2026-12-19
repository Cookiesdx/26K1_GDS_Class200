/* Tiện ích dùng chung cho mọi trang */
window.HN = (() => {
  const HOAN_KIEM = { lat: 21.0285, lng: 105.8523, name: 'Hồ Hoàn Kiếm' };
  const COLORS = ['#5f22a1', '#d9480f', '#0b7285', '#2b8a3e', '#c2255c', '#e67700', '#364fc7', '#862e9c'];

  const { esc, fmtDist, compass, debounce } = window.Format;

  async function api(url, body) {
    const opt = body ? { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {};
    const r = await fetch(url, opt);
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || `Lỗi ${r.status}`);
    return data;
  }

  const MUSEUM_SVG = '<svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor" aria-hidden="true"><path d="M12 2 3 6.5V9h18V6.5zM5 11v7h2.5v-7zm5.75 0v7h2.5v-7zM16.5 11v7H19v-7zM3 20v2h18v-2z"/></svg>';
  const img = (url, alt) => url
    ? `<img src="${esc(url)}" alt="${esc(alt || '')}" loading="lazy" referrerpolicy="no-referrer" data-img>`
    : `<div class="ph">${MUSEUM_SVG}</div>`;
  // Ảnh lỗi (hotlink bị chặn, link không phải ảnh) -> khối màu thay thế
  document.addEventListener('error', (e) => {
    const t = e.target;
    if (t && t.tagName === 'IMG' && t.hasAttribute('data-img')) {
      const ph = document.createElement('div'); ph.className = 'ph'; ph.innerHTML = MUSEUM_SVG;
      t.replaceWith(ph);
    }
  }, true);

  const openBadge = (o) => (o && o.known ? `<span class="badge-open ${o.open ? 'open' : ''}">${esc(o.text)}</span>` : '');

  function toast(msg) {
    const el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; el.setAttribute('role', 'status');
    document.body.appendChild(el); setTimeout(() => el.remove(), 2600);
  }

  function baseMap(el, opts = {}) {
    const map = L.map(el, { zoomControl: true, scrollWheelZoom: true, ...opts });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
     attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);
    return map;
  }
  const pin = (cls = '') => L.divIcon({ className: '', html: `<div class="pin ${cls}"><i></i></div>`, iconSize: [30, 30], iconAnchor: [8, 30], popupAnchor: [7, -28] });
  const meIcon = () => L.divIcon({ className: '', html: '<div class="me-dot"></div>', iconSize: [18, 18], iconAnchor: [9, 9] });
  const numIcon = (n, color) => L.divIcon({ className: '', html: `<div class="cl-dot" style="background:${color}">${n}</div>`, iconSize: [26, 26], iconAnchor: [13, 13] });

  function locate(onOk, onFail) {
    if (!navigator.geolocation) return onFail && onFail(new Error('Trình duyệt không hỗ trợ định vị'));
    navigator.geolocation.getCurrentPosition((p) => onOk({ lat: p.coords.latitude, lng: p.coords.longitude }), (e) => onFail && onFail(e), { enableHighAccuracy: true, timeout: 8000 });
  }

  const saved = {
    get: () => { try { return JSON.parse(localStorage.getItem('hn-saved') || '[]'); } catch { return []; } },
    has(id) { return this.get().includes(id); },
    toggle(id) { const s = this.get(); const i = s.indexOf(id); if (i >= 0) s.splice(i, 1); else s.push(id); try { localStorage.setItem('hn-saved', JSON.stringify(s)); } catch { /* ignore */ } return i < 0; },
  };

  const museumCard = (m) => `
    <article class="card mcard">
      <a class="img" href="/bao-tang/${m.id}" tabindex="-1" aria-hidden="true">${img(m.cover, m.name)}</a>
      <div class="body">
        <div><span class="tag">${esc(m.type)}</span> ${openBadge(m.open)}</div>
        <h3><a href="/bao-tang/${m.id}">${esc(m.name)}</a></h3>
        <div class="meta">${esc(m.address || '')}</div>
        <div class="meta">${esc(m.summary)}</div>
        <div class="foot"><span>${esc(m.hoursSummary)}${m.distanceM != null ? ` · <b>${fmtDist(m.distanceM)}</b>` : ''}</span><a href="/bao-tang/${m.id}"><b>Xem chi tiết</b></a></div>
      </div>
    </article>`;


  return { HOAN_KIEM, COLORS, esc, fmtDist, compass, api, img, openBadge, toast, baseMap, pin, meIcon, numIcon, locate, saved, museumCard, debounce, MUSEUM_SVG };
})();
