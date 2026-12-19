(() => {
  const { $, esc, api, toast, flash, typeCls } = ADM;
  const root = $('#form-root'); const id = root.dataset.id ? Number(root.dataset.id) : null;
  const F = (n) => $('#f-' + n);
  const num = (v) => (String(v).trim() === '' ? '' : String(v).trim().replace(',', '.'));
  const HANOI = [21.0285, 105.8523];

  /* Bản đồ chọn toạ độ (nếu Leaflet không tải được thì chỉ nhập toạ độ bằng tay) */
  let map = null, marker = null;
  if (window.L) {
    map = L.map('pick-map').setView(HANOI, 12);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 19, subdomains: 'abcd', attribution: '&copy; OpenStreetMap &copy; CARTO' }).addTo(map);
    map.on('click', (e) => { F('lat').value = e.latlng.lat.toFixed(6); F('lng').value = e.latlng.lng.toFixed(6); setPoint(e.latlng.lat, e.latlng.lng); refresh(); });
  } else { $('#pick-map').closest('.f').hidden = true; }
  function setPoint(lat, lng, fly) {
    if (!map) return;
    if (!marker) {
      marker = L.marker([lat, lng], { draggable: true }).addTo(map);
      marker.on('dragend', () => { const p = marker.getLatLng(); F('lat').value = p.lat.toFixed(6); F('lng').value = p.lng.toFixed(6); refresh(); });
    } else marker.setLatLng([lat, lng]);
    if (fly) map.setView([lat, lng], Math.max(map.getZoom(), 15));
  }
  const syncFromInputs = () => { const a = Number(num(F('lat').value)), b = Number(num(F('lng').value)); if (F('lat').value && F('lng').value && isFinite(a) && isFinite(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180) setPoint(a, b, true); };
  ['lat', 'lng'].forEach((k) => F(k).addEventListener('change', syncFromInputs));

  /* Xem trước + danh sách kiểm tra */
  const firstLine = (s) => (s || '').split('\n').map((x) => x.trim()).filter(Boolean)[0] || '';
  function refresh() {
    const name = F('name').value.trim();
    $('#pv-name').textContent = name || 'Tên bảo tàng sẽ hiển thị tại đây';
    const t = F('type').value;
    $('#pv-type').innerHTML = t ? `<span class="pill t-${typeCls(t)}">${esc(t)}</span>` : '<span class="pill" style="background:#eee;color:#555">Bản nháp</span>';
    const hours = firstLine(F('opening_hours').value).replace(/^.*?:\s*/, '');
    $('#pv-hours').textContent = hours || '—';
    $('#pv-ticket').textContent = firstLine(F('ticket_prices').value) || '—';
    $('#pv-addr').textContent = F('address').value.trim() || '—';
    const ok = { name: !!name, addr: !!F('address').value.trim() && !!F('lat').value && !!F('lng').value, hours: !!F('opening_hours').value.trim(), ticket: !!F('ticket_prices').value.trim() };
    Object.entries(ok).forEach(([k, v]) => $('#ck-' + k).classList.toggle('ok', v));
  }
  root.addEventListener('input', refresh);

  /* Nạp dữ liệu khi sửa */
  async function init() {
    const meta = await api('/admin/api/meta');
    F('type').insertAdjacentHTML('beforeend', meta.types.map((t) => `<option>${esc(t)}</option>`).join(''));
    if (id) {
      const m = await api(`/admin/api/museums/${id}`);
      ['name', 'type', 'address', 'website', 'note', 'bus_route', 'opening_hours', 'ticket_prices', 'services'].forEach((k) => { F(k).value = m[k] ?? ''; });
      F('lat').value = m.lat; F('lng').value = m.lng; setPoint(m.lat, m.lng, true);
      $('#pv-img').innerHTML = m.cover ? `<img src="${esc(m.cover)}" alt="" referrerpolicy="no-referrer" onerror="this.replaceWith(document.createTextNode('Ảnh đại diện'))">` : 'Chưa có ảnh (lấy từ hiện vật đầu tiên)';
      $('#pv-ex').textContent = `${m.exhibit_count} hiện vật`;
    } else { $('#pv-img').textContent = 'Ảnh đại diện lấy từ hiện vật đầu tiên'; $('#pv-ex').textContent = '—'; }
    refresh();
  }

  /* Lưu */
  $('#form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const box = $('#err'); box.hidden = true;
    document.querySelectorAll('.invalid').forEach((x) => x.classList.remove('invalid'));
    const body = {};
    ['name', 'type', 'address', 'website', 'note', 'bus_route', 'opening_hours', 'ticket_prices', 'services'].forEach((k) => { body[k] = F(k).value; });
    body.lat = num(F('lat').value); body.lng = num(F('lng').value);
    const btn = $('#save'); btn.disabled = true;
    try {
      await api(id ? `/admin/api/museums/${id}` : '/admin/api/museums', { method: id ? 'PUT' : 'POST', body });
      flash(id ? 'Đã lưu thay đổi bảo tàng' : 'Đã thêm bảo tàng mới'); location.href = '/admin/bao-tang';
    } catch (e) {
      btn.disabled = false; box.textContent = e.message; box.hidden = false; box.scrollIntoView({ block: 'center', behavior: 'smooth' });
      const hit = { 'tên bảo tàng': 'name', 'loại hình': 'type', 'vĩ độ': 'lat', 'kinh độ': 'lng', 'website': 'website', 'giờ mở cửa': 'opening_hours', 'giá vé': 'ticket_prices' };
      const k = Object.keys(hit).find((x) => e.message.toLowerCase().includes(x)); if (k) F(hit[k]).classList.add('invalid');
    }
  });
  $('#cancel').onclick = () => { location.href = '/admin/bao-tang'; };
  init().catch((e) => toast(e.message, true));
})();
