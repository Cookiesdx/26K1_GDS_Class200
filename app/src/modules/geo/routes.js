const express = require('express');
const repo = require('./repository');
const { showSql } = require('./sql-display');
const { COLS_DISPLAY } = require('../museums/repository');
const { shape } = require('../museums/serializer');
const { num, typeParam, bad } = require('../../shared/query');

const router = express.Router();
const wrap = (fn) => (req, res) => fn(req, res).catch((e) => { console.error(e); res.status(500).json({ error: e.message }); });

router.get('/nearby', wrap(async (req, res) => {
  const lat = num(req.query.lat), lng = num(req.query.lng);
  const km = req.query.radius_km === undefined ? 5 : num(req.query.radius_km);
  if ([lat, lng, km].some(Number.isNaN) || km <= 0 || km > 50) return bad(res, 'Cần lat, lng và radius_km trong khoảng 0–50');
  const type = typeParam(req.query.type);
  const params = [lat, lng, km * 1000, type];
  const { rows } = await repo.nearby(params);
  const buf = await repo.nearbyArea([lat, lng, km * 1000]);
  res.json({ count: rows.length, items: rows.map((r) => shape(r)), area: JSON.parse(buf.rows[0].g), sql: showSql(repo.nearbySql(COLS_DISPLAY), params) });
}));

router.get('/nearest', wrap(async (req, res) => {
  const lat = num(req.query.lat), lng = num(req.query.lng);
  const k = Math.min(Math.max(parseInt(req.query.k || '3', 10) || 3, 1), 17);
  if ([lat, lng].some(Number.isNaN)) return bad(res, 'Cần lat và lng');
  const type = typeParam(req.query.type);
  const params = [lat, lng, k, type];
  const { rows } = await repo.nearest(params);
  res.json({ count: rows.length, items: rows.map((r) => shape(r)), sql: showSql(repo.nearestSql(COLS_DISPLAY), params) });
}));

router.post('/within', wrap(async (req, res) => {
  const geo = req.body && req.body.geometry;
  if (!geo || geo.type !== 'Polygon') return bad(res, 'Cần một Polygon GeoJSON');
  const type = typeParam(req.body.type);
  const gj = JSON.stringify(geo);
  const { rows } = await repo.within([gj, type]);
  const agg = await repo.withinAgg([gj, type]);
  const a = agg.rows[0];
  res.json({
    count: rows.length, items: rows.map((r) => shape(r)),
    areaKm2: Number(a.area_km2), perimeterKm: Number(a.perimeter_km),
    centroid: a.centroid ? JSON.parse(a.centroid) : null, hull: a.hull ? JSON.parse(a.hull) : null,
    sql: showSql(repo.withinSql(COLS_DISPLAY), [gj.length > 80 ? gj.slice(0, 77) + '…' : gj, type]),
  });
}));

router.get('/bbox', wrap(async (req, res) => {
  const [w, s, e, n] = ['west', 'south', 'east', 'north'].map((k) => num(req.query[k]));
  if ([w, s, e, n].some(Number.isNaN)) return bad(res, 'Cần west, south, east, north');
  const type = typeParam(req.query.type);
  const params = [w, s, e, n, type];
  const { rows } = await repo.bbox(params);
  res.json({ count: rows.length, items: rows.map((r) => shape(r)), sql: showSql(repo.bboxSql(COLS_DISPLAY), params) });
}));

router.get('/distance', wrap(async (req, res) => {
  const [lat1, lng1, lat2, lng2] = ['lat1', 'lng1', 'lat2', 'lng2'].map((k) => num(req.query[k]));
  if ([lat1, lng1, lat2, lng2].some(Number.isNaN)) return bad(res, 'Cần lat1, lng1, lat2, lng2');
  const params = [lat1, lng1, lat2, lng2];
  const { rows } = await repo.distance(params);
  const r = rows[0];
  res.json({ meters: Math.round(Number(r.meters)), bearing: Number(r.bearing), line: JSON.parse(r.line), sql: showSql(repo.DISTANCE_SQL, params) });
}));

router.get('/clusters', wrap(async (req, res) => {
  const eps = Math.min(Math.max(num(req.query.eps_m) || 1500, 100), 20000);
  const minpts = Math.min(Math.max(parseInt(req.query.minpoints || '2', 10) || 2, 2), 10);
  const { rows } = await repo.clusters([eps, minpts]);
  const noise = await repo.noise([eps, minpts]);
  res.json({
    eps, minpts, noise: noise.rows[0].n,
    clusters: rows.map((r) => ({ id: r.cid, n: r.n, ids: r.ids.map(Number), names: r.names, hull: JSON.parse(r.hull), centroid: JSON.parse(r.centroid) })),
    sql: showSql(repo.CLUSTERS_SQL, [eps, minpts]),
  });
}));

router.get('/stats', wrap(async (_req, res) => {
  const [byType, geo, ex] = await Promise.all([repo.byType(), repo.geoStats(), repo.exhibitCount()]);
  const g = geo.rows[0];
  res.json({ total: g.total, exhibits: ex.rows[0].n, byType: byType.rows, extent: JSON.parse(g.extent), hull: JSON.parse(g.hull), hullKm2: Number(g.hull_km2) });
}));

module.exports = router;
