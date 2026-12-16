/* ============================================
 * 小芒App仿制项目 - 后端入口 (Node.js + Express + MySQL)
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * 端口8318, /api/前缀, 静态托管frontend目录
 * ============================================ */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const sfz_initDB = require('./sql/sfz_init');

const app = express();
app.use(cors());
app.use(express.json());

// 静态托管前端(目录: frontend/)
app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 根路径重定向到商城首页
app.get('/', (req, res) => res.redirect('/318%E5%AD%99%E8%8A%B3%E5%8D%93%E5%95%86%E5%9F%8E%E9%A6%96%E9%A1%B5.html'));

// 业务路由(/api前缀)
app.use('/api/auth', require('./routes/sfz_auth'));
app.use('/api/banners', require('./routes/sfz_banner'));
app.use('/api/products', require('./routes/sfz_product'));
app.use('/api/messages', require('./routes/sfz_message'));
app.use('/api/cart', require('./routes/sfz_cart'));
app.use('/api/orders', require('./routes/sfz_order'));
app.use('/api/users', require('./routes/sfz_user'));

// 404兜底
app.use((req, res) => res.status(404).json({ code: 404, msg: '接口不存在', data: null }));

// 初始化数据库后启动
sfz_initDB().then(() => {
  const port = process.env.PORT || 8318;
  app.listen(port, () => console.log('[sfz_server] 已启动: http://localhost:' + port));
}).catch(err => {
  console.error('[sfz_server] 数据库初始化失败:', err.message);
  process.exit(1);
});
