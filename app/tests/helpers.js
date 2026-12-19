process.env.NODE_ENV = 'test';

const request = require('supertest');
const { createApp } = require('../src/app');

// Bỏ các trường phụ thuộc thời điểm hiện tại (đang mở/đóng cửa) để fixture ổn định.
function normalize(value) {
  if (Array.isArray(value)) return value.map(normalize);
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === 'open' && v && typeof v === 'object' && !Array.isArray(v)) {
        out[k] = { known: v.known };
      } else out[k] = normalize(v);
    }
    return out;
  }
  return value;
}

const WITHIN_BODY = {
  geometry: {
    type: 'Polygon',
    coordinates: [[
      [105.80, 20.98],
      [105.90, 20.98],
      [105.90, 21.06],
      [105.80, 21.06],
      [105.80, 20.98],
    ]],
  },
};

const PUBLIC_CASES = [
  { name: 'museums', path: '/api/museums' },
  { name: 'museum-1', path: '/api/museums/1' },
  { name: 'nearby', path: '/api/nearby?lat=21.0285&lng=105.8523&radius_km=2' },
  { name: 'nearest', path: '/api/nearest?lat=21.0285&lng=105.8523&k=3' },
  { name: 'within', method: 'post', path: '/api/within', body: WITHIN_BODY },
  { name: 'bbox', path: '/api/bbox?west=105.75&south=20.95&east=105.95&north=21.1' },
  { name: 'distance', path: '/api/distance?lat1=21.0285&lng1=105.8523&lat2=21.0245&lng2=105.8412' },
  { name: 'clusters', path: '/api/clusters?eps_m=1500&minpoints=2' },
  { name: 'stats', path: '/api/stats' },
  { name: 'exhibits', path: '/api/exhibits' },
];

async function call(app, c) {
  const agent = request(app);
  const method = c.method || 'get';
  let req = agent[method](c.path);
  if (c.body) req = req.send(c.body);
  return req;
}

module.exports = { createApp, request, normalize, PUBLIC_CASES, WITHIN_BODY, call };
