const pool = require('../../db/pool');

const COLS = `m.id, m.name, m.type, m.address, m.website, m.note, m.bus_route,
  m.opening_hours, m.ticket_prices, m.services, m.exhibit_museum_id,
  ST_Y(m.geom) AS lat, ST_X(m.geom) AS lng,
  (SELECT e.image_url FROM exhibits e WHERE e.museum_id = m.exhibit_museum_id AND e.image_url ~* '\\.(jpe?g|png|webp)' ORDER BY e.item_no LIMIT 1) AS cover,
  (SELECT count(*) FROM exhibits e WHERE e.museum_id = m.exhibit_museum_id)::int AS exhibit_count`;

const COLS_DISPLAY = 'm.id, m.name, m.type, m.address, ... ';

const listSql = (cols = COLS) => `
    SELECT ${cols}
    FROM v_museums m
    WHERE ($1::text IS NULL OR unaccent(m.name || ' ' || coalesce(m.address,'')) ILIKE '%' || unaccent($1) || '%')
      AND ($2::text IS NULL OR m.type = $2)
    ORDER BY m.name`;

const list = (params, cols = COLS) => pool.query(listSql(cols), params);

const byId = (id) => pool.query(`SELECT ${COLS} FROM v_museums m WHERE m.id = $1`, [id]);

/* ---------- Quản trị ---------- */

const adminWhere = `($1::text IS NULL OR unaccent(m.name || ' ' || coalesce(m.address,'')) ILIKE '%' || unaccent($1) || '%') AND ($2::text IS NULL OR m.type = $2)`;

const adminList = (params) => pool.query(
  `SELECT m.id, m.name, m.type, m.address, m.website, m.lat, m.long, m.opening_hours, m.ticket_prices, m.bus_route, m.note,
          (SELECT count(*) FROM exhibits e WHERE e.museum_id = m.id)::int AS exhibit_count
   FROM museums m WHERE ${adminWhere} ORDER BY m.name LIMIT $3 OFFSET $4`, params);

const adminCount = (params) => pool.query(`SELECT count(*)::int AS n FROM museums m WHERE ${adminWhere}`, params);

const adminById = (id) => pool.query(
  `SELECT m.id, m.name, m.type, m.address, m.website, m.note, m.bus_route, m.opening_hours, m.ticket_prices, m.services,
          ST_Y(m.geom) AS lat, ST_X(m.geom) AS lng,
          (SELECT count(*) FROM exhibits e WHERE e.museum_id = m.id)::int AS exhibit_count,
          (SELECT e.image_url FROM exhibits e WHERE e.museum_id = m.id AND e.image_url ~* '\\.(jpe?g|png|webp)' ORDER BY e.item_no LIMIT 1) AS cover
   FROM museums m WHERE m.id = $1`, [id]);

const adminMeta = () => pool.query('SELECT id, name FROM v_museums WHERE exhibit_museum_id = id ORDER BY name');

const MUSEUM_COLS = 'name, website, note, lat, long, bus_route, address, geom, type, opening_hours, services, ticket_prices';

const insert = (params, client = pool) => client.query(
  `INSERT INTO museums (id, ${MUSEUM_COLS})
   SELECT COALESCE(MAX(id), 0) + 1, $1, $2, $3, $4::numeric, $5::numeric, $6, $7, ST_SetSRID(ST_MakePoint($5::float8, $4::float8), 4326), $8, $9, $10, $11 FROM museums
   RETURNING id`, params);

const update = (params) => pool.query(
  `UPDATE museums SET name = $1, website = $2, note = $3, lat = $4::numeric, long = $5::numeric, bus_route = $6, address = $7,
          geom = ST_SetSRID(ST_MakePoint($5::float8, $4::float8), 4326), type = $8, opening_hours = $9, services = $10, ticket_prices = $11
   WHERE id = $12`, params);

const remove = (id) => pool.query('DELETE FROM museums WHERE id = $1 RETURNING name', [id]);

module.exports = {
  COLS, COLS_DISPLAY, listSql, list, byId,
  adminList, adminCount, adminById, adminMeta,
  MUSEUM_COLS, insert, update, remove,
};
