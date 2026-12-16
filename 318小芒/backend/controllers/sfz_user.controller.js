/* ============================================
 * 小芒App仿制项目 - 用户控制器
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * ============================================ */
const pool = require('../config/sfz_db');

function sfzMap(row) {
  return {
    id: row.id, name: row.sfz_name, level: row.sfz_level,
    orders: row.sfz_orders_count, phone: row.sfz_phone
  };
}

exports.list = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM sfz_app_users ORDER BY id');
    const data = rows.map(sfzMap);
    console.log('[sfz_user] list =>', data.length, '条');
    res.json({ code: 0, msg: '获取用户成功', data: data });
  } catch (err) {
    console.error('[sfz_user] list异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};

exports.create = async (req, res) => {
  try {
    const d = req.body || {};
    if (!d.name) return res.json({ code: 1, msg: '昵称不能为空', data: null });
    await pool.query(
      'INSERT INTO sfz_app_users (sfz_name, sfz_level, sfz_orders_count, sfz_phone) VALUES (?,?,?,?)',
      [d.name, d.level || 'Lv.1', d.orders || 0, d.phone || '']);
    const [rows] = await pool.query('SELECT * FROM sfz_app_users WHERE sfz_phone=? ORDER BY id DESC LIMIT 1', [d.phone || '']);
    console.log('[sfz_user] 新增 name=', d.name);
    res.json({ code: 0, msg: '新增成功', data: sfzMap(rows[0] || { id: 0, sfz_name: d.name, sfz_level: d.level, sfz_orders_count: d.orders, sfz_phone: d.phone }) });
  } catch (err) {
    console.error('[sfz_user] create异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};

exports.update = async (req, res) => {
  try {
    const d = req.body || {};
    if (!d.name) return res.json({ code: 1, msg: '昵称不能为空', data: null });
    const [r] = await pool.query(
      'UPDATE sfz_app_users SET sfz_name=?, sfz_level=?, sfz_orders_count=?, sfz_phone=? WHERE id=?',
      [d.name, d.level || 'Lv.1', d.orders || 0, d.phone || '', req.params.id]);
    if (!r.affectedRows) return res.json({ code: 1, msg: '用户不存在', data: null });
    const [rows] = await pool.query('SELECT * FROM sfz_app_users WHERE id = ?', [req.params.id]);
    console.log('[sfz_user] 修改 id=', req.params.id);
    res.json({ code: 0, msg: '修改成功', data: sfzMap(rows[0]) });
  } catch (err) {
    console.error('[sfz_user] update异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};

exports.remove = async (req, res) => {
  try {
    const [r] = await pool.query('DELETE FROM sfz_app_users WHERE id = ?', [req.params.id]);
    if (!r.affectedRows) return res.json({ code: 1, msg: '用户不存在', data: null });
    console.log('[sfz_user] 删除 id=', req.params.id);
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (err) {
    console.error('[sfz_user] remove异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};
