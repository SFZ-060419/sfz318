/* ============================================
 * 小芒App仿制项目 - 商品路由
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * ============================================ */
const router = require('express').Router();
const sfz_authMid = require('../middleware/sfz_auth');
const c = require('../controllers/sfz_product.controller');

// 公开接口: 列表/详情/搜索
router.get('/', c.list);
router.get('/:id', c.detail);
// 管理接口: 增删改须登录(未登录拦截)
router.post('/', sfz_authMid.sfz_authRequired, c.create);
router.put('/:id', sfz_authMid.sfz_authRequired, c.update);
router.delete('/:id', sfz_authMid.sfz_authRequired, c.remove);

module.exports = router;
