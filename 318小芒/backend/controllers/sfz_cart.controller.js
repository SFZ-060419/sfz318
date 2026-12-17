/* ============================================
 * 小芒App仿制项目 - 购物车控制器
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * ============================================ */
const pool = require('../config/sfz_db');

exports.list = async (req, res) => {
  try {
    // LEFT JOIN 商品表: 名称/价格实时取最新值(后台改价后购物车同步), 商品被删时回退到加入时快照
    const [rows] = await pool.query(
      'SELECT c.*, p.sfz_name AS p_name, p.sfz_price AS p_price, p.sfz_old_price AS p_old_price ' +
      'FROM sfz_cart_items c LEFT JOIN sfz_products p ON c.sfz_product_id = p.id ORDER BY c.id');
    const data = rows.map(r => ({
      id: r.id, productId: r.sfz_product_id,
      name: r.p_name || r.sfz_name,
      price: Number(r.p_price !== null ? r.p_price : r.sfz_price),
      oldPrice: Number(r.p_old_price !== null ? r.p_old_price : r.sfz_old_price),
      spec: r.sfz_spec, qty: r.sfz_qty, checked: !!r.sfz_checked, discount: r.sfz_discount
    }));
    console.log('[sfz_cart] list =>', data.length, '条(价格实时关联商品表)');
    res.json({ code: 0, msg: '获取购物车成功', data: data });
  } catch (err) {
    console.error('[sfz_cart] list异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};
