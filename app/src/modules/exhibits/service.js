const { clean, need, isUrl, isImageRef } = require('../../shared/validation');

function exhibitInput(b) {
  b = b || {};
  const v = {
    name: clean(b.name), museum_id: Number(b.museum_id), description: clean(b.description),
    image_url: clean(b.image_url), source_url: clean(b.source_url),
    item_no: b.item_no === '' || b.item_no == null ? null : Number(b.item_no),
  };
  need(v.name, 'Nhập tên hiện vật.'); need(v.name.length <= 255, 'Tên hiện vật tối đa 255 ký tự.');
  need(Number.isInteger(v.museum_id) && v.museum_id > 0, 'Chọn bảo tàng lưu giữ.');
  need(v.item_no === null || (Number.isInteger(v.item_no) && v.item_no >= 1 && v.item_no <= 32767), 'Số thứ tự phải là số nguyên dương.');
  need(!v.image_url || isImageRef(v.image_url), 'Đường dẫn ảnh phải là http(s) hoặc ảnh đã tải lên.');
  need(!v.source_url || isUrl(v.source_url), 'Nguồn thông tin phải là đường dẫn http(s).');
  return v;
}

module.exports = { exhibitInput };
