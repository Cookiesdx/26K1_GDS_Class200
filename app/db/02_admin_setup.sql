-- Phân quyền quản trị: thêm cột role cho bảng users (chạy được nhiều lần).
-- Lần đầu thêm cột, các tài khoản đã có trong bảng users (dữ liệu gốc chỉ có 1 tài khoản quản trị) được đặt role = 'admin'.
-- Tài khoản tạo sau đó mặc định role = 'user' và KHÔNG có quyền thêm/sửa/xoá.
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
                 WHERE table_schema = 'bao_tang' AND table_name = 'users' AND column_name = 'role') THEN
    ALTER TABLE bao_tang.users ADD COLUMN role text NOT NULL DEFAULT 'user';
    UPDATE bao_tang.users SET role = 'admin';
  END IF;
END $$;
