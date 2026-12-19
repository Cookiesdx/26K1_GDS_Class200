const path = require('path');

if (process.env.DOTENV_DISABLE !== '1') {
  require('dotenv').config({ path: path.join(__dirname, '..', '..', '.env') });
}

const db = {
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT || 5432),
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
  database: process.env.PGDATABASE || 'gis',
};

module.exports = {
  port: Number(process.env.PORT || 3000),
  db,
  sessionSecret: process.env.SESSION_SECRET || null,
  osrm: {
    backendUrl: (process.env.OSRM_BACKEND_URL || '').replace(/\/$/, ''),
    publicUrl: (process.env.OSRM_PUBLIC_URL || 'https://router.project-osrm.org').replace(/\/$/, ''),
  },
};
