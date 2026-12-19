-- Chạy SAU khi đã nạp du_lieu_bao_tang.sql
CREATE EXTENSION IF NOT EXISTS postgis;
CREATE EXTENSION IF NOT EXISTS unaccent;

-- Khoá chính / chỉ mục không gian cho truy vấn bán kính, KNN, within...
ALTER TABLE bao_tang.museums ALTER COLUMN geom TYPE geometry(Point, 4326) USING ST_SetSRID(geom, 4326);
CREATE INDEX IF NOT EXISTS museums_geom_gist ON bao_tang.museums USING gist (geom);
CREATE INDEX IF NOT EXISTS museums_geog_gist ON bao_tang.museums USING gist ((geom::geography));
CREATE INDEX IF NOT EXISTS museums_type_idx ON bao_tang.museums (type);

-- Đồng bộ lat/long -> geom (phòng khi nhập tay thiếu geom)
UPDATE bao_tang.museums SET geom = ST_SetSRID(ST_MakePoint(long::float8, lat::float8), 4326)
WHERE geom IS NULL AND lat IS NOT NULL AND long IS NOT NULL;

-- View dùng chung cho web: bảo tàng + mã bảo tàng chứa hiện vật dùng chung (vd. cơ sở 2 dùng hiện vật của cơ sở 1)
CREATE OR REPLACE VIEW bao_tang.v_museums AS
SELECT m.id, m.name, m.type, m.address, m.website, m.note, m.bus_route,
       m.opening_hours, m.ticket_prices, m.services, m.geom,
       COALESCE(NULLIF(substring(m.note from 'hiện vật với id ([0-9]+)'), '')::bigint, m.id) AS exhibit_museum_id
FROM bao_tang.museums m;
