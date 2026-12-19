(() => {
  const { $, esc, api, debounce, toast, confirmBox, typeCls, host, thumb, pager, downloadCsv } = ADM;
  const st = { q: '', museum: '', page: 1 };
  let last = { items: [] };
  const qs = (extra = {}) => new URLSearchParams({ q: st.q, museum: st.museum, page: st.page, ...extra });

  function row(e) {
    return `<tr>
      <td><div class="cell-main">${thumb(e.image_url, e.name)}<div><b>${esc(e.name)}</b><small>Hiện vật số ${e.item_no}</small></div></div></td>
      <td style="min-width:200px">${esc(e.museum_name)}</td>
      <td><span class="pill t-${typeCls(e.museum_type)}">${esc(e.museum_type)}</span></td>
      <td>${e.source_url ? `<a href="${esc(e.source_url)}" target="_blank" rel="noopener">${esc(ADM.host(e.source_url) || 'Nguồn')}</a>` : '<span class="clip">—</span>'}</td>
      <td><span class="row-act"><a class="b sm" href="/admin/hien-vat/${e.id}/sua">Sửa</a><button class="b sm del" type="button" data-del="${e.id}">Xóa</button></span></td>
    </tr>`;
  }
  async function load() {
    const d = await api(`/admin/api/exhibits?${qs()}`); last = d;
    if (!d.items.length && st.page > 1) { st.page = 1; return load(); }
    $('#rows').innerHTML = d.items.length ? d.items.map(row).join('') : '<tr><td colspan="5"><div class="empty">Không có hiện vật phù hợp với bộ lọc.</div></td></tr>';
    $('#shown').textContent = `Hiển thị ${d.items.length} / ${d.total}`;
    pager($('#pager'), { page: st.page, total: d.total, size: d.pageSize }, (p) => { st.page = p; load(); });
    document.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => remove(Number(b.dataset.del))));
  }
  async function remove(id) {
    const e = last.items.find((x) => x.id === id);
    if (!(await confirmBox('Xóa hiện vật?', `Bạn sắp xóa “${e.name}” khỏi ${e.museum_name}. Thao tác này không thể hoàn tác.`, 'Xóa', true))) return;
    try {
      await api(`/admin/api/exhibits/${id}`, { method: 'DELETE' }); toast('Đã xóa hiện vật'); load();
      const s = await api('/admin/api/stats'); document.querySelectorAll('.side nav .n')[1].textContent = s.exhibits;
    } catch (x) { toast(x.message, true); }
  }
  const onSearch = debounce(() => { st.q = $('#q').value.trim(); st.page = 1; load().catch((e) => toast(e.message, true)); });
  $('#q').addEventListener('input', onSearch);
  $('#museum').onchange = (e) => { st.museum = e.target.value; st.page = 1; load().catch((x) => toast(x.message, true)); };
  $('#export').onclick = async () => {
    try {
      const d = await api(`/admin/api/exhibits?${qs({ all: 1, page: 1 })}`);
      downloadCsv('hien-vat.csv', ['ID', 'Tên', 'Bảo tàng', 'Số thứ tự', 'Mô tả', 'Ảnh', 'Nguồn'], d.items.map((e) => [e.id, e.name, e.museum_name, e.item_no, e.description, e.image_url, e.source_url]));
    } catch (e) { toast(e.message, true); }
  };
  api('/admin/api/meta').then((m) => { $('#museum').insertAdjacentHTML('beforeend', m.museums.map((x) => `<option value="${x.id}">${esc(x.name)}</option>`).join('')); });
  load().catch((e) => toast(e.message, true));
})();
