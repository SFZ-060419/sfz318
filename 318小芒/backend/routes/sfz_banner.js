/* ============================================
 * 小芒App仿制项目 - Banner路由
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * ============================================ */
const router = require('express').Router();
const c = require('../controllers/sfz_banner.controller');

router.get('/', c.list);

module.exports = router;
