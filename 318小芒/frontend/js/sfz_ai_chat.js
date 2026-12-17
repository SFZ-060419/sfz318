/* ============================================
 * 小芒App仿制项目 - AI智能客服组件(LLM调用)
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * 调用目的: 商品咨询/推荐 | 实现方式: 原生fetch直连七牛AI推理接口(OpenAI兼容, 无第三方库)
 * ============================================ */

(function () {
  var sfz_history = [];   // 对话历史 [{role, content}], 请求时取最近10条
  var sfz_msgsBox = null;
  var sfz_input = null;

  /* ---------- 系统提示词: 异步拉取真实商品数据注入, 回答有依据 ---------- */
  function sfz_buildSystemPrompt(attempt) {
    var head = '你是小芒App官方智能客服"小芒酱"。小芒是明星周边/潮流商品商城, 语气亲切活泼。';
    var tail = '请用简短友好的中文回答顾客咨询(100字以内), 涉及商品推荐时优先从上述商品中推荐, ' +
      '严禁编造不存在的商品和价格, 看不到商品清单时直接说明并让用户稍后再问。';
    if (typeof sfz_API === 'undefined') return Promise.resolve(head + tail);
    return sfz_API.getProducts().then(function (res) {
      var products = (res && res.code === 0 && res.data) ? res.data : [];
      if (!products.length && attempt !== 2) {
        console.error('[sfz_ai] 商品清单为空(code=' + (res && res.code) + '), 1秒后重试拉取');
        return new Promise(function (r) { setTimeout(r, 1000); })
          .then(function () { return sfz_buildSystemPrompt(2); });
      }
      var list = products.map(function (p) {
        return p.id + '.' + p.name + '(¥' + p.price + ',' + p.tag + ')';
      }).join('; ');
      console.log('[sfz_ai] 已注入商品数据:', products.length, '条 =>', list.slice(0, 120));
      return head + '当前在售商品: ' + list + '。' + tail;
    }).catch(function () {
      return head + tail;
    });
  }

  /* ---------- 追加一条气泡消息, 返回该元素 ---------- */
  function sfz_appendMsg(role, text) {
    var div = document.createElement('div');
    div.className = 'sfz_ai_msg ' + (role === 'user' ? 'sfz_ai_msg_user' : 'sfz_ai_msg_ai');
    div.textContent = text;
    sfz_msgsBox.appendChild(div);
    sfz_msgsBox.scrollTop = sfz_msgsBox.scrollHeight;
    return div;
  }

  /* ---------- LLM调用(免费模型偶发429限流, 自动重试两次: 3s/6s退避) ---------- */
  function sfz_callLLM(messages, retry) {
    return fetch(SFZ_AI_CONFIG.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + SFZ_AI_CONFIG.apiKey
      },
      body: JSON.stringify({
        model: SFZ_AI_CONFIG.model,
        messages: messages,
        temperature: 0.7
      })
    })
      .then(function (res) { return res.json(); })
      .then(function (data) {
        if (data && data.error && data.error.code && String(data.error.code).indexOf('limit') !== -1 && retry > 0) {
          console.error('[sfz_ai] 免费模型限流(429), ' + (3 / retry + 1.5) + '秒后自动重试(剩' + retry + '次):', data.error.message);
          return new Promise(function (r) { setTimeout(r, retry === 2 ? 3000 : 6000); })
            .then(function () { return sfz_callLLM(messages, retry - 1); });
        }
        return data;
      });
  }

  /* ---------- 发送消息到LLM ---------- */
  function sfz_send() {
    var text = sfz_input.value.trim();
    if (!text) return;
    if (!SFZ_AI_CONFIG.apiKey || SFZ_AI_CONFIG.apiKey.indexOf('填入') !== -1) {
      sfz_appendMsg('ai', '⚠️ 尚未配置API Key, 请编辑 js/sfz_ai_config.js 填入你的七牛云 API Key');
      return;
    }
    sfz_appendMsg('user', text);
    sfz_input.value = '';
    sfz_history.push({ role: 'user', content: text });
    var loadingEl = sfz_appendMsg('ai', '正在思考…');
    sfz_input.disabled = true;

    // 先异步构建系统提示词(注入商品数据), 再调用LLM
    sfz_buildSystemPrompt().then(function (sysPrompt) {
      return sfz_callLLM([{ role: 'system', content: sysPrompt }].concat(sfz_history.slice(-10)), 2);
    })
      .then(function (data) {
        loadingEl.remove();
        sfz_input.disabled = false;
        var reply = data && data.choices && data.choices[0] && data.choices[0].message
          ? data.choices[0].message.content : '';
        if (!reply) {
          reply = '抱歉, 服务开小差了, 请稍后再试';
          console.error('[sfz_ai] 接口返回异常:', data);
        } else {
          console.log('[sfz_ai] LLM返回:', reply);
        }
        sfz_appendMsg('ai', reply);
        sfz_history.push({ role: 'assistant', content: reply });
      })
      .catch(function (err) {
        loadingEl.remove();
        sfz_input.disabled = false;
        console.error('[sfz_ai] 调用失败:', err);
        sfz_appendMsg('ai', '网络异常, 请检查网络后重试');
      });
  }

  /* ---------- 创建悬浮球 + 聊天面板 ---------- */
  function sfz_createWidget() {
    // 样式
    var style = document.createElement('style');
    style.textContent =
      '.sfz_ai_ball{position:fixed;right:14px;bottom:80px;width:50px;height:50px;border-radius:50%;' +
      'background:linear-gradient(135deg,#ffd60a,#ffb300);box-shadow:0 4px 14px rgba(0,0,0,.2);' +
      'display:flex;align-items:center;justify-content:center;font-size:24px;cursor:pointer;z-index:90;user-select:none}' +
      '.sfz_ai_panel{display:none;position:fixed;right:12px;bottom:140px;width:calc(100% - 48px);max-width:330px;' +
      'height:56vh;max-height:420px;background:#fff;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.25);' +
      'z-index:95;flex-direction:column;overflow:hidden}' +
      '.sfz_ai_panel.open{display:flex}' +
      '.sfz_ai_head{background:#1a1a2e;color:#ffd60a;padding:10px 14px;font-size:14px;font-weight:700;' +
      'display:flex;justify-content:space-between;align-items:center}' +
      '.sfz_ai_msgs{flex:1;overflow-y:auto;padding:10px;background:#f7f8fa;display:flex;flex-direction:column;gap:8px}' +
      '.sfz_ai_msg{max-width:82%;padding:8px 12px;border-radius:12px;font-size:13px;line-height:1.6;' +
      'white-space:pre-wrap;word-break:break-word}' +
      '.sfz_ai_msg_user{align-self:flex-end;background:#ffd60a;color:#111;border-bottom-right-radius:4px}' +
      '.sfz_ai_msg_ai{align-self:flex-start;background:#fff;border:1px solid #eee;border-bottom-left-radius:4px}' +
      '.sfz_ai_foot{display:flex;gap:8px;padding:10px;border-top:1px solid #eee;background:#fff}' +
      '.sfz_ai_input{flex:1;border:1px solid #e5e5e5;border-radius:16px;padding:8px 12px;font-size:13px;outline:none;font-family:inherit}' +
      '.sfz_ai_send{background:#ffd60a;border:none;border-radius:16px;padding:8px 16px;font-size:13px;font-weight:700;cursor:pointer;font-family:inherit}';
    document.head.appendChild(style);

    // 悬浮球
    var ball = document.createElement('div');
    ball.className = 'sfz_ai_ball';
    ball.title = 'AI智能客服';
    ball.textContent = '🤖';

    // 聊天面板
    var panel = document.createElement('div');
    panel.className = 'sfz_ai_panel';
    panel.innerHTML =
      '<div class="sfz_ai_head"><span>🤖 AI智能客服 · 小芒酱</span>' +
      '<span id="sfzAiClose" style="cursor:pointer">✕</span></div>' +
      '<div class="sfz_ai_msgs" id="sfzAiMsgs">' +
      '<div class="sfz_ai_msg sfz_ai_msg_ai">你好, 我是小芒酱🧡 明星周边、潮流好物都可以问我~ ' +
      '比如"有什么20元以内的周边推荐?"</div></div>' +
      '<div class="sfz_ai_foot">' +
      '<input class="sfz_ai_input" id="sfzAiInput" placeholder="输入你的问题…" maxlength="200">' +
      '<button class="sfz_ai_send" id="sfzAiSend">发送</button></div>';
    document.body.appendChild(ball);
    document.body.appendChild(panel);

    sfz_msgsBox = panel.querySelector('#sfzAiMsgs');
    sfz_input = panel.querySelector('#sfzAiInput');

    ball.addEventListener('click', function () {
      panel.classList.toggle('open');
      if (panel.classList.contains('open')) sfz_input.focus();
    });
    panel.querySelector('#sfzAiClose').addEventListener('click', function () {
      panel.classList.remove('open');
    });
    panel.querySelector('#sfzAiSend').addEventListener('click', sfz_send);
    sfz_input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') sfz_send();
    });
    console.log('[sfz_ai] AI智能客服组件已加载, 模型:', SFZ_AI_CONFIG.model);
  }

  sfz_createWidget();
})();
