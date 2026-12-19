(() => {
  const $ = (s) => document.querySelector(s);
  $('#form').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const err = $('#err'), btn = $('#go'); err.hidden = true; btn.disabled = true;
    try {
      const r = await fetch('/admin/api/login', { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: $('#email').value, password: $('#password').value }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || `Lỗi ${r.status}`);
      location.href = d.next || '/admin';
    } catch (e) { err.textContent = e.message; err.hidden = false; btn.disabled = false; $('#password').select(); }
  });
})();
