/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-20 | 大模型：GLM-5.3-Flash
 *
 * 科技新闻控制器
 */
const sfz_pool = require('../models/sfz_db');

/**
 * GET /api/news
 * 查询全部科技新闻，按发布时间倒序
 */
exports.sfz_list = async (req, res) => {
  try {
    const [sfz_rows] = await sfz_pool.query(
      'SELECT sfz_id, sfz_title, sfz_summary, sfz_source, sfz_category, sfz_publish_time FROM sfz_news ORDER BY sfz_publish_time DESC'
    );
    res.json({
      code: 0,
      msg: '查询成功',
      data: { total: sfz_rows.length, list: sfz_rows }
    });
  } catch (sfz_err) {
    console.error('[sfz_news_list_error]', sfz_err.code || sfz_err.message);
    res.json({ code: 1, msg: '查询新闻失败：' + (sfz_err.code || sfz_err.message), data: null });
  }
};
