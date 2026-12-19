const TYPE_INFO = {
  'Lịch sử': { slug: 'lich-su', blurb: 'lịch sử' },
  'Quân sự': { slug: 'quan-su', blurb: 'quân sự' },
  'Văn nghệ': { slug: 'van-nghe', blurb: 'văn học – nghệ thuật' },
  'Tự nhiên': { slug: 'tu-nhien', blurb: 'tự nhiên' },
};

const TYPES = Object.keys(TYPE_INFO);

module.exports = { TYPE_INFO, TYPES };
