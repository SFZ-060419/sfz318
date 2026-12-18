/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 *
 * 知识库页脚本（RAG）：
 * 1. POST   /api/kb/upload      上传并解析文件
 * 2. GET    /api/kb/files       文件列表
 * 3. DELETE /api/kb/files/:id   删除文件
 * 4. POST   /api/kb/ask         知识库问答
 * 服务器返回的数据和错误信息输出到浏览器控制台
 */
(function () {
  'use strict';

  var sfz_file_input = document.getElementById('sfz_kb_file_input');
  var sfz_upload_btn = document.getElementById('sfz_kb_upload_btn');
  var sfz_upload_status = document.getElementById('sfz_kb_upload_status');
  var sfz_files_body = document.getElementById('sfz_kb_files_body');
  var sfz_files_status = document.getElementById('sfz_kb_files_status');
  var sfz_chat_box = document.getElementById('sfz_kb_chat_box');
  var sfz_input_el = document.getElementById('sfz_kb_input');
  var sfz_send_el = document.getElementById('sfz_kb_send');

  var sfz_asking = false;

  function sfz_scroll_bottom() {
    sfz_chat_box.scrollTop = sfz_chat_box.scrollHeight;
  }

  function sfz_add_msg(sfz_role, sfz_text) {
    var sfz_div = document.createElement('div');
    sfz_div.className = 'sfz_msg ' + (sfz_role === 'user' ? 'sfz_msg_user' : 'sfz_msg_ai');
    var sfz_avatar = document.createElement('div');
    sfz_avatar.className = 'sfz_msg_avatar';
    sfz_avatar.textContent = sfz_role === 'user' ? '我' : '知';
    var sfz_bubble = document.createElement('div');
    sfz_bubble.className = 'sfz_msg_bubble';
    sfz_bubble.textContent = sfz_text;
    sfz_div.appendChild(sfz_avatar);
    sfz_div.appendChild(sfz_bubble);
    sfz_chat_box.appendChild(sfz_div);
    sfz_scroll_bottom();
    return sfz_bubble;
  }

  function sfz_add_typing() {
    var sfz_bubble = sfz_add_msg('assistant', '');
    sfz_bubble.innerHTML = '<span class="sfz_msg_cursor"></span>';
    return sfz_bubble;
  }

  /* ===== 文件列表 ===== */
  function sfz_load_files() {
    fetch('/api/kb/files')
      .then(function (r) { return r.json(); })
      .then(function (sfz_data) {
        console.log('[sfz_kb] 文件列表数据:', sfz_data);
        if (sfz_data.code === 0 && sfz_data.data) {
          sfz_files_status.textContent = '知识库共 ' + sfz_data.data.total + ' 个文件';
          sfz_files_body.innerHTML = '';
          if (!sfz_data.data.list.length) {
            sfz_files_body.innerHTML = '<tr class="sfz_kb_empty_row"><td colspan="7">暂无文件，请先上传知识库文件</td></tr>';
            return;
          }
          sfz_data.data.list.forEach(function (sfz_f) {
            var sfz_tr = document.createElement('tr');
            sfz_tr.innerHTML =
              '<td></td><td></td><td></td><td></td><td></td><td></td>' +
              '<td><button type="button" class="sfz_kb_del_btn">删除</button></td>';
            sfz_tr.children[0].textContent = sfz_f.sfz_id;
            sfz_tr.children[1].textContent = sfz_f.sfz_filename;
            sfz_tr.children[2].textContent = sfz_f.sfz_filetype;
            sfz_tr.children[3].textContent = (sfz_f.sfz_filesize / 1024).toFixed(1) + ' KB';
            sfz_tr.children[4].textContent = sfz_f.sfz_chunk_count;
            sfz_tr.children[5].textContent = (sfz_f.sfz_created_at || '').replace('T', ' ').slice(0, 16);
            sfz_tr.querySelector('.sfz_kb_del_btn').addEventListener('click', function () {
              sfz_delete_file(sfz_f.sfz_id);
            });
            sfz_files_body.appendChild(sfz_tr);
          });
        } else {
          sfz_files_status.textContent = '✘ ' + (sfz_data.msg || '文件列表加载失败');
        }
      })
      .catch(function (sfz_err) {
        console.error('[sfz_kb] 文件列表加载失败:', sfz_err);
        sfz_files_status.textContent = '✘ 请求异常：' + sfz_err.message;
      });
  }

  function sfz_delete_file(sfz_id) {
    if (!window.confirm('确定删除该知识库文件及其全部片段吗？')) return;
    fetch('/api/kb/files/' + sfz_id, { method: 'DELETE' })
      .then(function (r) { return r.json(); })
      .then(function (sfz_data) {
        console.log('[sfz_kb] 删除结果:', sfz_data);
        sfz_load_files();
      })
      .catch(function (sfz_err) {
        console.error('[sfz_kb] 删除失败:', sfz_err);
      });
  }

  /* ===== 上传并解析 ===== */
  sfz_upload_btn.addEventListener('click', function () {
    if (!sfz_file_input.files || !sfz_file_input.files.length) {
      sfz_upload_status.textContent = '✘ 请先选择文件';
      sfz_upload_status.className = 'sfz_kb_upload_status sfz_kb_upload_status_err';
      return;
    }
    var sfz_fd = new FormData();
    sfz_fd.append('sfz_file', sfz_file_input.files[0]);
    sfz_upload_btn.disabled = true;
    sfz_upload_status.textContent = '正在上传并解析...';
    sfz_upload_status.className = 'sfz_kb_upload_status';
    console.log('[sfz_kb] 上传文件:', sfz_file_input.files[0].name);

    fetch('/api/kb/upload', { method: 'POST', body: sfz_fd })
      .then(function (r) { return r.json(); })
      .then(function (sfz_data) {
        console.log('[sfz_kb] 上传结果:', sfz_data);
        if (sfz_data.code === 0) {
          sfz_upload_status.textContent = '✔ 解析成功：' + sfz_data.data.filename +
            '（' + sfz_data.data.char_count + ' 字，切分 ' + sfz_data.data.chunk_count + ' 片段）';
          sfz_upload_status.className = 'sfz_kb_upload_status sfz_kb_upload_status_ok';
          sfz_file_input.value = '';
          sfz_load_files();
        } else {
          sfz_upload_status.textContent = '✘ ' + sfz_data.msg;
          sfz_upload_status.className = 'sfz_kb_upload_status sfz_kb_upload_status_err';
        }
      })
      .catch(function (sfz_err) {
        console.error('[sfz_kb] 上传失败:', sfz_err);
        sfz_upload_status.textContent = '✘ 请求异常：' + sfz_err.message;
        sfz_upload_status.className = 'sfz_kb_upload_status sfz_kb_upload_status_err';
      })
      .finally(function () {
        sfz_upload_btn.disabled = false;
      });
  });

  /* ===== 知识库问答 ===== */
  function sfz_ask() {
    if (sfz_asking) return;
    var sfz_text = sfz_input_el.value.trim();
    if (!sfz_text) return;

    sfz_add_msg('user', sfz_text);
    sfz_input_el.value = '';
    sfz_input_el.style.height = 'auto';
    sfz_asking = true;
    sfz_send_el.disabled = true;

    var sfz_bubble = sfz_add_typing();
    console.log('[sfz_kb] 发送请求: POST /api/kb/ask', { question: sfz_text });

    fetch('/api/kb/ask', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question: sfz_text })
    })
      .then(function (r) { return r.json(); })
      .then(function (sfz_data) {
        console.log('[sfz_kb] 接口返回数据:', sfz_data);
        if (sfz_data.code === 0 && sfz_data.data) {
          sfz_bubble.textContent = sfz_data.data.answer;
          if (sfz_data.data.sources && sfz_data.data.sources.length) {
            var sfz_src = document.createElement('div');
            sfz_src.className = 'sfz_kb_sources';
            sfz_src.textContent = '引用片段：#' + sfz_data.data.sources.map(function (s) { return s.chunk_id; }).join('、#');
            sfz_bubble.appendChild(sfz_src);
          }
        } else {
          sfz_bubble.textContent = '✘ ' + (sfz_data.msg || '问答失败');
          sfz_bubble.classList.add('sfz_msg_error');
        }
      })
      .catch(function (sfz_err) {
        console.error('[sfz_kb] 请求失败:', sfz_err);
        sfz_bubble.textContent = '✘ 请求异常：' + sfz_err.message;
        sfz_bubble.classList.add('sfz_msg_error');
      })
      .finally(function () {
        sfz_asking = false;
        sfz_send_el.disabled = false;
        sfz_input_el.focus();
        sfz_scroll_bottom();
      });
  }

  sfz_send_el.addEventListener('click', sfz_ask);
  sfz_input_el.addEventListener('keydown', function (sfz_e) {
    if (sfz_e.key === 'Enter' && !sfz_e.shiftKey) {
      sfz_e.preventDefault();
      sfz_ask();
    }
  });
  sfz_input_el.addEventListener('input', function () {
    sfz_input_el.style.height = 'auto';
    sfz_input_el.style.height = Math.min(sfz_input_el.scrollHeight, 120) + 'px';
  });

  // 初始加载文件列表
  sfz_load_files();
})();
