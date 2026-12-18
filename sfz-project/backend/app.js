/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-20 | 大模型：GLM-5.3-Flash
 *
 * 后端入口：Express 应用
 * - 端口固定 8318
 * - cors 开放全部跨域（仅课程作业使用）
 * - express.static 托管 frontend/ 静态资源
 * - 所有接口以 /api/ 为前缀
 */
require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');

const sfz_app = express();

// 中间件
sfz_app.use(cors()); // 开放全部跨域，仅用于课程作业
sfz_app.use(express.json());
sfz_app.use(express.urlencoded({ extended: true }));

// 托管前端静态资源目录
sfz_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// API 路由（MVC：routes -> controllers）
sfz_app.use('/api', require('./routes/sfz_index'));

// 404 处理
sfz_app.use((req, res) => {
  res.status(404).json({ code: 404, msg: '接口或资源不存在', data: null });
});

// 统一错误处理
sfz_app.use((err, req, res, next) => {
  console.error('[sfz_server_error]', err);
  res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

const sfz_port = 8318;
sfz_app.listen(sfz_port, () => {
  console.log(`[sfz_server] 已启动: http://localhost:${sfz_port}`);
});
