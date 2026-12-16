/* ============================================
 * 小芒App仿制项目 - AI智能客服配置
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * 使用方法: 在 apiKey 中填入你的七牛云API Key
 * (七牛控制台 https://portal.qiniu.com -> AI大模型推理 -> API Key 管理)
 * ============================================ */
var SFZ_AI_CONFIG = {
  // 七牛AI推理 OpenAI兼容接口
  url: 'https://api.qnaigc.com/v1/chat/completions',
  // 免费模型(实名认证用户每日免费额度), 也可换成 qwen/qwen4-max 等
  model: 'qiniu/conatus-free',
  // 在此填入你的七牛云 API Key
  apiKey: 'sk-6511724b28c073d44208f24730e9a2a2332b0b6d6e431e952edc06a423da46d4'
};
