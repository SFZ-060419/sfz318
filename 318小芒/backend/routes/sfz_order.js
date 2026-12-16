/* ============================================
 * 小芒App仿制项目 - 订单路由(全部需登录, 未登录拦截)
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * ============================================ */
const router = require('express').Router();
const sfz_authMid = require('../middleware/sfz_auth');
const c = require('../controllers/sfz_order.controller');

router.use(sfz_authMid.sfz_authRequired);
router.get('/', c.list);
router.post('/', c.create);
router.put('/:id', c.update);
router.delete('/:id', c.remove);

module.exports = router;
