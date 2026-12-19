(() => {
  const { api, esc, img, debounce } = HN;
  const $ = (s) => document.querySelector(s);
  const st = { q: '', type: 'all', museum: '' };
  let items = [];
  const short = (t, n) => (t && t.length > n ? t.slice(0, n - 1) + '…' : t || '');

  function card(e, i) {
    return `<button class="card ecard" type="button" data-i="${i}"><div class="img">${img(e.image_url, e.name)}</div><div class="body"><h3>${esc(e.name)}</h3><span class="meta">${esc(e.museum_type)} · ${esc(e.museum_name)}</span></div></button>`;
  }
  function render() {
    $('#count').textContent = `${items.length} hiện vật`;
    const f = items[0];
    $('#feature').innerHTML = f ? `<article class="card ex-feature"><div class="img">${img(f.image_url, f.name)}</div><div class="body"><span class="tag" style="justify-self:start">${esc(f.museum_type)}</span><h2 class="h2" style="margin:0">${esc(f.name)}</h2><p class="muted" style="margin:0">${esc(short(f.description, 260))}</p><div class="chip-row"><span class="mini-chip">${esc(f.museum_name)}</span></div><div><button class="btn btn-primary btn-sm" type="button" data-i="0">Xem câu chuyện</button></div></div></article>` : '';
    $('#grid').innerHTML = items.length > 1 ? items.slice(1).map((e, i) => card(e, i + 1)).join('') : (items.length ? '' : '<div class="empty" style="grid-column:1/-1">Không tìm thấy hiện vật phù hợp.</div>');
    document.querySelectorAll('[data-i]').forEach((b) => (b.onclick = () => open(items[Number(b.dataset.i)])));
  }
  function open(e) {
    $('#d-img').innerHTML = img(e.image_url, e.name);
    $('#d-body').innerHTML = `<span class="tag" style="justify-self:start">${esc(e.museum_type)}</span><h3 style="margin:0;font-size:20px">${esc(e.name)}</h3><p style="margin:0;color:#4b4862">${esc(e.description || '')}</p><div class="chip-row"><a class="mini-chip" href="/bao-tang/${e.museum_id}">Bảo tàng: ${esc(e.museum_name)}</a></div>${e.source_url ? `<a href="${esc(e.source_url)}" target="_blank" rel="noopener">Xem nguồn thông tin</a>` : ''}`;
    $('#ex-dialog').showModal();
  }
  async function load() {
    const qs = new URLSearchParams({ q: st.q, type: st.type === 'all' ? '' : st.type, museum: st.museum });
    items = (await api(`/api/exhibits?${qs}`)).items; render();
  }
  const dlg = $('#ex-dialog'); dlg.querySelector('.d-close').onclick = () => dlg.close();
  dlg.addEventListener('click', (ev) => { if (ev.target === dlg) dlg.close(); });
  const onInput = debounce(() => { st.q = $('#q').value.trim(); $('#search-box').classList.toggle('has', !!st.q); load(); }, 250);
  $('#q').addEventListener('input', onInput); $('#q-clear').onclick = () => { $('#q').value = ''; onInput(); };
  $('#museum').onchange = (e) => { st.museum = e.target.value; load(); };
  document.querySelectorAll('#type-chips .chip').forEach((c) => (c.onclick = () => {
    document.querySelectorAll('#type-chips .chip').forEach((x) => x.setAttribute('aria-pressed', x === c)); st.type = c.dataset.type; load();
  }));
  load().catch((e) => { $('#count').textContent = e.message; });
})();
