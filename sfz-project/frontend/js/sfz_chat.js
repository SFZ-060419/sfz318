/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 *
 * 中华美食街在线客服脚本（任务二 + 任务三）
 * 1. GET  /api/ai/providers  加载平台下拉框（硅基流动 / 七牛）
 * 2. POST /api/ai/chat       发送消息（携带 provider，切换平台后照常对话）
 * 服务器返回的数据和错误信息输出到浏览器控制台
 */
(function () {
  'use strict';

  var sfz_box_el = document.getElementById('sfz_chat_box');
  var sfz_input_el = document.getElementById('sfz_chat_input');
  var sfz_send_el = document.getElementById('sfz_chat_send');
  var sfz_clear_el = document.getElementById('sfz_chat_clear');
  var sfz_select_el = document.getElementById('sfz_platform_select');
  var sfz_status_el = document.getElementById('sfz_platform_status');

  // 多轮上下文：[{ role, content }]
  var sfz_history = [];
  var sfz_sending = false;
  var sfz_provider = null; // 当前平台，null 表示用后端默认

  function sfz_scroll_bottom() {
    sfz_box_el.scrollTop = sfz_box_el.scrollHeight;
  }

  // 追加一条消息 DOM
  function sfz_add_msg(sfz_role, sfz_text) {
    var sfz_div = document.createElement('div');
    sfz_div.className = 'sfz_msg ' + (sfz_role === 'user' ? 'sfz_msg_user' : 'sfz_msg_ai');
    var sfz_avatar = document.createElement('div');
    sfz_avatar.className = 'sfz_msg_avatar';
    sfz_avatar.textContent = sfz_role === 'user' ? '我' : '灶';
    var sfz_bubble = document.createElement('div');
    sfz_bubble.className = 'sfz_msg_bubble';
    sfz_bubble.textContent = sfz_text;
    sfz_div.appendChild(sfz_avatar);
    sfz_div.appendChild(sfz_bubble);
    sfz_box_el.appendChild(sfz_div);
    sfz_scroll_bottom();
    return sfz_bubble;
  }

  // "AI 正在输入"占位气泡
  function sfz_add_typing() {
    var sfz_bubble = sfz_add_msg('assistant', '');
    sfz_bubble.innerHTML = '<span class="sfz_msg_cursor"></span>';
    return sfz_bubble;
  }

  function sfz_set_disabled(sfz_flag) {
    sfz_sending = sfz_flag;
    sfz_send_el.disabled = sfz_flag;
    sfz_select_el.disabled = sfz_flag;
  }

  function sfz_send() {
    if (sfz_sending) return;
    var sfz_text = sfz_input_el.value.trim();
    if (!sfz_text) return;

    sfz_add_msg('user', sfz_text);
    sfz_input_el.value = '';
    sfz_input_el.style.height = 'auto';
    sfz_set_disabled(true);

    var sfz_bubble = sfz_add_typing();
    var sfz_body = { message: sfz_text, history: sfz_history };
    if (sfz_provider) sfz_body.provider = sfz_provider;
    console.log('[sfz_chat] 发送请求: POST /api/ai/chat', sfz_body);

    fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sfz_body)
    })
      .then(function (sfz_response) {
        return sfz_response.json();
      })
      .then(function (sfz_data) {
        console.log('[sfz_chat] 接口返回数据:', sfz_data);
        if (sfz_data.code === 0 && sfz_data.data && sfz_data.data.reply) {
          sfz_bubble.textContent = sfz_data.data.reply;
          sfz_history.push({ role: 'user', content: sfz_text });
          sfz_history.push({ role: 'assistant', content: sfz_data.data.reply });
          // 最多保留最近 10 条上下文
          if (sfz_history.length > 10) sfz_history = sfz_history.slice(-10);
        } else {
          sfz_bubble.textContent = '✘ ' + (sfz_data.msg || '回复失败');
          sfz_bubble.classList.add('sfz_msg_error');
        }
      })
      .catch(function (sfz_err) {
        console.error('[sfz_chat] 请求失败:', sfz_err);
        sfz_bubble.textContent = '✘ 请求异常：' + sfz_err.message;
        sfz_bubble.classList.add('sfz_msg_error');
      })
      .finally(function () {
        sfz_set_disabled(false);
        sfz_input_el.focus();
        sfz_scroll_bottom();
      });
  }

  // 发送按钮与回车
  sfz_send_el.addEventListener('click', sfz_send);
  sfz_input_el.addEventListener('keydown', function (sfz_e) {
    if (sfz_e.key === 'Enter' && !sfz_e.shiftKey) {
      sfz_e.preventDefault();
      sfz_send();
    }
  });

  // 输入框自动增高
  sfz_input_el.addEventListener('input', function () {
    sfz_input_el.style.height = 'auto';
    sfz_input_el.style.height = Math.min(sfz_input_el.scrollHeight, 120) + 'px';
  });

  // 清空对话
  sfz_clear_el.addEventListener('click', function () {
    sfz_history = [];
    console.log('[sfz_chat] 对话已清空');
    var sfz_msgs = sfz_box_el.querySelectorAll('.sfz_msg');
    for (var i = 1; i < sfz_msgs.length; i++) {
      sfz_msgs[i].remove();
    }
    sfz_input_el.focus();
  });

  // 加载平台列表（任务三）
  fetch('/api/ai/providers')
    .then(function (sfz_response) {
      return sfz_response.json();
    })
    .then(function (sfz_data) {
      console.log('[sfz_chat] 平台列表数据:', sfz_data);
      if (sfz_data.code === 0 && sfz_data.data && sfz_data.data.list) {
        sfz_provider = sfz_data.data.default;
        sfz_data.data.list.forEach(function (sfz_p) {
          var sfz_opt = document.createElement('option');
          sfz_opt.value = sfz_p.id;
          sfz_opt.textContent = sfz_p.name;
          if (sfz_p.id === sfz_provider) sfz_opt.selected = true;
          sfz_select_el.appendChild(sfz_opt);
        });
        sfz_status_el.textContent = '（当前：' + sfz_data.data.default + '）';
      } else {
        sfz_status_el.textContent = '✘ 平台列表加载失败';
      }
    })
    .catch(function (sfz_err) {
      console.error('[sfz_chat] 平台列表加载失败:', sfz_err);
      sfz_status_el.textContent = '✘ 平台列表加载异常';
    });

  // 切换平台：保留对话历史，切换后照常对话
  sfz_select_el.addEventListener('change', function () {
    sfz_provider = sfz_select_el.value;
    sfz_status_el.textContent = '（当前：' + sfz_provider + '）';
    console.log('[sfz_chat] 已切换 AI 平台:', sfz_provider, '，对话历史保留', sfz_history.length, '条');
  });
})();
