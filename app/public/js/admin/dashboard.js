(async () => {
  const { $, esc, api, toast } = ADM;
  try {
    const s = await api('/admin/api/stats');
    $('#s-m').textContent = s.museums; $('#s-e').textContent = s.exhibits; $('#s-ne').textContent = s.noExhibits.length; $('#s-ni').textContent = s.no_image;
    const max = Math.max(...s.byType.map((t) => t.n), 1);
    $('#by-type').innerHTML = s.byType.map((t) => `<div class="bar-row"><span>${esc(t.type)}</span><div class="bar"><i style="width:${(t.n / max) * 100}%"></i></div><b>${t.n}</b></div>`).join('');
    const miss = (x) => [x.noHours && 'giờ mở cửa', x.noTicket && 'giá vé', x.noAddress && 'địa chỉ'].filter(Boolean).join(', ');
    $('#todo').innerHTML = (s.missing.length || s.noExhibits.length)
      ? s.missing.map((x) => `<li><span>${esc(x.name)}<br><small>Thiếu ${miss(x)}</small></span><a class="b sm" href="/admin/bao-tang/${x.id}/sua">Bổ sung</a></li>`).join('')
        + s.noExhibits.map((x) => `<li><span>${esc(x.name)}<br><small>Chưa có hiện vật</small></span><a class="b sm" href="/admin/hien-vat/them?bao_tang=${x.id}">Thêm hiện vật</a></li>`).join('')
      : '<li><small>Dữ liệu đã đầy đủ.</small></li>';
  } catch (e) { toast(e.message, true); }
})();
