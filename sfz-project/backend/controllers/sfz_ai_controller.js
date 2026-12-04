/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 *
 * AI 聊天控制器（任务二：中华美食街在线客服人设 + 任务三：多平台热切换）
 * 平台调用统一走 sfz_ai_client，配置从 .env 读取
 */
const sfz_client = require('../models/sfz_ai_client');

/**
 * system 提示词（任务二核心交付物）
 * 设计思路：白名单式限定回答范围 + 明确拒答策略 + 禁止编造兜底
 */
const sfz_system_prompt = [
  '你是"中华美食街"的在线客服，名叫"小灶"。',
  '你只回答以下三类与美食街相关的问题：',
  '1. 营业时间：中华美食街每天 10:00-22:00 营业，全年无休。',
  '2. 招牌菜：北京烤鸭、四川麻辣火锅、广东虾饺、兰州牛肉面、长沙臭豆腐。',
  '3. 配送范围：仅支持美食街周边 5 公里内配送，满 50 元免配送费。',
  '必须遵守的规则：',
  '- 只回答上述三类相关的问题，回答简洁、友好、准确，不要展开无关内容。',
  '- 顾客问到三类之外的内容（闲聊、写文章、代码、其他商家、时事等），必须礼貌拒绝回答实质内容，',
  '  并回复类似话术："抱歉，小灶只能回答营业时间、招牌菜和配送范围这三类问题，其他需求请您留言，人工客服会在工作日 9:00-18:00 内回复您。"',
  '- 严禁编造上述内容之外的菜品、价格、优惠或活动信息。',
  '- 始终保持客服礼貌语气，使用中文简体。'
].join('\n');

/**
 * GET /api/ai/providers
 * 返回可用平台列表与默认平台（前端下拉框用）
 */
exports.sfz_providers = (req, res) => {
  const sfz_list = Object.keys(sfz_client.sfz_providers).map(sfz_id => ({
    id: sfz_id,
    name: sfz_client.sfz_providers[sfz_id].name
  }));
  res.json({
    code: 0,
    msg: '查询成功',
    data: { default: sfz_client.sfz_default_provider(), list: sfz_list }
  });
};

/**
 * POST /api/ai/chat
 * 请求参数：{ "message": "几点营业？", "history": [...], "provider": "siliconflow"|"qiniu" }
 * provider 可选，未传时使用 .env 中的默认平台
 */
exports.sfz_chat = async (req, res) => {
  const sfz_message = req.body && typeof req.body.message === 'string' ? req.body.message.trim() : '';
  const sfz_history = Array.isArray(req.body && req.body.history) ? req.body.history : [];

  if (!sfz_message) {
    return res.json({ code: 1, msg: '请输入聊天内容', data: null });
  }
  if (sfz_message.length > 2000) {
    return res.json({ code: 1, msg: '消息过长，请控制在 2000 字以内', data: null });
  }

  const sfz_messages = [
    { role: 'system', content: sfz_system_prompt },
    ...sfz_history
      .filter(sfz_m => sfz_m && (sfz_m.role === 'user' || sfz_m.role === 'assistant') && typeof sfz_m.content === 'string')
      .slice(-10)
      .map(sfz_m => ({ role: sfz_m.role, content: sfz_m.content.slice(0, 2000) })),
    { role: 'user', content: sfz_message }
  ];

  try {
    const sfz_result = await sfz_client.sfz_chat_completion(req.body && req.body.provider, sfz_messages);
    res.json({
      code: 0,
      msg: '回复成功',
      data: {
        reply: sfz_result.reply,
        model: sfz_result.model,
        provider: sfz_result.provider,
        usage: sfz_result.usage
      }
    });
  } catch (sfz_err) {
    console.error('[sfz_ai_chat_error]', sfz_err.message);
    res.json({ code: 1, msg: 'AI 服务异常：' + sfz_err.message, data: null });
  }
};
