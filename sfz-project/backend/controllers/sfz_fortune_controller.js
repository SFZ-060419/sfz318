/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 *
 * 每日开运测算控制器（仿"测测"App）
 * 根据用户的生日/星座与提问，让大模型返回结构化 JSON：
 * 今日幸运色（含色值）、配饰材质建议、运势指数、幸运数字等
 */
const sfz_client = require('../models/sfz_ai_client');

// system 提示词：测测风格人设 + 严格 JSON 输出约束
const sfz_system_prompt = [
  '你是「测测」风格的今日开运顾问，名叫「星语」。',
  '用户会提供生日或星座（也可能不提供），并询问今天适合什么颜色的衣服、什么材质的配饰等穿搭开运问题。',
  '你要结合当天日期、用户生日/星座（若有）与提问意图，用神秘、温暖、亲切的中文口吻给出建议。',
  '必须只输出一个 JSON 对象，禁止输出 markdown 代码块或 JSON 之外的任何文字，结构如下：',
  '{',
  '  "greeting": "一句 15-30 字的神秘亲切问候，若有星座可提及星座特质",',
  '  "colors": [ {"name": "颜色名", "hex": "六位色值不带#", "reason": "今天适合的原因（20 字内）"} ],  // 恰好 3 个',
  '  "avoid_color": {"name": "颜色名", "hex": "六位色值不带#", "reason": "今天不适合的原因（20 字内）"},',
  '  "materials": [ {"name": "材质名，如 黄金/珍珠/木质/丝绸/白金/皮革", "desc": "适合今天的理由（20 字内）"} ],  // 恰好 3 个',
  '  "avoid_material": "不适合的材质名及简短原因",',
  '  "scores": {"综合运势": 0-100 整数, "爱情": 0-100 整数, "事业": 0-100 整数, "健康": 0-100 整数},',
  '  "lucky_number": 0-9 的整数,',
  '  "advice": "今日一句话开运建议（30 字内）"',
  '}',
  '内容侧重规则：用户问颜色时 colors.reason 写得更具体；问配饰材质时 materials.desc 写得更具体；',
  '其他问题一律围绕今日穿搭、配饰与开运展开，不要回答运势测算以外的问题。',
  '颜色 hex 必须真实接近该颜色名的实际色值，方便前端展示色卡。'
].join('\n');

/**
 * POST /api/fortune/ask
 * 请求参数：{ "question": "今天适合什么颜色的衣服？", "birthday": "2003-05-12", "zodiac": "金牛座" }
 * birthday / zodiac 均可选
 */
exports.sfz_ask = async (req, res) => {
  const sfz_question = req.body && typeof req.body.question === 'string' ? req.body.question.trim() : '';
  const sfz_birthday = req.body && typeof req.body.birthday === 'string' ? req.body.birthday.trim() : '';
  const sfz_zodiac = req.body && typeof req.body.zodiac === 'string' ? req.body.zodiac.trim() : '';

  if (!sfz_question) {
    return res.json({ code: 1, msg: '请输入你的问题', data: null });
  }
  if (sfz_question.length > 200) {
    return res.json({ code: 1, msg: '问题过长，请控制在 200 字以内', data: null });
  }

  // 组装用户消息：附带当天日期与用户信息，保证"今日"建议有时效性
  const sfz_user_lines = [
    '今天的日期是：' + new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' }),
    sfz_birthday ? '我的生日：' + sfz_birthday : '',
    sfz_zodiac ? '我的星座：' + sfz_zodiac : '',
    '我的问题是：' + sfz_question
  ].filter(Boolean);

  const sfz_messages = [
    { role: 'system', content: sfz_system_prompt },
    { role: 'user', content: sfz_user_lines.join('\n') }
  ];

  try {
    const sfz_result = await sfz_client.sfz_chat_completion(null, sfz_messages);

    // 宽松解析：剥掉可能的代码块包裹后提取第一个 JSON 对象
    let sfz_text = (sfz_result.reply || '').replace(/```json|```/g, '').trim();
    const sfz_m = sfz_text.match(/\{[\s\S]*\}/);
    let sfz_fortune = null;
    try { sfz_fortune = JSON.parse(sfz_m ? sfz_m[0] : sfz_text); } catch (sfz_e) { sfz_fortune = null; }

    if (!sfz_fortune) {
      // JSON 解析失败：把原始回答作为解读文本返回，前端仍可展示
      console.error('[sfz_fortune] JSON 解析失败，使用原始文本');
      return res.json({
        code: 0,
        msg: '测算完成（原始回答）',
        data: { raw_reply: sfz_result.reply, model: sfz_result.model, provider: sfz_result.provider }
      });
    }

    res.json({
      code: 0,
      msg: '测算完成',
      data: { fortune: sfz_fortune, model: sfz_result.model, provider: sfz_result.provider, usage: sfz_result.usage }
    });
  } catch (sfz_err) {
    console.error('[sfz_fortune_error]', sfz_err.message);
    res.json({ code: 1, msg: '测算服务异常：' + sfz_err.message, data: null });
  }
};
