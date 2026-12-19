const pool = require('../../db/pool');

const publicList = (params) => pool.query(
  `SELECT e.id, e.item_no, e.name, e.description, e.image_url, e.source_url,
          m.id AS museum_id, m.name AS museum_name, m.type AS museum_type
   FROM exhibits e JOIN museums m ON m.id = e.museum_id
   WHERE ($1::text IS NULL OR unaccent(e.name || ' ' || coalesce(e.description,'')) ILIKE '%' || unaccent($1) || '%')
     AND ($2::text IS NULL OR m.type = $2)
     AND ($3::bigint IS NULL OR m.id = $3)
   ORDER BY m.name, e.item_no`, params);

const byMuseum = (museumId) => pool.query(
  'SELECT id, item_no, name, description, image_url, source_url FROM exhibits WHERE museum_id = $1 ORDER BY item_no', [museumId]);

/* ---------- Quản trị ---------- */

const adminWhere = `($1::text IS NULL OR unaccent(e.name || ' ' || coalesce(e.description,'')) ILIKE '%' || unaccent($1) || '%') AND ($2::bigint IS NULL OR e.museum_id = $2)`;

const adminList = (params) => pool.query(
  `SELECT e.id, e.item_no, e.name, e.description, e.image_url, e.source_url, m.id AS museum_id, m.name AS museum_name, m.type AS museum_type
   FROM exhibits e JOIN museums m ON m.id = e.museum_id WHERE ${adminWhere} ORDER BY m.name, e.item_no LIMIT $3 OFFSET $4`, params);

const adminCount = (params) => pool.query(`SELECT count(*)::int AS n FROM exhibits e WHERE ${adminWhere}`, params);

const adminById = (id) => pool.query(
  `SELECT e.id, e.item_no, e.name, e.description, e.image_url, e.source_url, e.museum_id, m.name AS museum_name
   FROM exhibits e JOIN museums m ON m.id = e.museum_id WHERE e.id = $1`, [id]);

const insert = (params, client = pool) => client.query(
  'INSERT INTO exhibits (museum_id, item_no, name, description, image_url, source_url) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id', params);

const update = (params, client = pool) => client.query(
  'UPDATE exhibits SET museum_id = $1, item_no = $2, name = $3, description = $4, image_url = $5, source_url = $6 WHERE id = $7', params);

const remove = (id) => pool.query('DELETE FROM exhibits WHERE id = $1 RETURNING name', [id]);

const nextItemNo = (client, museumId) => client.query('SELECT COALESCE(MAX(item_no), 0) + 1 AS n FROM exhibits WHERE museum_id = $1', [museumId]);

const currentForUpdate = (client, id) => client.query('SELECT museum_id, item_no FROM exhibits WHERE id = $1', [id]);

const pageMuseumOptions = () => pool.query('SELECT id, name FROM museums WHERE id IN (SELECT museum_id FROM exhibits) ORDER BY name');

module.exports = {
  publicList, byMuseum,
  adminList, adminCount, adminById, insert, update, remove, nextItemNo, currentForUpdate,
  pageMuseumOptions,
};
