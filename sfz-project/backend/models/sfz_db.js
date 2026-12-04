/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-20 | 大模型：GLM-5.3-Flash
 *
 * MySQL 数据库连接池（凭据来自 backend/.env）
 */
const mysql = require('mysql2/promise');

const sfz_pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'sfz_project',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = sfz_pool;
