const { Pool } = require('pg');
const { db } = require('../config/env');

const pool = new Pool({
  ...db,
  max: 8,
  options: '-c search_path=bao_tang,public',
});

module.exports = pool;
