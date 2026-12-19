# Xây dựng bộ cơ sở dữ liệu không gian các bảo tàng ở thành phố Hà Nội

# Hướng dẫn sử dụng

## 1. Docker Compose (recommended)

### Yêu cầu:
- Docker Engine
- Máy tính kết nối mạng
- Kiến thức cơ bản về Docker Compose, nodejs, pgadmin, postgres

```bash
cd 26K1_GDS_Class200
cp .env.example .env
# Sửa các trường đã yêu cầu trong file .env
docker compose up -d
```

## 2. Chạy trực tiếp

### Yêu cầu:
- Node.js 18+, PostgreSQL 14–19, PostGIS 3.7.0
- Kiến thức cơ bản về nodejs, pgadmin và postgres

```bash
cd 26K1_GDS_Class200/app
cp .env.example .env
# Sửa PGHOST, PGUSER, PGPASSWORD, PGDATABASE, SESSION_SECRET trong file .env cho phù hợp với môi trường
npm install
npm run db:setup
# Chạy ở dev mode
npm run dev
# Chạy bình thường
npm start
```

Truy cập app tại `http://localhost:3000/`




