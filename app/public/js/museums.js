(() => {
  const { api, museumCard, debounce, locate, HOAN_KIEM, toast, esc } = HN;
  const $ = (s) => document.querySelector(s);
  const st = { q: '', type: 'all', sort: 'name', origin: HOAN_KIEM, originLabel: 'Hồ Hoàn Kiếm' };

  async function load() {
    const qs = new URLSearchParams({ q: st.q, type: st.type === 'all' ? '' : st.type });
    const data = await api(`/api/museums?${qs}`);
    let items = data.items;
    $('#sql-text').textContent = data.sql;
    $('#sort-note').textContent = '';
    if (st.sort === 'near') {
      const near = await api(`/api/nearby?lat=${st.origin.lat}&lng=${st.origin.lng}&radius_km=50&type=${encodeURIComponent(st.type === 'all' ? '' : st.type)}`);
      const d = new Map(near.items.map((m) => [m.id, m.distanceM]));
      items = items.map((m) => ({ ...m, distanceM: d.get(m.id) })).sort((a, b) => (a.distanceM ?? 1e9) - (b.distanceM ?? 1e9));
      $('#sort-note').textContent = `Khoảng cách tính từ ${st.originLabel} (ST_Distance, geography)`;
    }
    $('#count').textContent = `${items.length} bảo tàng`;
    $('#grid').innerHTML = items.length ? items.map(museumCard).join('') : '<div class="empty" style="grid-column:1/-1">Không tìm thấy bảo tàng phù hợp. Thử bỏ bớt từ khoá hoặc chọn “Tất cả”.</div>';
  }

  const onInput = debounce(() => { st.q = $('#q').value.trim(); $('#search-box').classList.toggle('has', !!st.q); load(); }, 250);
  $('#q').addEventListener('input', onInput);
  $('#q-clear').onclick = () => { $('#q').value = ''; onInput(); };
  document.querySelectorAll('#type-chips .chip').forEach((c) => (c.onclick = () => {
    document.querySelectorAll('#type-chips .chip').forEach((x) => x.setAttribute('aria-pressed', x === c));
    st.type = c.dataset.type; load();
  }));
  $('#sort').onchange = (e) => {
    st.sort = e.target.value;
    if (st.sort === 'near') locate((p) => { st.origin = p; st.originLabel = 'vị trí của bạn'; load(); }, () => { toast('Không lấy được vị trí, dùng Hồ Hoàn Kiếm làm điểm xuất phát'); load(); });
    else load();
  };
  load().catch((e) => { $('#count').textContent = esc(e.message); });
})();
