/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 *
 * 图像识别页脚本：POST /api/vision/describe（multipart，字段 sfz_image）
 * 服务器返回的数据和错误信息输出到浏览器控制台
 */
(function () {
  'use strict';

  var sfz_input_el = document.getElementById('sfz_vision_input');
  var sfz_btn_el = document.getElementById('sfz_vision_btn');
  var sfz_status_el = document.getElementById('sfz_vision_status');
  var sfz_preview_wrap = document.getElementById('sfz_vision_preview_wrap');
  var sfz_preview_el = document.getElementById('sfz_vision_preview');
  var sfz_result_text = document.getElementById('sfz_vision_result_text');

  // 选择文件后本地预览
  sfz_input_el.addEventListener('change', function () {
    if (sfz_input_el.files && sfz_input_el.files.length) {
      sfz_preview_wrap.style.display = 'block';
      sfz_preview_el.src = URL.createObjectURL(sfz_input_el.files[0]);
      sfz_status_el.textContent = '已选择：' + sfz_input_el.files[0].name;
      sfz_status_el.className = 'sfz_kb_upload_status';
      console.log('[sfz_vision] 已选择图片:', sfz_input_el.files[0].name, sfz_input_el.files[0].size, '字节');
    }
  });

  sfz_btn_el.addEventListener('click', function () {
    if (!sfz_input_el.files || !sfz_input_el.files.length) {
      sfz_status_el.textContent = '✘ 请先选择图片';
      sfz_status_el.className = 'sfz_kb_upload_status sfz_kb_upload_status_err';
      return;
    }

    var sfz_fd = new FormData();
    sfz_fd.append('sfz_image', sfz_input_el.files[0]);
    sfz_btn_el.disabled = true;
    sfz_status_el.textContent = '正在识别，请稍候...';
    sfz_status_el.className = 'sfz_kb_upload_status';
    sfz_result_text.textContent = 'AI 正在分析图片...';
    console.log('[sfz_vision] 发送请求: POST /api/vision/describe');

    fetch('/api/vision/describe', { method: 'POST', body: sfz_fd })
      .then(function (r) { return r.json(); })
      .then(function (sfz_data) {
        console.log('[sfz_vision] 接口返回数据:', sfz_data);
        if (sfz_data.code === 0 && sfz_data.data) {
          sfz_result_text.textContent = sfz_data.data.description;
          sfz_status_el.textContent = '✔ 识别成功（模型：' + sfz_data.data.model + '）';
          sfz_status_el.className = 'sfz_kb_upload_status sfz_kb_upload_status_ok';
        } else {
          sfz_result_text.textContent = '✘ ' + (sfz_data.msg || '识别失败');
          sfz_status_el.textContent = '✘ ' + sfz_data.msg;
          sfz_status_el.className = 'sfz_kb_upload_status sfz_kb_upload_status_err';
        }
      })
      .catch(function (sfz_err) {
        console.error('[sfz_vision] 请求失败:', sfz_err);
        sfz_result_text.textContent = '✘ 请求异常：' + sfz_err.message;
        sfz_status_el.textContent = '✘ 请求异常';
        sfz_status_el.className = 'sfz_kb_upload_status sfz_kb_upload_status_err';
      })
      .finally(function () {
        sfz_btn_el.disabled = false;
      });
  });
})();
