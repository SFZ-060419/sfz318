/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-20 | 大模型：GLM-5.3-Flash
 *
 * API 路由总入口（/api/ 前缀）
 */
const express = require('express');
const sfz_router = express.Router();

const sfz_health_controller = require('../controllers/sfz_health_controller');
const sfz_database_controller = require('../controllers/sfz_database_controller');
const sfz_news_controller = require('../controllers/sfz_news_controller');
const sfz_book_controller = require('../controllers/sfz_book_controller');
const sfz_ai_controller = require('../controllers/sfz_ai_controller');
const sfz_service_controller = require('../controllers/sfz_service_controller');
const sfz_kb_controller = require('../controllers/sfz_kb_controller');
const sfz_vision_controller = require('../controllers/sfz_vision_controller');
const sfz_asr_controller = require('../controllers/sfz_asr_controller');
const sfz_fortune_controller = require('../controllers/sfz_fortune_controller');

// 健康检查：GET /api/health
sfz_router.get('/health', sfz_health_controller.sfz_health);

// 数据库连接测试：POST /api/database/connect
sfz_router.post('/database/connect', sfz_database_controller.sfz_connect);

// 科技新闻列表：GET /api/news
sfz_router.get('/news', sfz_news_controller.sfz_list);

// 图书图文列表：GET /api/books
sfz_router.get('/books', sfz_book_controller.sfz_list);

// AI 聊天可用平台列表：GET /api/ai/providers
sfz_router.get('/ai/providers', sfz_ai_controller.sfz_providers);

// AI 聊天：POST /api/ai/chat
sfz_router.post('/ai/chat', sfz_ai_controller.sfz_chat);

// 在线客服常见问题：GET /api/service/faq
sfz_router.get('/service/faq', sfz_service_controller.sfz_faq_list);

// 在线客服对话：POST /api/service/chat
sfz_router.post('/service/chat', sfz_service_controller.sfz_chat);

// 知识库文件上传：POST /api/kb/upload（multipart）
sfz_router.post('/kb/upload', sfz_kb_controller.sfz_upload);

// 知识库文件列表：GET /api/kb/files
sfz_router.get('/kb/files', sfz_kb_controller.sfz_files);

// 删除知识库文件：DELETE /api/kb/files/:id
sfz_router.delete('/kb/files/:id', sfz_kb_controller.sfz_delete);

// 知识库问答（RAG）：POST /api/kb/ask
sfz_router.post('/kb/ask', sfz_kb_controller.sfz_ask);

// 图像识别：POST /api/vision/describe
sfz_router.post('/vision/describe', sfz_vision_controller.sfz_describe);

// 语音识别：POST /api/asr/transcribe
sfz_router.post('/asr/transcribe', sfz_asr_controller.sfz_transcribe);

// 每日开运测算（仿测测App）：POST /api/fortune/ask
sfz_router.post('/fortune/ask', sfz_fortune_controller.sfz_ask);

module.exports = sfz_router;
