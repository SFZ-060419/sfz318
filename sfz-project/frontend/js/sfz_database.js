/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-20 | 大模型：GLM-5.3-Flash
 *
 * 数据库连接页脚本：提交表单 -> POST /api/database/connect
 * 服务器返回的数据和错误信息输出到浏览器控制台
 */
(function () {
  'use strict';

  var sfz_form = document.getElementById('sfz_db_form');
  var sfz_result = document.getElementById('sfz_result');
  var sfz_btn = document.getElementById('sfz_submit_btn');

  // 展示结果提示
  function sfz_show_result(sfz_is_ok, sfz_text) {
    sfz_result.classList.remove('sfz_result_hidden', 'sfz_result_success', 'sfz_result_error');
    sfz_result.classList.add(sfz_is_ok ? 'sfz_result_success' : 'sfz_result_error');
    sfz_result.textContent = sfz_text;
  }

  // 提交连接请求
  sfz_form.addEventListener('submit', function (sfz_event) {
    sfz_event.preventDefault();

    var sfz_payload = {
      username: document.getElementById('sfz_username').value.trim(),
      password: document.getElementById('sfz_password').value
    };

    sfz_btn.disabled = true;
    sfz_btn.textContent = '连接中...';

    fetch('/api/database/connect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sfz_payload)
    })
      .then(function (sfz_response) {
        return sfz_response.json();
      })
      .then(function (sfz_data) {
        console.log('[sfz_db] 接口返回数据:', sfz_data);
        if (sfz_data.code === 0) {
          var sfz_info = sfz_data.data || {};
          sfz_show_result(true,
            '✔ ' + sfz_data.msg +
            '（MySQL 版本：' + (sfz_info.mysql_version || '未知') +
            '，主机：' + (sfz_info.host || '-') + '）');
        } else {
          sfz_show_result(false, '✘ ' + sfz_data.msg);
        }
      })
      .catch(function (sfz_err) {
        console.error('[sfz_db] 请求失败:', sfz_err);
        sfz_show_result(false, '✘ 请求异常：' + sfz_err.message);
      })
      .finally(function () {
        sfz_btn.disabled = false;
        sfz_btn.textContent = '连 接';
      });
  });
})();
