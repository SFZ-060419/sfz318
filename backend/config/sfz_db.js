/* ============================================
 * 小芒App仿制项目 - 后端数据库连接池
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * 凭据全部来自 backend/.env, 不出现在代码中
 * ============================================ */
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME || 'sfz_xiaomang',
  waitForConnections: true,
  connectionLimit: 10,
  allowPublicKeyRetrieval: true
});

module.exports = pool;
