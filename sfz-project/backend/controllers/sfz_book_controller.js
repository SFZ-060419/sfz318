/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-20 | 大模型：GLM-5.3-Flash
 *
 * 图书图文列表控制器
 */
const sfz_pool = require('../models/sfz_db');

/**
 * GET /api/books
 * 查询全部图书（图文列表），按图书 ID 正序
 */
exports.sfz_list = async (req, res) => {
  try {
    const [sfz_rows] = await sfz_pool.query(
      'SELECT sfz_id, sfz_title, sfz_author, sfz_price, sfz_category, sfz_cover, sfz_description FROM sfz_books ORDER BY sfz_id ASC'
    );
    res.json({
      code: 0,
      msg: '查询成功',
      data: { total: sfz_rows.length, list: sfz_rows }
    });
  } catch (sfz_err) {
    console.error('[sfz_books_list_error]', sfz_err.code || sfz_err.message);
    res.json({ code: 1, msg: '查询图书失败：' + (sfz_err.code || sfz_err.message), data: null });
  }
};
