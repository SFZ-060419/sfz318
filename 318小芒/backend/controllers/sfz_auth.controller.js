/* ============================================
 * 小芒App仿制项目 - 认证控制器
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * 演示环境: 手机号+4位验证码校验通过即签发token
 * ============================================ */
const { sfz_issueToken } = require('../middleware/sfz_auth');
const pool = require('../config/sfz_db');

exports.login = async (req, res) => {
  try {
    const { sfz_phone, sfz_code } = req.body || {};
    if (!/^1\d{10}$/.test(sfz_phone || '')) {
      return res.json({ code: 1, msg: '手机号格式不正确', data: null });
    }
    if (!/^\d{4}$/.test(sfz_code || '')) {
      return res.json({ code: 1, msg: '验证码格式不正确', data: null });
    }
    const token = sfz_issueToken(sfz_phone);
    const data = { token: token, phone: sfz_phone };
    console.log('[sfz_auth] 登录成功:', sfz_phone, 'token:', token);
    res.json({ code: 0, msg: '登录成功', data: data });
  } catch (err) {
    console.error('[sfz_auth] 登录异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};

exports.me = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM sfz_app_users WHERE sfz_phone = ? LIMIT 1', [req.sfzPhone]);
    const row = rows[0];
    res.json({
      code: 0, msg: '查询成功',
      data: row ? { name: row.sfz_name, level: row.sfz_level, phone: row.sfz_phone } : { phone: req.sfzPhone }
    });
  } catch (err) {
    console.error('[sfz_auth] 查询异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};
