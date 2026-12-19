(() => {
  const { esc, fmtDist, compass, api, img, toast, baseMap, pin, meIcon, locate, saved, museumCard, HOAN_KIEM } = HN;
  const $ = (s) => document.querySelector(s);
  const M = window.MUSEUM;

  $('#m-img').insertAdjacentHTML('afterbegin', img(M.cover, M.name));
  document.querySelectorAll('.ecard .img').forEach((d) => { d.innerHTML = img(d.dataset.src, d.dataset.alt); });

  /* Lưu điểm đến */
  const sv = $('#btn-save'); const paint = () => { sv.textContent = saved.has(M.id) ? '♥ Đã lưu' : 'Lưu điểm đến'; };
  paint(); sv.onclick = () => { const on = saved.toggle(M.id); paint(); toast(on ? 'Đã lưu điểm đến' : 'Đã bỏ lưu'); };

  /* Hiện vật: hộp thoại câu chuyện */
  const dlg = $('#ex-dialog');
  document.querySelectorAll('.ecard').forEach((c) => (c.onclick = () => {
    const e = JSON.parse(c.dataset.ex);
    $('#d-img').innerHTML = img(e.image_url, e.name);
    $('#d-body').innerHTML = `<span class="tag" style="justify-self:start">Hiện vật ${e.item_no}</span><h3 style="margin:0;font-size:20px">${esc(e.name)}</h3><p style="margin:0;color:#4b4862">${esc(e.description || '')}</p>${e.source_url ? `<a href="${esc(e.source_url)}" target="_blank" rel="noopener">Xem nguồn thông tin</a>` : ''}`;
    dlg.showModal();
  }));
  dlg.querySelector('.d-close').onclick = () => dlg.close();
  dlg.addEventListener('click', (ev) => { if (ev.target === dlg) dlg.close(); });

  /* Bản đồ chỉ đường */
  const map = baseMap('route-map', { center: [M.lat, M.lng], zoom: 14 });
  L.marker([M.lat, M.lng], { icon: pin('sel') }).addTo(map).bindTooltip(M.name, { permanent: true, direction: 'top', offset: [6, -28] });
  const layer = L.layerGroup().addTo(map);
  let origin = { ...HOAN_KIEM }, mode = 'road';
  const om = L.marker([origin.lat, origin.lng], { icon: meIcon(), draggable: true, zIndexOffset: 800 }).addTo(map).bindTooltip('Điểm xuất phát (kéo để đổi)');
  om.on('dragend', () => { const p = om.getLatLng(); origin = { lat: p.lat, lng: p.lng, name: 'Điểm đã chọn' }; route(); });
  map.on('click', (e) => { om.setLatLng(e.latlng); origin = { lat: e.latlng.lat, lng: e.latlng.lng, name: 'Điểm đã chọn' }; route(); });

  const VERB = { left: 'Rẽ trái', right: 'Rẽ phải', 'slight left': 'Chếch sang trái', 'slight right': 'Chếch sang phải', 'sharp left': 'Quặt trái', 'sharp right': 'Quặt phải', straight: 'Đi thẳng', uturn: 'Quay đầu' };
  function stepText(s) {
    const t = s.maneuver.type, mod = s.maneuver.modifier, name = s.name ? ` vào ${s.name}` : '';
    if (t === 'depart') return `Xuất phát${s.name ? ` trên ${s.name}` : ''}`;
    if (t === 'arrive') return 'Đến nơi';
    if (t === 'roundabout' || t === 'rotary') return `Vào vòng xuyến${name}`;
    if (t === 'turn' || t === 'end of road' || t === 'fork' || t === 'on ramp' || t === 'off ramp') return `${VERB[mod] || 'Đi tiếp'}${name}`;
    return `Đi tiếp${name}`;
  }
  const setSteps = (arr) => { $('#steps').innerHTML = arr.map((t, i) => `<li><i>${i + 1}</i><span>${esc(t)}</span></li>`).join(''); };

  async function straight() {
    const d = await api(`/api/distance?lat1=${origin.lat}&lng1=${origin.lng}&lat2=${M.lat}&lng2=${M.lng}`);
    layer.clearLayers();
    L.geoJSON(d.line, { style: { color: '#5f22a1', weight: 4, dashArray: '2 8' } }).addTo(layer);
    map.fitBounds(L.latLngBounds([[origin.lat, origin.lng], [M.lat, M.lng]]).pad(0.3));
    $('#route-sum').textContent = `${fmtDist(d.meters)} theo đường chim bay · hướng ${compass(d.bearing)}`;
    setSteps([`Xuất phát từ ${origin.name || 'Hồ Hoàn Kiếm'}`, `Đi về hướng ${compass(d.bearing)} khoảng ${fmtDist(d.meters)}`, ...(M.buses.length ? [`Có thể đi xe buýt tuyến ${M.buses.slice(0, 6).join(', ')}`] : []), `Đến ${M.name}`]);
    $('#route-badge').textContent = 'ST_MakeLine · ST_Distance (geography)';
  }

  async function route() {
    if (mode === 'line') return straight().catch((e) => toast(e.message));
    $('#route-sum').textContent = 'Đang tính đường đi…';
    try {
      const url = `/api/route?fromLat=${origin.lat}&fromLng=${origin.lng}&toLat=${M.lat}&toLng=${M.lng}`;
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 10000);
      const r = await fetch(url, { signal: ctl.signal }); clearTimeout(to);
      const j = await r.json();
      if (!r.ok || j.code !== 'Ok') throw new Error('osrm');
      const rt = j.routes[0];
      layer.clearLayers();
      const line = L.geoJSON(rt.geometry, { style: { color: '#5f22a1', weight: 5, opacity: 0.9 } }).addTo(layer);
      map.fitBounds(line.getBounds().pad(0.2));
      $('#route-sum').textContent = `${origin.name || 'Hồ Hoàn Kiếm'} · ${fmtDist(Math.round(rt.distance))} · khoảng ${Math.max(1, Math.round(rt.duration / 60))} phút (ô tô/xe máy)`;
      const steps = rt.legs[0].steps.filter((s) => s.distance > 20 || s.maneuver.type === 'arrive' || s.maneuver.type === 'depart');
      setSteps(steps.slice(0, 8).map((s) => `${stepText(s)}${s.distance ? ` (${fmtDist(Math.round(s.distance))})` : ''}`));
      $('#route-badge').textContent = `Đường đi: OSRM (${j.source === 'backend' ? 'local' : 'public'}) · điểm và khoảng cách: PostGIS`;
    } catch (e) {
      mode = 'line'; document.querySelectorAll('.mode-row [data-mode]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.mode === 'line'));
      toast('Không kết nối được dịch vụ chỉ đường, hiển thị đường chim bay'); straight().catch(() => {});
    }
  }

  document.querySelectorAll('.mode-row [data-mode]').forEach((b) => (b.onclick = () => {
    mode = b.dataset.mode; document.querySelectorAll('.mode-row [data-mode]').forEach((x) => x.setAttribute('aria-pressed', x === b)); route();
  }));
  $('#btn-gps').onclick = () => locate((p) => { origin = { ...p, name: 'Vị trí của bạn' }; om.setLatLng([p.lat, p.lng]); route(); }, () => toast('Không lấy được vị trí. Hãy cho phép định vị hoặc bấm lên bản đồ.'));
  origin.name = 'Hồ Hoàn Kiếm'; route();

  /* Bảo tàng lân cận (ST_DWithin 3 km) */
  api(`/api/nearby?lat=${M.lat}&lng=${M.lng}&radius_km=3`).then((d) => {
    const items = d.items.filter((m) => m.id !== M.id && Math.abs(m.lat - M.lat) + Math.abs(m.lng - M.lng) > 1e-6).slice(0, 3);
    $('#near-grid').innerHTML = items.length ? items.map(museumCard).join('') : '<p class="muted">Không có bảo tàng nào khác trong bán kính 3 km.</p>';
  }).catch(() => {});
})();
