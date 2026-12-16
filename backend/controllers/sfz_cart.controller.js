/* ============================================
 * 小芒App仿制项目 - 购物车控制器
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * ============================================ */
const pool = require('../config/sfz_db');

exports.list = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM sfz_cart_items ORDER BY id');
    const data = rows.map(r => ({
      id: r.id, productId: r.sfz_product_id, name: r.sfz_name,
      price: Number(r.sfz_price), oldPrice: Number(r.sfz_old_price),
      spec: r.sfz_spec, qty: r.sfz_qty, checked: !!r.sfz_checked, discount: r.sfz_discount
    }));
    console.log('[sfz_cart] list =>', data.length, '条');
    res.json({ code: 0, msg: '获取购物车成功', data: data });
  } catch (err) {
    console.error('[sfz_cart] list异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};
