-- Quyền đọc tối thiểu cho vai trò chỉ đọc (không đăng nhập).
-- Chạy sau khi schema bao_tang đã được nạp.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'webgis_viewer') THEN
    EXECUTE 'CREATE ROLE webgis_viewer NOLOGIN';
  END IF;
END $$;

GRANT USAGE ON SCHEMA bao_tang TO webgis_viewer;
GRANT SELECT ON TABLE bao_tang.museums, bao_tang.exhibits, bao_tang.v_museums TO webgis_viewer;
