const P = require('./parsing');
const { TYPES } = require('./constants');
const { clean, need, isUrl, coord } = require('../../shared/validation');

function museumInput(b) {
  b = b || {};
  const v = {
    name: clean(b.name), type: clean(b.type), address: clean(b.address), website: clean(b.website), note: clean(b.note),
    bus_route: clean(b.bus_route), opening_hours: clean(b.opening_hours), ticket_prices: clean(b.ticket_prices), services: clean(b.services),
    lat: coord(b.lat), lng: coord(b.lng),
  };
  need(v.name, 'Nhập tên bảo tàng.'); need(v.name.length <= 255, 'Tên bảo tàng tối đa 255 ký tự.');
  need(v.type && TYPES.includes(v.type), 'Chọn loại hình hợp lệ.');
  need(Number.isFinite(v.lat) && v.lat >= -90 && v.lat <= 90, 'Vĩ độ phải là số từ -90 đến 90.');
  need(Number.isFinite(v.lng) && v.lng >= -180 && v.lng <= 180, 'Kinh độ phải là số từ -180 đến 180.');
  need(!v.website || isUrl(v.website), 'Website phải bắt đầu bằng http:// hoặc https://');
  if (v.opening_hours) v.opening_hours.split('\n').forEach((ln, i) => need(P.parseHours(ln).length === 1, `Giờ mở cửa, dòng ${i + 1} sai định dạng. Mẫu: Thứ 3 – Chủ nhật (Sáng): 08:00 – 12:00`));
  if (v.ticket_prices) v.ticket_prices.split('\n').forEach((ln, i) => need(ln.includes(':'), `Giá vé, dòng ${i + 1} cần dạng "Loại vé: giá". Mẫu: Người lớn: 40.000 đ`));
  return v;
}

module.exports = { museumInput };
