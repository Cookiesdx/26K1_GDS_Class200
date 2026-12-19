const pool = require('../../db/pool');

const pick = (salt) => pool.query(
  `SELECT e.id, e.name, e.description, e.image_url, m.id AS museum_id, m.name AS museum_name, m.type AS museum_type
   FROM exhibits e JOIN museums m ON m.id = e.museum_id
   WHERE e.image_url ~* '\\.(jpe?g|png|webp)' ORDER BY md5(e.id::text || current_date::text || $1) LIMIT 1`, [salt]);

const stats = () => pool.query(
  'SELECT (SELECT count(*) FROM museums)::int AS museums, (SELECT count(*) FROM exhibits)::int AS exhibits, (SELECT count(DISTINCT type) FROM museums)::int AS types'
);

module.exports = { pick, stats };
