/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 *
 * 在线客服控制器：基于硅基流动 API + 数据库 FAQ 知识库
 * API key 等凭据全部从 .env 读取，不出现在代码中
 */
require('dotenv').config();
const sfz_pool = require('../models/sfz_db');

// 读取 FAQ 知识库文本（供 AI 参考回答）
async function sfz_get_faq_text() {
  try {
    const [sfz_rows] = await sfz_pool.query('SELECT sfz_question, sfz_answer FROM sfz_faq ORDER BY sfz_id ASC');
    return sfz_rows
      .map((sfz_r, sfz_i) => `${sfz_i + 1}. 问：${sfz_r.sfz_question}\n   答：${sfz_r.sfz_answer}`)
      .join('\n');
  } catch (sfz_err) {
    console.error('[sfz_service_faq_error]', sfz_err.code || sfz_err.message);
    return '';
  }
}

/**
 * GET /api/service/faq
 * 返回客服常见问题列表（页面快捷提问按钮用）
 */
exports.sfz_faq_list = async (req, res) => {
  try {
    const [sfz_rows] = await sfz_pool.query(
      'SELECT sfz_id, sfz_question, sfz_answer FROM sfz_faq ORDER BY sfz_id ASC'
    );
    res.json({
      code: 0,
      msg: '查询成功',
      data: { total: sfz_rows.length, list: sfz_rows }
    });
  } catch (sfz_err) {
    console.error('[sfz_service_faq_list_error]', sfz_err.code || sfz_err.message);
    res.json({ code: 1, msg: '查询常见问题失败：' + (sfz_err.code || sfz_err.message), data: null });
  }
};

/**
 * POST /api/service/chat
 * 请求参数：{ "message": "书多久到？", "history": [{ "role": "user"|"assistant", "content": "..." }] }
 * AI 以书店客服人设，结合数据库 FAQ 知识库回答
 */
exports.sfz_chat = async (req, res) => {
  const sfz_message = req.body && typeof req.body.message === 'string' ? req.body.message.trim() : '';
  const sfz_history = Array.isArray(req.body && req.body.history) ? req.body.history : [];

  if (!sfz_message) {
    return res.json({ code: 1, msg: '请输入咨询内容', data: null });
  }
  if (sfz_message.length > 2000) {
    return res.json({ code: 1, msg: '消息过长，请控制在 2000 字以内', data: null });
  }

  // 组装系统提示：客服人设 + FAQ 知识库
  const sfz_faq_text = await sfz_get_faq_text();
  const sfz_system_prompt =
    '你是"小书"，在线书店"芳卓书屋"的智能在线客服，服务态度热情耐心，用中文简体回答，回答简洁准确。\n' +
    '下面是本店常见问题的标准答案知识库，回答与书店相关的问题时优先参考知识库内容，不要编造知识库以外的承诺：\n' +
    (sfz_faq_text || '（知识库暂时不可用，请礼貌建议用户稍后再试或联系人工客服）') +
    '\n如果用户的问题超出知识库范围，请礼貌说明并建议联系人工客服（工作日 9:00-18:00）。';

  const sfz_messages = [
    { role: 'system', content: sfz_system_prompt },
    ...sfz_history
      .filter(sfz_m => sfz_m && (sfz_m.role === 'user' || sfz_m.role === 'assistant') && typeof sfz_m.content === 'string')
      .slice(-10)
      .map(sfz_m => ({ role: sfz_m.role, content: sfz_m.content.slice(0, 2000) })),
    { role: 'user', content: sfz_message }
  ];

  try {
    const sfz_response = await fetch(process.env.SFZ_SILICONFLOW_URL, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + process.env.SFZ_SILICONFLOW_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: process.env.SFZ_SILICONFLOW_MODEL,
        messages: sfz_messages,
        max_tokens: 1024,
        temperature: 0.5
      })
    });

    const sfz_data = await sfz_response.json();

    if (!sfz_response.ok) {
      console.error('[sfz_service_chat_upstream_error]', sfz_response.status, sfz_data.message || sfz_data.code);
      return res.json({
        code: 1,
        msg: '客服服务暂时不可用（HTTP ' + sfz_response.status + '），请稍后再试',
        data: null
      });
    }

    const sfz_reply =
      sfz_data.choices && sfz_data.choices[0] && sfz_data.choices[0].message
        ? sfz_data.choices[0].message.content
        : '';

    if (!sfz_reply) {
      return res.json({ code: 1, msg: '客服未返回内容，请重试', data: null });
    }

    res.json({
      code: 0,
      msg: '回复成功',
      data: { reply: sfz_reply, model: sfz_data.model, usage: sfz_data.usage }
    });
  } catch (sfz_err) {
    console.error('[sfz_service_chat_error]', sfz_err.message);
    res.json({ code: 1, msg: '客服服务连接失败：' + sfz_err.message, data: null });
  }
};
