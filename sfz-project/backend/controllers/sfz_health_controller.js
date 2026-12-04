/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-20 | 大模型：GLM-5.3-Flash
 *
 * 健康检查控制器
 */

/**
 * GET /api/health
 * 返回服务运行状态
 */
exports.sfz_health = (req, res) => {
  res.json({
    code: 0,
    msg: '服务运行正常',
    data: { service: 'sfz-backend', port: 8318, time: new Date().toISOString() }
  });
};
