const pool = require('../../db/pool');
const { COLS } = require('../museums/repository');

/* ---------- SQL ---------- */

const nearbySql = (cols = COLS) => `
    WITH me AS (SELECT ST_SetSRID(ST_MakePoint($2, $1), 4326) AS g)
    SELECT ${cols},
           ST_Distance(m.geom::geography, me.g::geography) AS distance_m,
           degrees(ST_Azimuth(me.g, m.geom)) AS bearing
    FROM v_museums m, me
    WHERE ST_DWithin(m.geom::geography, me.g::geography, $3)
      AND ($4::text IS NULL OR m.type = $4)
    ORDER BY distance_m`;

const nearestSql = (cols = COLS) => `
    WITH me AS (SELECT ST_SetSRID(ST_MakePoint($2, $1), 4326) AS g),
    cand AS (
      SELECT m.* FROM v_museums m, me
      WHERE ($4::text IS NULL OR m.type = $4)
      ORDER BY m.geom <-> me.g
      LIMIT ($3::int * 3)
    )
    SELECT ${cols},
           ST_Distance(m.geom::geography, me.g::geography) AS distance_m,
           degrees(ST_Azimuth(me.g, m.geom)) AS bearing,
           ST_AsGeoJSON(ST_MakeLine(me.g, m.geom)) AS line
    FROM cand m, me
    ORDER BY distance_m
    LIMIT $3`;

const withinSql = (cols = COLS) => `
    WITH poly AS (SELECT ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON($1), 4326)) AS g)
    SELECT ${cols}
    FROM v_museums m, poly
    WHERE ST_Within(m.geom, poly.g)
      AND ($2::text IS NULL OR m.type = $2)
    ORDER BY m.name`;

const bboxSql = (cols = COLS) => `
    SELECT ${cols}
    FROM v_museums m
    WHERE m.geom && ST_MakeEnvelope($1, $2, $3, $4, 4326)
      AND ST_Intersects(m.geom, ST_MakeEnvelope($1, $2, $3, $4, 4326))
      AND ($5::text IS NULL OR m.type = $5)
    ORDER BY m.name`;

const DISTANCE_SQL = `
    WITH p AS (SELECT ST_SetSRID(ST_MakePoint($2, $1), 4326) AS a, ST_SetSRID(ST_MakePoint($4, $3), 4326) AS b)
    SELECT ST_Distance(a::geography, b::geography) AS meters,
           degrees(ST_Azimuth(a, b)) AS bearing,
           ST_AsGeoJSON(ST_MakeLine(a, b)) AS line,
           ST_Length(ST_MakeLine(a, b)::geography) AS line_m
    FROM p`;

const CLUSTERS_SQL = `
    WITH c AS (
      SELECT id, name, type, geom,
             ST_ClusterDBSCAN(ST_Transform(geom, 32648), eps := $1, minpoints := $2) OVER () AS cid
      FROM v_museums
    )
    SELECT cid, count(*)::int AS n, array_agg(id ORDER BY id) AS ids, array_agg(name ORDER BY id) AS names,
           ST_AsGeoJSON(ST_Transform(ST_Buffer(ST_Transform(ST_ConvexHull(ST_Collect(geom)), 32648), 250), 4326)) AS hull,
           ST_AsGeoJSON(ST_Centroid(ST_Collect(geom))) AS centroid
    FROM c WHERE cid IS NOT NULL
    GROUP BY cid ORDER BY n DESC`;

const NOISE_SQL = `SELECT count(*)::int AS n FROM (SELECT ST_ClusterDBSCAN(ST_Transform(geom, 32648), eps := $1, minpoints := $2) OVER () AS cid FROM v_museums) t WHERE cid IS NULL`;

const WITHIN_AGG_SQL = `WITH poly AS (SELECT ST_MakeValid(ST_SetSRID(ST_GeomFromGeoJSON($1), 4326)) AS g),
          hit AS (SELECT m.geom FROM v_museums m, poly WHERE ST_Within(m.geom, poly.g) AND ($2::text IS NULL OR m.type = $2))
     SELECT ST_Area(poly.g::geography) / 1e6 AS area_km2,
            ST_Perimeter(poly.g::geography) / 1e3 AS perimeter_km,
            (SELECT ST_AsGeoJSON(ST_Centroid(ST_Collect(geom))) FROM hit) AS centroid,
            (SELECT ST_AsGeoJSON(ST_ConvexHull(ST_Collect(geom))) FROM hit) AS hull
     FROM poly`;

const BUFFER_SQL = 'SELECT ST_AsGeoJSON(ST_Buffer(ST_SetSRID(ST_MakePoint($2,$1),4326)::geography, $3)::geometry) AS g';

/* ---------- Truy vấn ---------- */

const nearby = (params) => pool.query(nearbySql(), params);
const nearbyArea = (params) => pool.query(BUFFER_SQL, params);
const nearest = (params) => pool.query(nearestSql(), params);
const within = (params) => pool.query(withinSql(), params);
const withinAgg = (params) => pool.query(WITHIN_AGG_SQL, params);
const bbox = (params) => pool.query(bboxSql(), params);
const distance = (params) => pool.query(DISTANCE_SQL, params);
const clusters = (params) => pool.query(CLUSTERS_SQL, params);
const noise = (params) => pool.query(NOISE_SQL, params);

const byType = () => pool.query('SELECT type, count(*)::int AS n FROM v_museums GROUP BY type ORDER BY n DESC');
const geoStats = () => pool.query(
  `SELECT count(*)::int AS total, ST_AsGeoJSON(ST_Extent(geom)::geometry) AS extent,
      ST_AsGeoJSON(ST_ConvexHull(ST_Collect(geom))) AS hull,
      ST_Area(ST_ConvexHull(ST_Collect(geom))::geography) / 1e6 AS hull_km2 FROM v_museums`);
const exhibitCount = () => pool.query('SELECT count(*)::int AS n FROM exhibits');

module.exports = {
  nearbySql, nearestSql, withinSql, bboxSql,
  DISTANCE_SQL, CLUSTERS_SQL, NOISE_SQL, WITHIN_AGG_SQL, BUFFER_SQL,
  nearby, nearbyArea, nearest, within, withinAgg, bbox, distance, clusters, noise,
  byType, geoStats, exhibitCount,
};
