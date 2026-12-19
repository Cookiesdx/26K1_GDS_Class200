(() => {
  const { $, esc, api, toast, flash } = ADM;
  const root = $('#form-root'); const id = root.dataset.id ? Number(root.dataset.id) : null;
  const F = (n) => $('#f-' + n);
  let origMuseum = null;

  function showImg(url) {
    $('#pv-img').innerHTML = url ? `<img src="${esc(url)}" alt="" referrerpolicy="no-referrer" onerror="this.replaceWith(document.createTextNode('Không tải được ảnh từ đường dẫn này'))">` : 'Ảnh hiện vật';
    const up = $('#up-prev'); if (up) up.hidden = !url;
  }
  function refresh() {
    $('#pv-name').textContent = F('name').value.trim() || 'Tên hiện vật sẽ hiển thị tại đây';
    const opt = F('museum_id').selectedOptions[0];
    $('#pv-museum').textContent = opt && opt.value ? opt.textContent : '—';
    $('#pv-no').textContent = F('item_no').value || 'Tự động';
    $('#pv-src').textContent = F('source_url').value ? ADM.host(F('source_url').value) || 'Có' : '—';
  }
  root.addEventListener('input', refresh);
  F('image_url').addEventListener('input', () => showImg(F('image_url').value.trim()));
  F('museum_id').addEventListener('change', () => { if (id && Number(F('museum_id').value) !== origMuseum) F('item_no').value = ''; refresh(); });

  /* Tải ảnh lên */
  const zone = $('#drop'), file = $('#file');
  async function upload(f) {
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) return toast('Chỉ nhận ảnh JPG, PNG hoặc WebP', true);
    if (f.size > 6 * 1024 * 1024) return toast('Ảnh tối đa 6 MB', true);
    zone.classList.add('drag'); $('#drop-t').textContent = 'Đang tải ảnh lên…';
    try { const r = await api('/admin/api/upload', { method: 'POST', raw: f, type: f.type }); F('image_url').value = r.url; showImg(r.url); $('#drop-t').textContent = 'Đã tải lên. Kéo thả ảnh khác để thay'; }
    catch (e) { toast(e.message, true); $('#drop-t').textContent = 'Kéo thả ảnh vào đây'; }
    finally { zone.classList.remove('drag'); }
  }
  zone.addEventListener('click', () => file.click());
  zone.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); file.click(); } });
  file.addEventListener('change', () => { upload(file.files[0]); file.value = ''; });
  ['dragenter', 'dragover'].forEach((t) => zone.addEventListener(t, (e) => { e.preventDefault(); zone.classList.add('drag'); }));
  ['dragleave', 'drop'].forEach((t) => zone.addEventListener(t, (e) => { e.preventDefault(); zone.classList.remove('drag'); }));
  zone.addEventListener('drop', (e) => upload(e.dataTransfer.files[0]));

  async function init() {
    const meta = await api('/admin/api/meta');
    F('museum_id').insertAdjacentHTML('beforeend', meta.museums.map((m) => `<option value="${m.id}">${esc(m.name)}</option>`).join(''));
    if (id) {
      const e = await api(`/admin/api/exhibits/${id}`);
      ['name', 'description', 'image_url', 'source_url'].forEach((k) => { F(k).value = e[k] ?? ''; });
      F('museum_id').value = e.museum_id; F('item_no').value = e.item_no; origMuseum = e.museum_id; showImg(e.image_url);
    } else { const p = root.dataset.preset; if (p) F('museum_id').value = p; showImg(''); }
    refresh();
  }

  $('#form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const box = $('#err'); box.hidden = true;
    document.querySelectorAll('.invalid').forEach((x) => x.classList.remove('invalid'));
    const body = {}; ['name', 'museum_id', 'description', 'image_url', 'source_url', 'item_no'].forEach((k) => { body[k] = F(k).value; });
    const btn = $('#save'); btn.disabled = true;
    try {
      await api(id ? `/admin/api/exhibits/${id}` : '/admin/api/exhibits', { method: id ? 'PUT' : 'POST', body });
      flash(id ? 'Đã lưu thay đổi hiện vật' : 'Đã thêm hiện vật mới'); location.href = '/admin/hien-vat';
    } catch (e) {
      btn.disabled = false; box.textContent = e.message; box.hidden = false; box.scrollIntoView({ block: 'center', behavior: 'smooth' });
      const hit = { 'tên hiện vật': 'name', 'bảo tàng': 'museum_id', 'số thứ tự': 'item_no', 'đường dẫn ảnh': 'image_url', 'nguồn': 'source_url' };
      const k = Object.keys(hit).find((x) => e.message.toLowerCase().includes(x)); if (k) F(hit[k]).classList.add('invalid');
    }
  });
  $('#cancel').onclick = () => { location.href = '/admin/hien-vat'; };
  init().catch((e) => toast(e.message, true));
})();
