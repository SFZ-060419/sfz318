/* ============================================
 * 小芒App仿制项目 - 消息控制器
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * ============================================ */
const pool = require('../config/sfz_db');

exports.list = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM sfz_messages ORDER BY id');
    const data = rows.map(r => ({
      id: r.id, type: r.sfz_type, title: r.sfz_title, desc: r.sfz_desc,
      time: r.sfz_time, badge: r.sfz_badge, emoji: r.sfz_emoji, color: r.sfz_color
    }));
    console.log('[sfz_message] list =>', data.length, '条');
    res.json({ code: 0, msg: '获取消息成功', data: data });
  } catch (err) {
    console.error('[sfz_message] list异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};
