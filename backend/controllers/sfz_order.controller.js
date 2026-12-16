/* ============================================
 * 小芒App仿制项目 - 订单控制器
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * ============================================ */
const pool = require('../config/sfz_db');

function sfzMap(row) {
  return {
    id: row.id, no: row.sfz_no, user: row.sfz_user_name,
    amount: Number(row.sfz_amount), status: row.sfz_status,
    createdAt: row.sfz_created_at
  };
}

exports.list = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM sfz_orders ORDER BY id');
    const data = rows.map(sfzMap);
    console.log('[sfz_order] list =>', data.length, '条');
    res.json({ code: 0, msg: '获取订单成功', data: data });
  } catch (err) {
    console.error('[sfz_order] list异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};

exports.create = async (req, res) => {
  try {
    const d = req.body || {};
    if (!d.user || d.amount === undefined) {
      return res.json({ code: 1, msg: '买家和金额不能为空', data: null });
    }
    const no = d.no || 'XM' + Date.now();
    const status = d.status || '待付款';
    await pool.query(
      'INSERT INTO sfz_orders (sfz_no, sfz_user_name, sfz_amount, sfz_status) VALUES (?,?,?,?)',
      [no, d.user, d.amount, status]);
    const [rows] = await pool.query('SELECT * FROM sfz_orders WHERE sfz_no = ? LIMIT 1', [no]);
    console.log('[sfz_order] 新增 no=', no);
    res.json({ code: 0, msg: '新增成功', data: sfzMap(rows[0]) });
  } catch (err) {
    console.error('[sfz_order] create异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};

exports.update = async (req, res) => {
  try {
    const d = req.body || {};
    if (!d.user || d.amount === undefined) {
      return res.json({ code: 1, msg: '买家和金额不能为空', data: null });
    }
    const [r] = await pool.query(
      'UPDATE sfz_orders SET sfz_no=?, sfz_user_name=?, sfz_amount=?, sfz_status=? WHERE id=?',
      [d.no, d.user, d.amount, d.status || '待付款', req.params.id]);
    if (!r.affectedRows) return res.json({ code: 1, msg: '订单不存在', data: null });
    const [rows] = await pool.query('SELECT * FROM sfz_orders WHERE id = ?', [req.params.id]);
    console.log('[sfz_order] 修改 id=', req.params.id);
    res.json({ code: 0, msg: '修改成功', data: sfzMap(rows[0]) });
  } catch (err) {
    console.error('[sfz_order] update异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};

exports.remove = async (req, res) => {
  try {
    const [r] = await pool.query('DELETE FROM sfz_orders WHERE id = ?', [req.params.id]);
    if (!r.affectedRows) return res.json({ code: 1, msg: '订单不存在', data: null });
    console.log('[sfz_order] 删除 id=', req.params.id);
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (err) {
    console.error('[sfz_order] remove异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};
