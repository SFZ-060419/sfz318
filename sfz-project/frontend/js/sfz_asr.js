/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 *
 * 语音识别页脚本：
 * 1. MediaRecorder 麦克风录音（浏览器原生 API）
 * 2. POST /api/asr/transcribe 上传音频 -> 返回识别文字
 * 服务器返回的数据和错误信息输出到浏览器控制台
 */
(function () {
  'use strict';

  var sfz_record_btn = document.getElementById('sfz_asr_record_btn');
  var sfz_timer_el = document.getElementById('sfz_asr_timer');
  var sfz_status_el = document.getElementById('sfz_asr_status');
  var sfz_player_wrap = document.getElementById('sfz_asr_player_wrap');
  var sfz_player_el = document.getElementById('sfz_asr_player');
  var sfz_recognize_btn = document.getElementById('sfz_asr_recognize_btn');
  var sfz_file_input = document.getElementById('sfz_asr_file_input');
  var sfz_file_btn = document.getElementById('sfz_asr_file_btn');
  var sfz_result_el = document.getElementById('sfz_asr_result');

  var sfz_recorder = null;
  var sfz_chunks = [];
  var sfz_blob = null;
  var sfz_timer_id = null;
  var sfz_seconds = 0;
  var sfz_busy = false;

  function sfz_set_result(sfz_text) {
    sfz_result_el.textContent = sfz_text;
  }

  function sfz_set_status(sfz_text, sfz_ok) {
    sfz_status_el.textContent = sfz_text;
    sfz_status_el.className = 'sfz_kb_upload_status' + (sfz_ok ? ' sfz_kb_upload_status_ok' : (sfz_text.indexOf('✘') === 0 ? ' sfz_kb_upload_status_err' : ''));
  }

  function sfz_format_time(sfz_s) {
    var sfz_m = Math.floor(sfz_s / 60), sfz_ss = sfz_s % 60;
    return (sfz_m < 10 ? '0' : '') + sfz_m + ':' + (sfz_ss < 10 ? '0' : '') + sfz_ss;
  }

  /* ===== 录音 ===== */
  sfz_record_btn.addEventListener('click', function () {
    if (!sfz_recorder) {
      // 第一次点击：申请麦克风权限并创建 MediaRecorder
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        sfz_set_status('✘ 当前浏览器不支持录音功能');
        return;
      }
      navigator.mediaDevices.getUserMedia({ audio: true })
        .then(function (sfz_stream) {
          sfz_recorder = new MediaRecorder(sfz_stream);
          sfz_chunks = [];
          sfz_recorder.ondataavailable = function (sfz_e) {
            if (sfz_e.data && sfz_e.data.size) sfz_chunks.push(sfz_e.data);
          };
          sfz_recorder.onstop = function () {
            sfz_blob = new Blob(sfz_chunks, { type: sfz_recorder.mimeType || 'audio/webm' });
            console.log('[sfz_asr] 录音完成:', sfz_blob.type, sfz_blob.size, '字节');
            sfz_player_wrap.style.display = 'flex';
            sfz_player_el.src = URL.createObjectURL(sfz_blob);
            sfz_recognize_btn.disabled = false;
            sfz_set_status('✔ 录音完成，可点击"识别这段录音"');
          };
          sfz_recorder.start();
          sfz_seconds = 0;
          sfz_timer_el.textContent = '00:00';
          sfz_timer_id = setInterval(function () {
            sfz_seconds++;
            sfz_timer_el.textContent = sfz_format_time(sfz_seconds);
          }, 1000);
          sfz_record_btn.textContent = '停止录音';
          sfz_record_btn.classList.add('sfz_asr_recording');
          sfz_set_status('● 正在录音，再次点击停止');
        })
        .catch(function (sfz_err) {
          console.error('[sfz_asr] 麦克风权限获取失败:', sfz_err);
          sfz_set_status('✘ 无法访问麦克风：' + sfz_err.message);
        });
    } else {
      // 再次点击：停止录音
      sfz_recorder.stop();
      clearInterval(sfz_timer_id);
      sfz_record_btn.textContent = '开始录音';
      sfz_record_btn.classList.remove('sfz_asr_recording');
    }
  });

  /* ===== 识别 ===== */
  function sfz_transcribe(sfz_file, sfz_source) {
    if (sfz_busy) return;
    sfz_busy = true;
    sfz_set_result('AI 正在识别语音，请稍候...');
    console.log('[sfz_asr] 发送请求: POST /api/asr/transcribe（来源：' + sfz_source + '）');

    var sfz_fd = new FormData();
    sfz_fd.append('sfz_audio', sfz_file);

    fetch('/api/asr/transcribe', { method: 'POST', body: sfz_fd })
      .then(function (r) { return r.json(); })
      .then(function (sfz_data) {
        console.log('[sfz_asr] 接口返回数据:', sfz_data);
        if (sfz_data.code === 0 && sfz_data.data) {
          sfz_set_result(sfz_data.data.text || '（识别结果为空，可能是静音音频）');
          sfz_set_status('✔ 识别成功（模型：' + sfz_data.data.model + '）', true);
        } else {
          sfz_set_result('✘ ' + (sfz_data.msg || '识别失败'));
          sfz_set_status('✘ ' + sfz_data.msg);
        }
      })
      .catch(function (sfz_err) {
        console.error('[sfz_asr] 请求失败:', sfz_err);
        sfz_set_result('✘ 请求异常：' + sfz_err.message);
        sfz_set_status('✘ 请求异常');
      })
      .finally(function () {
        sfz_busy = false;
      });
  }

  sfz_recognize_btn.addEventListener('click', function () {
    if (!sfz_blob) return;
    sfz_recognize_btn.disabled = true;
    var sfz_ext = (sfz_blob.type.split('/')[1] || 'webm').split(';')[0];
    var sfz_file = new File([sfz_blob], 'recording.' + sfz_ext, { type: sfz_blob.type });
    sfz_transcribe(sfz_file, '麦克风录音');
  });

  sfz_file_btn.addEventListener('click', function () {
    if (!sfz_file_input.files || !sfz_file_input.files.length) {
      sfz_set_status('✘ 请先选择音频文件');
      return;
    }
    sfz_transcribe(sfz_file_input.files[0], '音频文件');
  });
})();
