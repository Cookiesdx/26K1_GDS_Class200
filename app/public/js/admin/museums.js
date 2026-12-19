(() => {
  const { $, esc, api, debounce, toast, confirmBox, typeCls, initials, pager, downloadCsv } = ADM;
  const st = { q: '', type: 'all', page: 1 };
  let last = { items: [], total: 0, pageSize: 8 };
  const qs = (extra = {}) => new URLSearchParams({ q: st.q, type: st.type, page: st.page, ...extra });

  function row(m) {
    return `<tr>
      <td><div class="cell-main"><span class="mono m-${typeCls(m.type)}">${esc(initials(m.name))}</span><b style="text-transform:uppercase;font-size:13.5px;letter-spacing:.01em">${esc(m.name)}</b></div></td>
      <td><span class="pill t-${typeCls(m.type)}">${esc(m.type)}</span></td>
      <td class="clip">${esc(m.address || '—')}</td>
      <td style="white-space:nowrap">${esc(m.hoursSummary)}</td>
      <td>${m.exhibitCount}</td>
      <td><span class="row-act"><a class="b sm" href="/admin/bao-tang/${m.id}/sua">Sửa</a><button class="b sm del" type="button" data-del="${m.id}">Xóa</button></span></td>
    </tr>`;
  }

  async function load() {
    const d = await api(`/admin/api/museums?${qs()}`);
    last = d;
    if (!d.items.length && st.page > 1) { st.page = 1; return load(); }
    $('#rows').innerHTML = d.items.length ? d.items.map(row).join('') : '<tr><td colspan="6"><div class="empty">Không có bảo tàng phù hợp với bộ lọc.</div></td></tr>';
    $('#shown').textContent = `Hiển thị ${d.items.length} / ${d.total}`;
    pager($('#pager'), { page: st.page, total: d.total, size: d.pageSize }, (p) => { st.page = p; load(); });
    document.querySelectorAll('[data-del]').forEach((b) => (b.onclick = () => remove(Number(b.dataset.del))));
  }

  async function remove(id) {
    const m = last.items.find((x) => x.id === id);
    const extra = m.exhibitCount ? ` Toàn bộ ${m.exhibitCount} hiện vật của bảo tàng này cũng sẽ bị xóa.` : '';
    if (!(await confirmBox('Xóa bảo tàng?', `Bạn sắp xóa “${m.name}”.${extra} Thao tác này không thể hoàn tác.`, 'Xóa', true))) return;
    try { await api(`/admin/api/museums/${id}`, { method: 'DELETE' }); toast('Đã xóa bảo tàng'); load(); refreshCounts(); } catch (e) { toast(e.message, true); }
  }
  async function refreshCounts() { try { const s = await api('/admin/api/stats'); document.querySelectorAll('.side nav .n')[0].textContent = s.museums; document.querySelectorAll('.side nav .n')[1].textContent = s.exhibits; } catch { /* bỏ qua */ } }

  const onSearch = debounce(() => { st.q = $('#q').value.trim(); st.page = 1; load().catch((e) => toast(e.message, true)); });
  $('#q').addEventListener('input', onSearch);
  $('#type').onchange = (e) => { st.type = e.target.value; st.page = 1; load().catch((x) => toast(x.message, true)); };
  $('#export').onclick = async () => {
    try {
      const d = await api(`/admin/api/museums?${qs({ all: 1, page: 1 })}`);
      downloadCsv('bao-tang.csv', ['ID', 'Tên', 'Loại hình', 'Địa chỉ', 'Vĩ độ', 'Kinh độ', 'Website', 'Giờ mở cửa', 'Giá vé', 'Tuyến buýt', 'Số hiện vật'],
        d.items.map((m) => [m.id, m.name, m.type, m.address, m.lat, m.lng, m.website, m.hoursSummary, m.ticketSummary, m.busRoute, m.exhibitCount]));
    } catch (e) { toast(e.message, true); }
  };
  load().catch((e) => toast(e.message, true));
})();
