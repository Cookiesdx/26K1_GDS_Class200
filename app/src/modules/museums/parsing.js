// Tách các cột văn bản của bảng museums (opening_hours, ticket_prices, services) thành dữ liệu có cấu trúc.

const WEEK = [1, 2, 3, 4, 5, 6, 0]; // Thứ 2 ... Chủ nhật (theo getDay() của JS)
const DAY_NAME = { 0: 'Chủ nhật', 1: 'Thứ 2', 2: 'Thứ 3', 3: 'Thứ 4', 4: 'Thứ 5', 5: 'Thứ 6', 6: 'Thứ 7' };

const lines = (s) => (s ? String(s).split(/\r?\n/).map((x) => x.trim()).filter(Boolean) : []);

function dayToken(tok) {
  const t = tok.trim().toLowerCase();
  if (/chủ nhật|cn/.test(t)) return 0;
  const m = t.match(/(\d)/);
  if (!m) return null;
  const n = Number(m[1]);
  return n >= 2 && n <= 7 ? n - 1 : null; // Thứ 2 -> 1 ... Thứ 7 -> 6
}

function parseDays(label) {
  const l = label.trim();
  if (/hằng ngày/i.test(l)) {
    const except = l.match(/trừ\s+(.+)$/i);
    const skip = except ? except[1].split(',').map(dayToken).filter((d) => d !== null) : [];
    return WEEK.filter((d) => !skip.includes(d));
  }
  if (/[–-]/.test(l) && !l.includes(',')) {
    const [a, b] = l.split(/\s*[–-]\s*/);
    const ia = WEEK.indexOf(dayToken(a));
    const ib = WEEK.indexOf(dayToken(b));
    if (ia >= 0 && ib >= 0) return WEEK.slice(ia, ib + 1);
  }
  return l.split(',').map(dayToken).filter((d) => d !== null);
}

// "Thứ 3 – Chủ nhật (Sáng): 08:00 – 12:00"
function parseHours(text) {
  const out = [];
  for (const ln of lines(text)) {
    const m = ln.match(/^(.+?)\s*\(([^)]+)\)\s*:\s*(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})/);
    if (!m) continue;
    out.push({ dayLabel: m[1].trim(), days: parseDays(m[1]), session: m[2].trim(), open: m[3].padStart(5, '0'), close: m[4].padStart(5, '0') });
  }
  return out;
}

const toMin = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m; };

function vnNow(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Ho_Chi_Minh', weekday: 'short', hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(date);
  const get = (t) => parts.find((p) => p.type === t).value;
  const wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[get('weekday')];
  return { day: wd, minutes: (Number(get('hour')) % 24) * 60 + Number(get('minute')) };
}

function openStatus(hours, date = new Date()) {
  if (!hours.length) return { known: false, open: false, text: 'Chưa có giờ mở cửa' };
  const { day, minutes } = vnNow(date);
  const now = hours.find((h) => h.days.includes(day) && minutes >= toMin(h.open) && minutes < toMin(h.close));
  if (now) return { known: true, open: true, text: `Đang mở cửa · đến ${now.close}` };
  return { known: true, open: false, text: 'Đang đóng cửa' };
}

function hoursSummary(hours) {
  if (!hours.length) return 'Chưa có dữ liệu';
  const seen = [];
  for (const h of hours) {
    const r = `${h.open} – ${h.close}`;
    if (!seen.includes(r)) seen.push(r);
  }
  return seen.join(', ');
}

function closedDays(hours) {
  if (!hours.length) return null;
  const open = new Set(hours.flatMap((h) => h.days));
  const closed = WEEK.filter((d) => !open.has(d));
  return closed.length ? closed.map((d) => DAY_NAME[d]).join(', ') : 'Không nghỉ';
}

// "Người lớn: 40.000 đ" / "Trẻ em dưới 6 tuổi: Miễn phí" / "... (Giảm 50%)"
function parseTickets(text) {
  return lines(text).map((ln) => {
    const i = ln.indexOf(':');
    if (i < 0) return { type: ln, price: '', note: '' };
    const type = ln.slice(0, i).trim();
    let price = ln.slice(i + 1).trim();
    let note = '';
    const m = price.match(/^(.*?)\s*\((.+)\)$/);
    if (m) { price = m[1]; note = m[2]; }
    return { type, price, note };
  });
}

function ticketSummary(tickets) {
  if (!tickets.length) return 'Chưa có dữ liệu';
  const all = tickets.every((t) => /miễn phí/i.test(t.price));
  if (all) return 'Miễn phí';
  const adult = tickets.find((t) => /người lớn|người việt|^tất cả/i.test(t.type)) || tickets[0];
  return /miễn phí/i.test(adult.price) ? 'Miễn phí' : `${adult.price} / ${adult.type.toLowerCase()}`;
}

// "Chụp ảnh: Phí chụp ảnh | Giá: 15.000 đ/máy"
function parseServices(text) {
  return lines(text).map((ln) => {
    const [head, ...rest] = ln.split('|').map((x) => x.trim());
    const i = head.indexOf(':');
    const category = i < 0 ? 'Dịch vụ' : head.slice(0, i).trim();
    const name = i < 0 ? head : head.slice(i + 1).trim();
    const priceRaw = rest.find((r) => /^giá\s*:/i.test(r));
    return { category, name, price: priceRaw ? priceRaw.replace(/^giá\s*:\s*/i, '') : '' };
  });
}

function busRoutes(text) {
  if (!text) return [];
  return [...new Set(String(text).split(/[;,]/).map((x) => x.trim()).filter(Boolean))];
}

module.exports = { parseHours, openStatus, hoursSummary, closedDays, parseTickets, ticketSummary, parseServices, busRoutes };
