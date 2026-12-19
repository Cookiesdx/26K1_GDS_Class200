/* Trang chủ: bản đồ tương tác + các công cụ không gian PostGIS */
(() => {
  const { esc, fmtDist, compass, api, openBadge, toast, baseMap, pin, meIcon, numIcon, locate, saved, debounce, COLORS } = HN;
  const $ = (s) => document.querySelector(s);

  const state = {
    origin: { ...HN.HOAN_KIEM, ...(window.HN_ORIGIN || {}) }, type: 'all', q: '', tool: 'radius',
    radiusKm: 5, k: 3, eps: 1500, minpts: 2, items: [], selected: null,
    drawing: false, vertices: [], measure: [], resultIds: null,
  };

  const map = baseMap('map', { center: [21.03, 105.83], zoom: 12, doubleClickZoom: true });
  const markersLayer = L.layerGroup().addTo(map);
  const overlay = L.layerGroup().addTo(map); // vùng, đường, cụm do PostGIS trả về
  const markers = new Map();

  const originMarker = L.marker([state.origin.lat, state.origin.lng], { icon: meIcon(), draggable: true, zIndexOffset: 800 }).addTo(map);
  originMarker.bindTooltip('Điểm xuất phát (kéo để di chuyển)');
  originMarker.on('dragend', () => { const p = originMarker.getLatLng(); setOrigin(p.lat, p.lng, 'Điểm đã chọn'); });

  const q = () => ({ type: state.type === 'all' ? '' : state.type });
  const qs = (o) => new URLSearchParams(Object.entries(o).filter(([, v]) => v !== '' && v != null)).toString();
  const setBadge = (t) => { $('#map-badge').textContent = t; };
  const showSql = (sql) => { if (!sql) return; $('#sql-box').hidden = false; $('#sql-text').textContent = sql; };

  /* ---------- Bảo tàng & marker ---------- */
  async function loadMuseums(fit = false) {
    const data = await api(`/api/museums?${qs({ q: state.q, type: q().type })}`);
    state.items = data.items;
    drawMarkers();
    renderListView();
    if (!state.items.length) setBadge('Không có bảo tàng phù hợp');
    else setBadge(`${state.items.length} bảo tàng trên bản đồ`);
    if (fit) fitAll();
    if (state.items.length === 1 && state.q) select(state.items[0].id);
    return data;
  }

  function drawMarkers() {
    markersLayer.clearLayers(); markers.clear();
    state.items.forEach((m) => {
      const dim = state.resultIds && !state.resultIds.has(m.id);
      const mk = L.marker([m.lat, m.lng], { icon: pin(`${state.selected === m.id ? 'sel' : ''} ${dim ? 'dim' : ''}`) });
      mk.bindTooltip(m.name, { direction: 'top', offset: [6, -26] });
      mk.on('click', () => onMarker(m));
      mk.addTo(markersLayer); markers.set(m.id, mk);
    });
  }
  function fitAll() {
    const pts = state.items.map((m) => [m.lat, m.lng]);
    if (pts.length) map.fitBounds(L.latLngBounds(pts).pad(0.2), { maxZoom: 14 });
  }
  function onMarker(m) {
    if (state.tool === 'measure') return addMeasurePoint(m.lat, m.lng, m.name);
    select(m.id);
  }

  /* ---------- Panel chi tiết ---------- */
  async function select(id, pan = true) {
    state.selected = id; drawMarkers();
    document.querySelectorAll('.row').forEach((r) => r.classList.toggle('sel', Number(r.dataset.id) === id));
    const m = await api(`/api/museums/${id}`);
    if (pan) map.panTo([m.lat, m.lng]);
    const isSaved = saved.has(m.id);
    $('#detail').innerHTML = `
      <div><span class="tag">${esc(m.type)}</span> ${openBadge(m.open)}</div>
      <h3>${esc(m.name)}</h3>
      <div class="addr"><svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" style="flex:none;margin-top:3px" aria-hidden="true"><path d="M10 18s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10z"/><circle cx="10" cy="8" r="2"/></svg><span>${esc(m.address || '')}</span></div>
      <p class="desc">${esc(m.summary)}</p>
      <div class="facts">
        <div class="fact"><small>Giờ mở cửa</small><b>${esc(m.hoursSummary)}</b></div>
        <div class="fact"><small>Giá vé</small><b>${esc(m.ticketSummary)}</b></div>
      </div>
      <div class="note-box">${esc(m.note || 'Giờ mở cửa và giá vé có thể thay đổi. Hãy kiểm tra website bảo tàng trước khi đến.')}</div>
      <div class="panel-actions">
        <a class="btn btn-primary" href="/bao-tang/${m.id}#chi-duong">Chỉ đường</a>
        <a class="btn" href="/bao-tang/${m.id}">Chi tiết</a>
        <button class="btn" type="button" id="btn-save" aria-pressed="${isSaved}" title="Lưu điểm đến">${isSaved ? '♥' : '♡'}</button>
      </div>`;
    $('#btn-save').onclick = (e) => { const on = saved.toggle(m.id); e.currentTarget.textContent = on ? '♥' : '♡'; e.currentTarget.setAttribute('aria-pressed', on); toast(on ? 'Đã lưu điểm đến' : 'Đã bỏ lưu'); };
  }

  /* ---------- Danh sách (chế độ xem) ---------- */
  function renderListView() {
    $('#list-view').innerHTML = state.items.length
      ? state.items.map((m, i) => `<button class="row" type="button" data-id="${m.id}"><span class="n">${i + 1}</span><span><span class="t">${esc(m.name)}</span><br><span class="s">${esc(m.type)} · ${esc(m.address || '')}</span></span><span class="d">${esc(m.hoursSummary)}</span></button>`).join('')
      : '<div class="empty">Không có bảo tàng phù hợp. Thử đổi từ khoá hoặc loại hình.</div>';
    document.querySelectorAll('#list-view .row').forEach((b) => (b.onclick = () => { select(Number(b.dataset.id)); }));
  }

  /* ---------- Điểm xuất phát + bảo tàng gần nhất ---------- */
  function setOrigin(lat, lng, label) {
    state.origin = { lat, lng, name: label || state.origin.name };
    originMarker.setLatLng([lat, lng]);
    refreshNearestStrip();
    if (state.tool === 'radius' || state.tool === 'nearest') runTool();
  }
  async function refreshNearestStrip() {
    const el = $('#nearest-strip');
    try {
      const d = await api(`/api/nearest?${qs({ lat: state.origin.lat, lng: state.origin.lng, k: 1, type: q().type })}`);
      const m = d.items[0];
      if (!m) { el.hidden = true; return; }
      el.hidden = false;
      el.innerHTML = `
        <span class="ico-box"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 14-7-7 14-2-5z"/></svg></span>
        <div><small>Từ ${esc(state.origin.name)} · bảo tàng gần nhất</small><b>${esc(m.name)}</b><small>Hướng ${esc(compass(m.bearing))} · ${esc(m.address || '')}</small></div>
        <div class="dist"><b>${fmtDist(m.distanceM)}</b><small>Khoảng cách chim bay</small></div>`;
      el.style.cursor = 'pointer'; el.onclick = () => select(m.id);
    } catch (e) { el.hidden = true; }
  }

  /* ---------- Danh sách kết quả ---------- */
  function renderResults(title, items, { distance = true, extra = '' } = {}) {
    const el = $('#res-list'); el.hidden = false;
    state.resultIds = new Set(items.map((m) => m.id)); drawMarkers();
    el.innerHTML = `<div class="res-head"><b>${esc(title)}</b><span class="muted">${items.length} kết quả</span></div>${extra}` +
      (items.length ? items.map((m, i) => `<button class="row" type="button" data-id="${m.id}"><span class="n">${i + 1}</span><span><span class="t">${esc(m.name)}</span><br><span class="s">${esc(m.type)} · ${esc(m.hoursSummary)}</span></span><span class="d">${distance && m.distanceM != null ? fmtDist(m.distanceM) : ''}</span></button>`).join('')
        : '<div class="empty">Không có bảo tàng nào thoả điều kiện. Thử tăng bán kính hoặc bỏ bộ lọc loại hình.</div>');
    el.querySelectorAll('.row').forEach((b) => (b.onclick = () => select(Number(b.dataset.id))));
  }
  function clearResults() { overlay.clearLayers(); state.resultIds = null; $('#res-list').hidden = true; $('#sql-box').hidden = true; drawMarkers(); }

  /* ---------- Công cụ ---------- */
  const ctrl = $('#tool-ctrl');
  function setTool(t) {
    state.tool = t; state.drawing = false; state.vertices = []; state.measure = [];
    map.doubleClickZoom.enable();
    document.querySelectorAll('.tool-tabs button').forEach((b) => b.setAttribute('aria-selected', b.dataset.tool === t));
    clearResults();
    const hints = {
      radius: `<label>Bán kính <input id="r-km" type="range" min="1" max="10" step="0.5" value="${state.radiusKm}"> <span class="val" id="r-val"></span></label><span class="tool-hint">Bấm lên bản đồ hoặc kéo chấm xanh để đổi điểm xuất phát. <code>ST_DWithin</code> + <code>ST_Buffer</code></span>`,
      nearest: `<label>Số bảo tàng <select id="k-sel">${[1, 2, 3, 4, 5].map((n) => `<option ${n === state.k ? 'selected' : ''}>${n}</option>`).join('')}</select></label><span class="tool-hint">Tìm k bảo tàng gần điểm xuất phát nhất. Toán tử <code>&lt;-&gt;</code> (KNN) + <code>ST_Distance</code></span>`,
      polygon: `<button class="btn btn-sm" type="button" id="p-start">Bắt đầu vẽ vùng</button><button class="btn btn-sm" type="button" id="p-done" disabled>Hoàn tất</button><button class="btn btn-sm" type="button" id="p-view">Khung nhìn hiện tại</button><span class="tool-hint" id="p-hint">Vẽ đa giác bất kỳ, PostGIS dùng <code>ST_Within</code> để đếm bảo tàng nằm trong vùng.</span>`,
      measure: `<button class="btn btn-sm" type="button" id="m-reset">Đo lại</button><span class="tool-hint">Bấm hai điểm trên bản đồ (hoặc hai bảo tàng). <code>ST_Distance</code> + <code>ST_Azimuth</code> + <code>ST_MakeLine</code></span>`,
      cluster: `<label>Khoảng cách tối đa <input id="eps" type="range" min="500" max="5000" step="250" value="${state.eps}"> <span class="val" id="eps-val"></span></label><label>Tối thiểu <select id="mp">${[2, 3, 4].map((n) => `<option ${n === state.minpts ? 'selected' : ''}>${n}</option>`).join('')}</select> điểm</label><span class="tool-hint"><code>ST_ClusterDBSCAN</code> trên hệ mét UTM 48N</span>`,
    };
    ctrl.innerHTML = hints[t];
    if (t === 'radius') {
      const r = $('#r-km'), v = $('#r-val'); v.textContent = `${state.radiusKm} km`;
      r.oninput = () => { state.radiusKm = Number(r.value); v.textContent = `${state.radiusKm} km`; deb(); };
    }
    if (t === 'nearest') $('#k-sel').onchange = (e) => { state.k = Number(e.target.value); runTool(); };
    if (t === 'cluster') {
      const e = $('#eps'), v = $('#eps-val'); v.textContent = fmtDist(state.eps);
      e.oninput = () => { state.eps = Number(e.value); v.textContent = fmtDist(state.eps); deb(); };
      $('#mp').onchange = (ev) => { state.minpts = Number(ev.target.value); runTool(); };
    }
    if (t === 'polygon') {
      $('#p-start').onclick = startDraw; $('#p-done').onclick = finishDraw; $('#p-view').onclick = runViewport;
    }
    if (t === 'measure') $('#m-reset').onclick = () => { state.measure = []; overlay.clearLayers(); $('#res-list').hidden = true; $('#sql-box').hidden = true; setBadge('Bấm điểm thứ nhất'); };
    if (t === 'measure') setBadge('Bấm điểm thứ nhất');
    runTool();
  }
  const deb = debounce(() => runTool(), 200);

  async function runTool() {
    try {
      if (state.tool === 'radius') return await runRadius();
      if (state.tool === 'nearest') return await runNearest();
      if (state.tool === 'cluster') return await runCluster();
    } catch (e) { toast(e.message); }
  }

  async function runRadius() {
    const d = await api(`/api/nearby?${qs({ lat: state.origin.lat, lng: state.origin.lng, radius_km: state.radiusKm, type: q().type })}`);
    overlay.clearLayers();
    const poly = L.geoJSON(d.area, { style: { color: '#5f22a1', weight: 2, fillColor: '#5f22a1', fillOpacity: 0.08, dashArray: '6 6' }, interactive: false }).addTo(overlay);
    map.fitBounds(poly.getBounds().pad(0.1));
    renderResults(`Trong bán kính ${state.radiusKm} km quanh ${state.origin.name}`, d.items);
    setBadge(`${d.count} bảo tàng trong ${state.radiusKm} km`);
    showSql(d.sql);
  }
  async function runNearest() {
    const d = await api(`/api/nearest?${qs({ lat: state.origin.lat, lng: state.origin.lng, k: state.k, type: q().type })}`);
    overlay.clearLayers();
    d.items.forEach((m, i) => { if (m.line) L.geoJSON(m.line, { style: { color: COLORS[0], weight: i === 0 ? 3 : 2, opacity: i === 0 ? 0.95 : 0.55, dashArray: '2 7' }, interactive: false }).addTo(overlay); });
    const b = L.latLngBounds([[state.origin.lat, state.origin.lng], ...d.items.map((m) => [m.lat, m.lng])]); map.fitBounds(b.pad(0.25));
    renderResults(`${state.k} bảo tàng gần ${state.origin.name} nhất`, d.items);
    setBadge(`${d.count} bảo tàng gần nhất`);
    showSql(d.sql);
  }
  async function runCluster() {
    const d = await api(`/api/clusters?eps_m=${state.eps}&minpoints=${state.minpts}`);
    overlay.clearLayers(); state.resultIds = null; drawMarkers();
    d.clusters.forEach((c, i) => {
      const col = COLORS[i % COLORS.length];
      L.geoJSON(c.hull, { style: { color: col, weight: 2, fillColor: col, fillOpacity: 0.14 }, interactive: false }).addTo(overlay);
      const [x, y] = c.centroid.coordinates; L.marker([y, x], { icon: numIcon(c.n, col), zIndexOffset: 500 }).bindTooltip(`Cụm ${i + 1}: ${c.n} bảo tàng`).addTo(overlay);
    });
    const el = $('#res-list'); el.hidden = false;
    el.innerHTML = `<div class="res-head"><b>Phân cụm DBSCAN · ${fmtDist(d.eps)}, tối thiểu ${d.minpts} điểm</b><span class="muted">${d.clusters.length} cụm · ${d.noise} điểm lẻ</span></div>` +
      (d.clusters.length ? d.clusters.map((c, i) => `<div class="row" style="cursor:default"><span class="n" style="background:${COLORS[i % COLORS.length]}">${c.n}</span><span><span class="t">Cụm ${i + 1}</span><br><span class="s">${c.names.map(esc).join(' · ')}</span></span><span></span></div>`).join('') : '<div class="empty">Không có cụm nào. Hãy tăng khoảng cách tối đa.</div>');
    setBadge(`${d.clusters.length} cụm, ${d.noise} bảo tàng đứng riêng`);
    showSql(d.sql);
  }

  /* Vẽ vùng */
  function startDraw() {
    state.drawing = true; state.vertices = []; overlay.clearLayers(); $('#res-list').hidden = true; $('#sql-box').hidden = true; state.resultIds = null; drawMarkers();
    map.doubleClickZoom.disable(); $('#p-done').disabled = true; $('#p-hint').textContent = 'Bấm từng đỉnh trên bản đồ (tối thiểu 3 điểm), sau đó bấm "Hoàn tất" hoặc nhấp đúp.'; setBadge('Đang vẽ vùng…');
  }
  function drawPreview() {
    overlay.clearLayers();
    state.vertices.forEach((v) => L.circleMarker(v, { radius: 5, color: '#5f22a1', fillColor: '#fff', fillOpacity: 1, weight: 2 }).addTo(overlay));
    if (state.vertices.length > 1) L.polyline(state.vertices, { color: '#5f22a1', weight: 2, dashArray: '5 5' }).addTo(overlay);
    $('#p-done').disabled = state.vertices.length < 3;
  }
  async function finishDraw() {
    if (state.vertices.length < 3) return;
    state.drawing = false; map.doubleClickZoom.enable();
    const ring = state.vertices.map((v) => [v.lng, v.lat]); ring.push(ring[0]);
    try {
      const d = await api('/api/within', { geometry: { type: 'Polygon', coordinates: [ring] }, type: q().type });
      overlay.clearLayers();
      L.polygon(state.vertices, { color: '#5f22a1', weight: 2, fillOpacity: 0.1 }).addTo(overlay);
      if (d.hull && d.hull.type === 'Polygon') L.geoJSON(d.hull, { style: { color: '#d9480f', weight: 2, fill: false, dashArray: '4 6' }, interactive: false }).addTo(overlay);
      if (d.centroid) { const [x, y] = d.centroid.coordinates; L.circleMarker([y, x], { radius: 7, color: '#d9480f', fillColor: '#d9480f', fillOpacity: 0.9 }).bindTooltip('Trọng tâm các bảo tàng trong vùng (ST_Centroid)').addTo(overlay); }
      const extra = `<div class="note-box" style="margin:0 12px 8px">Diện tích vùng ${d.areaKm2.toFixed(2).replace('.', ',')} km², chu vi ${d.perimeterKm.toFixed(1).replace('.', ',')} km (<code>ST_Area</code>, <code>ST_Perimeter</code> trên geography). Đường đứt cam là bao lồi <code>ST_ConvexHull</code>.</div>`;
      renderResults('Bảo tàng nằm trong vùng đã vẽ', d.items, { distance: false, extra });
      setBadge(`${d.count} bảo tàng trong vùng`); showSql(d.sql);
      $('#p-hint').textContent = 'Bấm "Bắt đầu vẽ vùng" để vẽ lại.';
    } catch (e) { toast(e.message); }
  }
  async function runViewport() {
    const b = map.getBounds();
    try {
      const d = await api(`/api/bbox?${qs({ west: b.getWest(), south: b.getSouth(), east: b.getEast(), north: b.getNorth(), type: q().type })}`);
      overlay.clearLayers();
      L.rectangle(b.pad(-0.02), { color: '#5f22a1', weight: 2, fillOpacity: 0.04, dashArray: '6 6', interactive: false }).addTo(overlay);
      renderResults('Bảo tàng trong khung bản đồ hiện tại', d.items, { distance: false });
      setBadge(`${d.count} bảo tàng trong khung nhìn`); showSql(d.sql);
    } catch (e) { toast(e.message); }
  }

  /* Đo khoảng cách */
  function addMeasurePoint(lat, lng, label) {
    if (state.measure.length >= 2) { state.measure = []; overlay.clearLayers(); }
    state.measure.push({ lat, lng, label });
    L.circleMarker([lat, lng], { radius: 7, color: '#5f22a1', fillColor: '#fff', fillOpacity: 1, weight: 3 }).addTo(overlay).bindTooltip(label || `Điểm ${state.measure.length}`, { permanent: false });
    if (state.measure.length === 1) return setBadge('Bấm điểm thứ hai');
    const [a, b] = state.measure;
    api(`/api/distance?${qs({ lat1: a.lat, lng1: a.lng, lat2: b.lat, lng2: b.lng })}`).then((d) => {
      L.geoJSON(d.line, { style: { color: '#5f22a1', weight: 3 }, interactive: false }).addTo(overlay);
      const el = $('#res-list'); el.hidden = false;
      el.innerHTML = `<div class="res-head"><b>Khoảng cách chim bay</b><span class="muted">geography, mét</span></div>
        <div class="facts" style="padding:6px 12px 14px"><div class="fact"><small>${esc(a.label || 'Điểm 1')} → ${esc(b.label || 'Điểm 2')}</small><b style="font-size:20px;color:var(--brand)">${fmtDist(d.meters)}</b></div><div class="fact"><small>Hướng (ST_Azimuth)</small><b>${Math.round(d.bearing)}° · ${esc(compass(d.bearing))}</b></div></div>`;
      setBadge(`Khoảng cách: ${fmtDist(d.meters)}`); showSql(d.sql);
    }).catch((e) => toast(e.message));
  }

  /* ---------- Sự kiện bản đồ ---------- */
  map.on('click', (e) => {
    if (state.tool === 'polygon' && state.drawing) { state.vertices.push(e.latlng); drawPreview(); return; }
    if (state.tool === 'measure') return addMeasurePoint(e.latlng.lat, e.latlng.lng);
    if (state.tool === 'radius' || state.tool === 'nearest') setOrigin(e.latlng.lat, e.latlng.lng, 'Điểm đã chọn');
  });
  map.on('dblclick', () => { if (state.tool === 'polygon' && state.drawing && state.vertices.length >= 3) finishDraw(); });

  $('#btn-gps').onclick = () => {
    toast('Đang xác định vị trí…');
    locate((p) => { setOrigin(p.lat, p.lng, 'Vị trí của bạn'); map.setView([p.lat, p.lng], 13); },
      () => toast('Không lấy được vị trí. Hãy cho phép định vị hoặc bấm lên bản đồ.'));
  };
  $('#btn-fit').onclick = () => { overlay.clearLayers(); fitAll(); runTool(); };

  /* ---------- Tìm kiếm & lọc ---------- */
  const qInput = $('#q');
  const onSearch = debounce(async () => { state.q = qInput.value.trim(); $('#search-box').classList.toggle('has', !!state.q); await loadMuseums(true); refreshNearestStrip(); if (['radius', 'nearest'].includes(state.tool)) runTool(); }, 280);
  qInput.addEventListener('input', onSearch);
  $('#q-clear').onclick = () => { qInput.value = ''; onSearch(); qInput.focus(); };
  document.querySelectorAll('#type-chips .chip').forEach((c) => (c.onclick = async () => {
    document.querySelectorAll('#type-chips .chip').forEach((x) => x.setAttribute('aria-pressed', x === c));
    state.type = c.dataset.type; await loadMuseums(true); refreshNearestStrip(); runTool();
  }));
  document.querySelectorAll('.tool-tabs button').forEach((b) => (b.onclick = () => setTool(b.dataset.tool)));

  $('#v-map').onclick = () => { $('#map-box').classList.remove('list-mode'); $('#v-map').setAttribute('aria-pressed', true); $('#v-list').setAttribute('aria-pressed', false); setTimeout(() => map.invalidateSize(), 50); };
  $('#v-list').onclick = () => { $('#map-box').classList.add('list-mode'); $('#v-list').setAttribute('aria-pressed', true); $('#v-map').setAttribute('aria-pressed', false); };

  /* ---------- Số liệu ---------- */
  api('/api/stats').then((s) => {
    $('#stats').innerHTML = [
      [s.total, 'bảo tàng'], [s.exhibits, 'hiện vật'], [`${s.hullKm2.toFixed(0)} km²`, 'vùng phân bố (ST_ConvexHull)'],
      ...s.byType.map((t) => [t.n, `bảo tàng ${t.type.toLowerCase()}`]),
    ].map(([n, l]) => `<div class="card stat"><b>${esc(n)}</b><span>${esc(l)}</span></div>`).join('');
  }).catch(() => {});

  /* ---------- Khởi động ---------- */
  (async () => {
    await loadMuseums(true);
    await refreshNearestStrip();
    setTool('radius');
    const first = state.items.find((m) => m.id === 1) || state.items[0];
    if (first) select(first.id, false);
  })();
})();
