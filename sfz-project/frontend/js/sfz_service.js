/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 *
 * 在线客服页脚本：
 * 1. GET  /api/service/faq  加载常见问题快捷按钮
 * 2. POST /api/service/chat 发送咨询并渲染客服回复
 * 服务器返回的数据和错误信息输出到浏览器控制台
 */
(function () {
  'use strict';

  var sfz_box_el = document.getElementById('sfz_service_box');
  var sfz_input_el = document.getElementById('sfz_service_input');
  var sfz_send_el = document.getElementById('sfz_service_send');
  var sfz_faq_list_el = document.getElementById('sfz_service_faq_list');
  var sfz_faq_status_el = document.getElementById('sfz_service_faq_status');

  // 多轮上下文：[{ role, content }]
  var sfz_history = [];
  var sfz_sending = false;

  function sfz_scroll_bottom() {
    sfz_box_el.scrollTop = sfz_box_el.scrollHeight;
  }

  // 追加一条消息 DOM
  function sfz_add_msg(sfz_role, sfz_text) {
    var sfz_div = document.createElement('div');
    sfz_div.className = 'sfz_msg ' + (sfz_role === 'user' ? 'sfz_msg_user' : 'sfz_msg_ai');
    var sfz_avatar = document.createElement('div');
    sfz_avatar.className = 'sfz_msg_avatar';
    sfz_avatar.textContent = sfz_role === 'user' ? '我' : '书';
    var sfz_bubble = document.createElement('div');
    sfz_bubble.className = 'sfz_msg_bubble';
    sfz_bubble.textContent = sfz_text;
    sfz_div.appendChild(sfz_avatar);
    sfz_div.appendChild(sfz_bubble);
    sfz_box_el.appendChild(sfz_div);
    sfz_scroll_bottom();
    return sfz_bubble;
  }

  // "客服正在输入"占位气泡
  function sfz_add_typing() {
    var sfz_bubble = sfz_add_msg('assistant', '');
    sfz_bubble.innerHTML = '<span class="sfz_msg_cursor"></span>';
    return sfz_bubble;
  }

  function sfz_set_disabled(sfz_flag) {
    sfz_sending = sfz_flag;
    sfz_send_el.disabled = sfz_flag;
  }

  function sfz_ask(sfz_text) {
    if (sfz_sending) return;
    sfz_text = (sfz_text || '').trim();
    if (!sfz_text) return;

    sfz_add_msg('user', sfz_text);
    sfz_input_el.value = '';
    sfz_input_el.style.height = 'auto';
    sfz_set_disabled(true);

    var sfz_bubble = sfz_add_typing();
    console.log('[sfz_service] 发送请求: POST /api/service/chat', { message: sfz_text, history: sfz_history });

    fetch('/api/service/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: sfz_text, history: sfz_history })
    })
      .then(function (sfz_response) {
        return sfz_response.json();
      })
      .then(function (sfz_data) {
        console.log('[sfz_service] 接口返回数据:', sfz_data);
        if (sfz_data.code === 0 && sfz_data.data && sfz_data.data.reply) {
          sfz_bubble.textContent = sfz_data.data.reply;
          sfz_history.push({ role: 'user', content: sfz_text });
          sfz_history.push({ role: 'assistant', content: sfz_data.data.reply });
          // 最多保留最近 10 条上下文
          if (sfz_history.length > 10) sfz_history = sfz_history.slice(-10);
        } else {
          sfz_bubble.textContent = '✘ ' + (sfz_data.msg || '客服暂时无法回复');
          sfz_bubble.classList.add('sfz_msg_error');
        }
      })
      .catch(function (sfz_err) {
        console.error('[sfz_service] 请求失败:', sfz_err);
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
  sfz_send_el.addEventListener('click', function () { sfz_ask(sfz_input_el.value); });
  sfz_input_el.addEventListener('keydown', function (sfz_e) {
    if (sfz_e.key === 'Enter' && !sfz_e.shiftKey) {
      sfz_e.preventDefault();
      sfz_ask(sfz_input_el.value);
    }
  });

  // 输入框自动增高
  sfz_input_el.addEventListener('input', function () {
    sfz_input_el.style.height = 'auto';
    sfz_input_el.style.height = Math.min(sfz_input_el.scrollHeight, 120) + 'px';
  });

  // 加载常见问题快捷按钮
  fetch('/api/service/faq')
    .then(function (sfz_response) {
      return sfz_response.json();
    })
    .then(function (sfz_data) {
      console.log('[sfz_service] 常见问题数据:', sfz_data);
      if (sfz_data.code === 0 && sfz_data.data && sfz_data.data.list) {
        sfz_faq_list_el.innerHTML = '';
        sfz_data.data.list.forEach(function (sfz_item) {
          var sfz_btn = document.createElement('button');
          sfz_btn.type = 'button';
          sfz_btn.className = 'sfz_service_faq_btn';
          sfz_btn.textContent = sfz_item.sfz_question;
          sfz_btn.addEventListener('click', function () {
            if (sfz_sending) return;
            sfz_ask(sfz_item.sfz_question);
          });
          sfz_faq_list_el.appendChild(sfz_btn);
        });
      } else {
        sfz_faq_status_el.textContent = '✘ ' + (sfz_data.msg || '常见问题加载失败');
      }
    })
    .catch(function (sfz_err) {
      console.error('[sfz_service] 常见问题加载失败:', sfz_err);
      sfz_faq_status_el.textContent = '✘ 请求异常：' + sfz_err.message;
    });
})();
