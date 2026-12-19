const express = require('express');
const { fetchRoute } = require('./service');
const { num } = require('../../shared/query');

const router = express.Router();
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: e.message }); });

router.get('/route', wrap(async (req, res) => {
  const fromLat = num(req.query.fromLat);
  const fromLng = num(req.query.fromLng);
  const toLat = num(req.query.toLat);
  const toLng = num(req.query.toLng);
  const valid = Number.isFinite(fromLat) && fromLat >= -90 && fromLat <= 90
    && Number.isFinite(fromLng) && fromLng >= -180 && fromLng <= 180
    && Number.isFinite(toLat) && toLat >= -90 && toLat <= 90
    && Number.isFinite(toLng) && toLng >= -180 && toLng <= 180;
  if (!valid) return res.status(400).json({ error: 'Cần fromLat, fromLng, toLat, toLng hợp lệ' });

  const body = await fetchRoute({ lat: fromLat, lng: fromLng }, { lat: toLat, lng: toLng });
  if (!body) return res.status(502).json({ error: 'Không kết nối được dịch vụ chỉ đường' });
  res.json(body);
}));

module.exports = router;
