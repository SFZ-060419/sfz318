/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 *
 * AI 平台公共客户端：统一封装多平台（硅基流动 / 七牛）chat completions 调用
 * 平台配置全部从 .env 读取，切换平台只需改配置，不改代码
 */
require('dotenv').config();

// 平台注册表：新增平台只需在此登记并在 .env 中补配置
const sfz_providers = {
  siliconflow: {
    name: '硅基流动',
    url: process.env.SFZ_SILICONFLOW_URL,
    key: process.env.SFZ_SILICONFLOW_API_KEY,
    model: process.env.SFZ_SILICONFLOW_MODEL
  },
  qiniu: {
    name: '七牛',
    url: process.env.SFZ_QINIU_URL,
    key: process.env.SFZ_QINIU_API_KEY,
    model: process.env.SFZ_QINIU_MODEL
  }
};

// 默认平台（.env 中 SFZ_AI_PROVIDER 指定）
function sfz_default_provider() {
  return sfz_providers[process.env.SFZ_AI_PROVIDER] ? process.env.SFZ_AI_PROVIDER : 'siliconflow';
}

// 解析请求中的平台参数（未传或非法时回退默认平台）
function sfz_resolve_provider(sfz_provider) {
  return sfz_provider && sfz_providers[sfz_provider] ? sfz_provider : sfz_default_provider();
}

/**
 * 调用指定平台的对话接口
 * @param {string} sfz_provider 平台 id（siliconflow | qiniu）
 * @param {Array} sfz_messages 消息数组 [{role, content}]
 * @returns {{reply: string, model: string, usage: object, provider: string}}
 */
async function sfz_chat_completion(sfz_provider, sfz_messages, sfz_model_override) {
  const sfz_id = sfz_resolve_provider(sfz_provider);
  const sfz_conf = sfz_providers[sfz_id];

  if (!sfz_conf.url || !sfz_conf.key) {
    throw new Error('平台 ' + sfz_conf.name + ' 的配置不完整，请检查 .env');
  }
  // 模型可被调用方覆盖（如图像识别使用视觉模型），控制台打印实际使用的模型
  const sfz_model = sfz_model_override || sfz_conf.model;
  if (sfz_model_override) {
    console.log('[sfz_ai_client] 使用覆盖模型:', sfz_model);
  }

  const sfz_request_body = {
    model: sfz_model,
    messages: sfz_messages,
    max_tokens: 1024,
    temperature: 0.5
  };
  // 控制台输出：发送给大模型的数据
  console.log('[sfz_ai_client] 平台=' + sfz_conf.name + ' 模型=' + sfz_model);
  console.log('[sfz_ai_client] 发送给大模型的数据:', JSON.stringify(sfz_request_body));

  let sfz_response, sfz_data;
  try {
    sfz_response = await fetch(sfz_conf.url, {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + sfz_conf.key,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(sfz_request_body)
    });
    sfz_data = await sfz_response.json();
  } catch (sfz_err) {
    console.error('[sfz_ai_client] 平台连接失败:', sfz_err.message);
    throw new Error('平台 ' + sfz_conf.name + ' 连接失败：' + sfz_err.message);
  }

  // 控制台输出：接收自大模型的数据
  console.log('[sfz_ai_client] 接收自大模型的数据(HTTP ' + sfz_response.status + '):', JSON.stringify(sfz_data).slice(0, 2000));

  if (!sfz_response.ok) {
    const sfz_msg = (sfz_data && (sfz_data.error && sfz_data.error.message || sfz_data.message)) || '';
    throw new Error('平台 ' + sfz_conf.name + ' 返回错误（HTTP ' + sfz_response.status + '）' + (sfz_msg ? '：' + sfz_msg : ''));
  }

  const sfz_reply =
    sfz_data.choices && sfz_data.choices[0] && sfz_data.choices[0].message
      ? sfz_data.choices[0].message.content
      : '';
  if (!sfz_reply) {
    throw new Error('平台 ' + sfz_conf.name + ' 未返回内容');
  }

  return { reply: sfz_reply, model: sfz_data.model, usage: sfz_data.usage, provider: sfz_id };
}

module.exports = {
  sfz_providers,
  sfz_default_provider,
  sfz_resolve_provider,
  sfz_chat_completion
};
