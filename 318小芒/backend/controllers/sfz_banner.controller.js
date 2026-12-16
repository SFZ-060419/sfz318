/* ============================================
 * 小芒App仿制项目 - Banner控制器
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * ============================================ */
const pool = require('../config/sfz_db');

exports.list = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM sfz_banners ORDER BY id');
    const data = rows.map(r => ({ id: r.id, title: r.sfz_title, sub: r.sfz_sub, img: r.sfz_img }));
    console.log('[sfz_banner] list =>', data.length, '条');
    res.json({ code: 0, msg: '获取Banner成功', data: data });
  } catch (err) {
    console.error('[sfz_banner] list异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};
