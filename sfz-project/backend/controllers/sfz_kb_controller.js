/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 *
 * 知识库控制器（RAG）：文件上传/解析/管理 + 基于知识库的问答
 * 上传的文本切块后存入 MySQL（sfz_kb_files / sfz_kb_chunks），
 * 问答时按关键词重合度检索 top3 片段作为上下文交给大模型
 */
const multer = require('multer');
const path = require('path');
const sfz_pool = require('../models/sfz_db');
const sfz_parser = require('../utils/sfz_doc_parser');
const sfz_client = require('../models/sfz_ai_client');

// 上传临时目录与类型限制
const sfz_upload_dir = path.join(__dirname, '..', 'sfz_kb_uploads');
const sfz_allow_ext = ['doc', 'docx', 'ppt', 'pptx', 'pdf', 'txt', 'md'];
const sfz_storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, sfz_upload_dir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const sfz_upload = multer({
  storage: sfz_storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const sfz_ext = path.extname(file.originalname).replace('.', '').toLowerCase();
    if (sfz_allow_ext.includes(sfz_ext)) {
      cb(null, true);
    } else {
      cb(new Error('仅支持 ' + sfz_allow_ext.join('/') + ' 格式'));
    }
  }
}).single('sfz_file');

/**
 * POST /api/kb/upload  （multipart/form-data，字段名 sfz_file）
 * 上传并解析文件，切块入库
 */
exports.sfz_upload = (req, res) => {
  sfz_upload(req, res, async (sfz_err) => {
    if (sfz_err) {
      console.error('[sfz_kb_upload_error]', sfz_err.message);
      return res.json({ code: 1, msg: '上传失败：' + sfz_err.message, data: null });
    }
    if (!req.file) {
      return res.json({ code: 1, msg: '请选择要上传的知识库文件', data: null });
    }

    // 修复中文文件名乱码：部分客户端按 latin1 编码文件名，检测后重解码为 UTF-8
    // （浏览器正常上传的中文是 \u4e00+ 区字符，不会命中 latin1 高位区间的误判）
    let sfz_name = req.file.originalname;
    if (/[\u0080-\u00ff]/.test(sfz_name)) {
      sfz_name = Buffer.from(sfz_name, 'latin1').toString('utf8');
    }
    const sfz_ext = path.extname(sfz_name).replace('.', '').toLowerCase();
    try {
      // 读取磁盘文件并解析为纯文本
      const fs = require('fs');
      const sfz_buffer = fs.readFileSync(req.file.path);
      const sfz_text = (await sfz_parser.sfz_parse_file(sfz_buffer, sfz_ext)).trim();
      if (!sfz_text) {
        fs.unlinkSync(req.file.path);
        return res.json({ code: 1, msg: '文件解析结果为空，请检查文件内容', data: null });
      }

      // 切块入库
      const sfz_chunks = sfz_parser.sfz_split_chunks(sfz_text);
      const [sfz_result] = await sfz_pool.query(
        'INSERT INTO sfz_kb_files (sfz_filename, sfz_filesize, sfz_filetype, sfz_chunk_count, sfz_char_count) VALUES (?,?,?,?,?)',
        [sfz_name, req.file.size, sfz_ext, sfz_chunks.length, sfz_text.length]
      );
      const sfz_file_id = sfz_result.insertId;
      for (let i = 0; i < sfz_chunks.length; i++) {
        await sfz_pool.query(
          'INSERT INTO sfz_kb_chunks (sfz_file_id, sfz_seq, sfz_content) VALUES (?,?,?)',
          [sfz_file_id, i, sfz_chunks[i]]
        );
      }
      // 解析完成，删除临时文件
      fs.unlinkSync(req.file.path);

      console.log('[sfz_kb] 文件入库成功:', sfz_name, '片段数=', sfz_chunks.length);
      res.json({
        code: 0,
        msg: '上传并解析成功',
        data: { file_id: sfz_file_id, filename: sfz_name, chunk_count: sfz_chunks.length, char_count: sfz_text.length }
      });
    } catch (sfz_e) {
      console.error('[sfz_kb_parse_error]', sfz_e.message);
      res.json({ code: 1, msg: '文件解析失败：' + sfz_e.message, data: null });
    }
  });
};

/**
 * GET /api/kb/files
 * 知识库文件列表
 */
exports.sfz_files = async (req, res) => {
  try {
    const [sfz_rows] = await sfz_pool.query(
      'SELECT sfz_id, sfz_filename, sfz_filesize, sfz_filetype, sfz_chunk_count, sfz_char_count, sfz_created_at FROM sfz_kb_files ORDER BY sfz_id DESC'
    );
    res.json({ code: 0, msg: '查询成功', data: { total: sfz_rows.length, list: sfz_rows } });
  } catch (sfz_e) {
    console.error('[sfz_kb_files_error]', sfz_e.message);
    res.json({ code: 1, msg: '查询文件列表失败：' + sfz_e.message, data: null });
  }
};

/**
 * DELETE /api/kb/files/:id
 * 删除知识库文件及其全部片段
 */
exports.sfz_delete = async (req, res) => {
  try {
    const [sfz_result] = await sfz_pool.query('DELETE FROM sfz_kb_files WHERE sfz_id = ?', [req.params.id]);
    if (!sfz_result.affectedRows) {
      return res.json({ code: 1, msg: '文件不存在', data: null });
    }
    res.json({ code: 0, msg: '删除成功', data: null });
  } catch (sfz_e) {
    console.error('[sfz_kb_delete_error]', sfz_e.message);
    res.json({ code: 1, msg: '删除失败：' + sfz_e.message, data: null });
  }
};

/**
 * 关键词重合度检索：取问题中的 2 字词组，统计每个片段命中的数量
 */
function sfz_search_chunks(sfz_question, sfz_rows) {
  const sfz_clean = sfz_question.replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, '');
  const sfz_terms = new Set();
  for (let i = 0; i < sfz_clean.length - 1; i++) {
    sfz_terms.add(sfz_clean.slice(i, i + 2));
  }
  // 英文/数字整词
  (sfz_question.match(/[a-zA-Z0-9]+/g) || []).forEach(sfz_w => sfz_terms.add(sfz_w.toLowerCase()));

  const sfz_scored = sfz_rows.map(sfz_row => {
    let sfz_score = 0;
    const sfz_lower = sfz_row.sfz_content.toLowerCase();
    sfz_terms.forEach(sfz_t => {
      if (sfz_lower.includes(sfz_t)) sfz_score++;
    });
    return { ...sfz_row, sfz_score };
  });
  sfz_scored.sort((a, b) => b.sfz_score - a.sfz_score);
  // 只保留有命中的前 3 片
  return sfz_scored.filter(sfz_r => sfz_r.sfz_score > 0).slice(0, 3);
}

/**
 * POST /api/kb/ask
 * 基于知识库的问答（RAG）：检索 top3 片段 -> 拼入 system 提示词 -> 调用大模型
 * 请求参数：{ "question": "...", "provider": "siliconflow|qiniu"(可选) }
 */
exports.sfz_ask = async (req, res) => {
  const sfz_question = req.body && typeof req.body.question === 'string' ? req.body.question.trim() : '';
  if (!sfz_question) {
    return res.json({ code: 1, msg: '请输入问题', data: null });
  }

  try {
    // 1. 检索知识库片段
    const [sfz_rows] = await sfz_pool.query('SELECT sfz_id, sfz_file_id, sfz_content FROM sfz_kb_chunks');
    const sfz_hits = sfz_search_chunks(sfz_question, sfz_rows);
    console.log('[sfz_kb_ask] 检索命中片段数:', sfz_hits.length, sfz_hits.map(sfz_h => 'chunk#' + sfz_h.sfz_id));

    // 2. 组装 system 提示词（RAG 上下文）
    let sfz_system_prompt;
    if (sfz_hits.length) {
      sfz_system_prompt =
        '你是"芳卓书屋"的智能问答助手，请优先依据下面的知识库内容回答用户问题，回答用中文简体、简洁准确。\n' +
        '如果知识库内容不足以回答，请如实说明"知识库中暂时没有相关内容"。\n' +
        '===== 知识库检索结果 =====\n' +
        sfz_hits.map((sfz_h, sfz_i) => `[片段${sfz_i + 1}]（来自文件#${sfz_h.sfz_file_id}）\n${sfz_h.sfz_content}`).join('\n\n') +
        '\n===== 知识库结束 =====';
    } else {
      sfz_system_prompt =
        '你是"芳卓书屋"的智能问答助手。知识库中没有检索到与用户问题相关的内容，' +
        '请如实告知"知识库中暂时没有相关内容"，不要编造答案。用中文简体回答。';
    }

    // 3. 调用大模型（sfz_ai_client 内部会打印发送/接收的数据到控制台）
    const sfz_result = await sfz_client.sfz_chat_completion(
      req.body && req.body.provider,
      [
        { role: 'system', content: sfz_system_prompt },
        { role: 'user', content: sfz_question }
      ]
    );

    res.json({
      code: 0,
      msg: '回答成功',
      data: {
        answer: sfz_result.reply,
        model: sfz_result.model,
        provider: sfz_result.provider,
        sources: sfz_hits.map(sfz_h => ({ chunk_id: sfz_h.sfz_id, file_id: sfz_h.sfz_file_id }))
      }
    });
  } catch (sfz_e) {
    console.error('[sfz_kb_ask_error]', sfz_e.message);
    res.json({ code: 1, msg: '问答失败：' + sfz_e.message, data: null });
  }
};
