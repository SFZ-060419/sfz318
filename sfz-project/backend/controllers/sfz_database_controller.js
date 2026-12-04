/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-20 | 大模型：GLM-5.3-Flash
 *
 * 数据库连接测试控制器（仅课程作业使用）
 */
const mysql = require('mysql2/promise');

/**
 * POST /api/database/connect
 * body: { "username": "root", "password": "xxx" }
 * 使用传入的凭据尝试连接 MySQL，返回统一 JSON 格式
 */
exports.sfz_connect = async (req, res) => {
  const sfz_username = req.body && req.body.username;
  const sfz_password = req.body && req.body.password;

  // 参数校验
  if (!sfz_username || sfz_password === undefined || sfz_password === null) {
    return res.json({ code: 1, msg: '请输入用户名和密码', data: null });
  }

  const sfz_host = process.env.DB_HOST || 'localhost';

  try {
    const sfz_conn = await mysql.createConnection({
      host: sfz_host,
      user: sfz_username,
      password: sfz_password
    });

    const [sfz_rows] = await sfz_conn.query('SELECT VERSION() AS sfz_version');
    await sfz_conn.end();

    res.json({
      code: 0,
      msg: '数据库连接成功',
      data: {
        host: sfz_host,
        user: sfz_username,
        mysql_version: sfz_rows[0].sfz_version,
        time: new Date().toISOString()
      }
    });
  } catch (sfz_err) {
    console.error('[sfz_db_connect_error]', sfz_err.code || sfz_err.message);
    res.json({
      code: 1,
      msg: '数据库连接失败：' + (sfz_err.code || sfz_err.message),
      data: null
    });
  }
};
