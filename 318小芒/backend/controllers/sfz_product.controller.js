/* ============================================
 * 小芒App仿制项目 - 商品控制器
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * 支持分类筛选(?category=)与关键词搜索(?keyword=)
 * ============================================ */
const pool = require('../config/sfz_db');

// DB行 -> 前端友好字段
function sfzMap(row) {
  return {
    id: row.id, name: row.sfz_name, price: Number(row.sfz_price),
    oldPrice: Number(row.sfz_old_price), tag: row.sfz_tag,
    stock: row.sfz_stock, emoji: row.sfz_emoji
  };
}
// 请求体 -> DB列值
function sfzUnmap(d) {
  return [d.name, d.price, d.oldPrice === undefined ? d.price : d.oldPrice, d.tag || '周边', d.stock || 100, d.emoji || '🎁'];
}

exports.list = async (req, res) => {
  try {
    const { category, keyword } = req.query;
    let sql = 'SELECT * FROM sfz_products WHERE 1=1';
    const params = [];
    if (category) { sql += ' AND sfz_tag = ?'; params.push(category); }
    if (keyword) { sql += ' AND sfz_name LIKE ?'; params.push('%' + keyword + '%'); }
    sql += ' ORDER BY id';
    const [rows] = await pool.query(sql, params);
    const data = rows.map(sfzMap);
    console.log('[sfz_product] list =>', data.length, '条');
    res.json({ code: 0, msg: '获取商品列表成功', data: data });
  } catch (err) {
    console.error('[sfz_product] list异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};

exports.detail = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM sfz_products WHERE id = ? LIMIT 1', [req.params.id]);
    if (!rows.length) return res.json({ code: 1, msg: '商品不存在', data: null });
    res.json({ code: 0, msg: '获取商品详情成功', data: sfzMap(rows[0]) });
  } catch (err) {
    console.error('[sfz_product] detail异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};

exports.create = async (req, res) => {
  try {
    const d = req.body || {};
    if (!d.name || d.price === undefined) {
      return res.json({ code: 1, msg: '商品名和价格不能为空', data: null });
    }
    const v = sfzUnmap(d);
    const [r] = await pool.query(
      'INSERT INTO sfz_products (sfz_name, sfz_price, sfz_old_price, sfz_tag, sfz_stock, sfz_emoji) VALUES (?,?,?,?,?,?)', v);
    const [rows] = await pool.query('SELECT * FROM sfz_products WHERE id = ?', [r.insertId]);
    console.log('[sfz_product] 新增 id=', r.insertId);
    res.json({ code: 0, msg: '新增成功', data: sfzMap(rows[0]) });
  } catch (err) {
    console.error('[sfz_product] create异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};

exports.update = async (req, res) => {
  try {
    const d = req.body || {};
    const v = sfzUnmap(d);
    const [r] = await pool.query(
      'UPDATE sfz_products SET sfz_name=?, sfz_price=?, sfz_old_price=?, sfz_tag=?, sfz_stock=?, sfz_emoji=? WHERE id=?',
      [...v, req.params.id]);
    if (!r.affectedRows) return res.json({ code: 1, msg: '商品不存在', data: null });
    const [rows] = await pool.query('SELECT * FROM sfz_products WHERE id = ?', [req.params.id]);
    console.log('[sfz_product] 修改 id=', req.params.id);
    res.json({ code: 0, msg: '修改成功', data: sfzMap(rows[0]) });
  } catch (err) {
    console.error('[sfz_product] update异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};

exports.remove = async (req, res) => {
  try {
    const [r] = await pool.query('DELETE FROM sfz_products WHERE id = ?', [req.params.id]);
    if (!r.affectedRows) return res.json({ code: 1, msg: '商品不存在', data: null });
    console.log('[sfz_product] 删除 id=', req.params.id);
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (err) {
    console.error('[sfz_product] remove异常:', err.message);
    res.status(500).json({ code: 500, msg: err.message, data: null });
  }
};
