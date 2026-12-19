/* Xuất bảo tàng ra GeoJSON:  node scripts/export-geojson.js  ->  data/bao_tang.geojson */
const fs = require('fs');
const path = require('path');
const pool = require('../src/db/pool');

(async () => {
  const { rows } = await pool.query(`SELECT jsonb_build_object('type','FeatureCollection','features',
      COALESCE(jsonb_agg(jsonb_build_object('type','Feature','id',id,'geometry',ST_AsGeoJSON(geom)::jsonb,
        'properties',jsonb_build_object('id',id,'name',name,'type',type,'address',address,'website',website))),'[]'::jsonb)) AS fc
    FROM museums`);
  const out = path.join(__dirname, '..', 'data', 'bao_tang.geojson');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(rows[0].fc, null, 2));
  console.log('Đã ghi', out, `(${rows[0].fc.features.length} bảo tàng)`);
  await pool.end();
})().catch((e) => { console.error(e.message); process.exit(1); });
