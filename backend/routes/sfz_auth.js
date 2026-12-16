/* ============================================
 * 小芒App仿制项目 - 认证路由
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * ============================================ */
const router = require('express').Router();
const sfz_auth = require('../controllers/sfz_auth.controller');
const sfz_authMid = require('../middleware/sfz_auth');

router.post('/login', sfz_auth.login);
router.get('/me', sfz_authMid.sfz_authRequired, sfz_auth.me);

module.exports = router;
