const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { AppError } = require('../../errors/AppError');

const UPLOAD_DIR = path.join(__dirname, '..', '..', '..', 'public', 'uploads');

function sniff(buf) {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.length > 12 && buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.length > 12 && buf.slice(0, 4).toString() === 'RIFF' && buf.slice(8, 12).toString() === 'WEBP') return 'webp';
  return null;
}

function save(buffer) {
  if (!Buffer.isBuffer(buffer) || !buffer.length) throw new AppError(415, 'Chỉ nhận ảnh JPG, PNG hoặc WebP (tối đa 6 MB).');
  const ext = sniff(buffer);
  if (!ext) throw new AppError(415, 'Tệp không phải ảnh JPG, PNG hoặc WebP hợp lệ.');
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  const name = `${crypto.randomBytes(12).toString('hex')}.${ext}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, name), buffer);
  return `/uploads/${name}`;
}

module.exports = { UPLOAD_DIR, sniff, save };
