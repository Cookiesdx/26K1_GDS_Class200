const pool = require('../../db/pool');

const counts = () => pool.query(
  'SELECT (SELECT count(*) FROM museums)::int AS museums, (SELECT count(*) FROM exhibits)::int AS exhibits'
).then((r) => r.rows[0]);

async function stats() {
  const q = (sql) => pool.query(sql).then((r) => r.rows);
  const [[tot], byType, noEx, missing] = await Promise.all([
    q("SELECT (SELECT count(*) FROM museums)::int AS museums, (SELECT count(*) FROM exhibits)::int AS exhibits, (SELECT count(*) FROM exhibits WHERE image_url IS NULL OR image_url = '')::int AS no_image"),
    q('SELECT type, count(*)::int AS n FROM museums GROUP BY type ORDER BY n DESC'),
    q('SELECT id, name FROM v_museums m WHERE exhibit_museum_id = id AND NOT EXISTS (SELECT 1 FROM exhibits e WHERE e.museum_id = m.id) ORDER BY name'),
    q(`SELECT id, name, (opening_hours IS NULL) AS no_hours, (ticket_prices IS NULL) AS no_ticket, (address IS NULL) AS no_address
       FROM museums WHERE opening_hours IS NULL OR ticket_prices IS NULL OR address IS NULL ORDER BY name`),
  ]);
  return {
    ...tot,
    byType,
    noExhibits: noEx.map((r) => ({ id: Number(r.id), name: r.name })),
    missing: missing.map((r) => ({ id: Number(r.id), name: r.name, noHours: r.no_hours, noTicket: r.no_ticket, noAddress: r.no_address })),
  };
}

module.exports = { counts, stats };
