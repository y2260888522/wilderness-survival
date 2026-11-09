/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_path = require('path');
const yuan_mysql = require('mysql2/promise');

require('dotenv').config({ path: yuan_path.join(__dirname, '..', '.env') });

const yuan_pool = yuan_mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'wilderness_survival',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4_unicode_ci'
});

module.exports = yuan_pool;
