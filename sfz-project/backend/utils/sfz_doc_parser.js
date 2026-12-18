/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 *
 * 文档解析工具：把上传的 doc/docx/pptx/pdf/txt/md 文件解析为纯文本
 * docx/pptx 为 zip+XML 结构，用 jszip 提取文本节点；
 * doc 为 OLE 二进制格式，用 word-extractor；pdf 用 pdf-parse；txt/md 直接读取
 */
const JSZip = require('jszip');
const WordExtractor = require('word-extractor');

/**
 * 从 XML 字符串中按标签提取所有文本
 */
function sfz_extract_xml_texts(sfz_xml, sfz_tag) {
  const sfz_re = new RegExp('<' + sfz_tag + '(?:\\s[^>]*)?>([\\s\\S]*?)</' + sfz_tag + '>', 'g');
  const sfz_out = [];
  let sfz_m;
  while ((sfz_m = sfz_re.exec(sfz_xml)) !== null) {
    sfz_out.push(sfz_m[1].replace(/<[^>]+>/g, '').trim());
  }
  return sfz_out;
}

/**
 * 解析 docx：word/document.xml 中的 <w:t> 文本，按段落 <w:p> 拼接
 */
async function sfz_parse_docx(sfz_buffer) {
  const sfz_zip = await JSZip.loadAsync(sfz_buffer);
  const sfz_xml = await sfz_zip.file('word/document.xml').async('string');
  const sfz_paras = sfz_extract_xml_texts(sfz_xml, 'w:p')
    .map(sfz_p => sfz_p.trim())
    .filter(Boolean);
  return sfz_paras.join('\n');
}

/**
 * 解析 pptx：ppt/slides/slideN.xml 中的 <a:t> 文本，每页为一段
 */
async function sfz_parse_pptx(sfz_buffer) {
  const sfz_zip = await JSZip.loadAsync(sfz_buffer);
  const sfz_slide_files = Object.keys(sfz_zip.files)
    .filter(sfz_name => /^ppt\/slides\/slide\d+\.xml$/.test(sfz_name))
    .sort((a, b) => parseInt(a.match(/slide(\d+)\.xml/)[1], 10) - parseInt(b.match(/slide(\d+)\.xml/)[1], 10));
  const sfz_parts = [];
  for (let i = 0; i < sfz_slide_files.length; i++) {
    const sfz_xml = await sfz_zip.file(sfz_slide_files[i]).async('string');
    const sfz_texts = sfz_extract_xml_texts(sfz_xml, 'a:t').filter(Boolean);
    if (sfz_texts.length) {
      sfz_parts.push('【第' + (i + 1) + '页】' + sfz_texts.join(' '));
    }
  }
  return sfz_parts.join('\n');
}

/**
 * 解析 doc（OLE 二进制）
 */
function sfz_parse_doc(sfz_buffer) {
  const sfz_extractor = new WordExtractor();
  return sfz_extractor.extract(sfz_buffer).then(sfz_doc => sfz_doc.getBody());
}

/**
 * 解析 pdf
 */
async function sfz_parse_pdf(sfz_buffer) {
  const sfz_pdf_parse = require('pdf-parse/lib/pdf-parse.js');
  const sfz_data = await sfz_pdf_parse(sfz_buffer);
  return sfz_data.text;
}

/**
 * 统一入口：根据扩展名解析为纯文本
 */
async function sfz_parse_file(sfz_buffer, sfz_ext) {
  switch (sfz_ext) {
    case 'docx': return sfz_parse_docx(sfz_buffer);
    case 'pptx': return sfz_parse_pptx(sfz_buffer);
    case 'doc': return sfz_parse_doc(sfz_buffer);
    case 'pdf': return sfz_parse_pdf(sfz_buffer);
    case 'txt':
    case 'md': return sfz_buffer.toString('utf8');
    default: throw new Error('不支持的文件类型：' + sfz_ext);
  }
}

/**
 * 文本切块：按段落聚合成约 400 字的片段，相邻段落拼接
 */
function sfz_split_chunks(sfz_text) {
  const sfz_paras = sfz_text.split(/\n+/).map(sfz_p => sfz_p.trim()).filter(Boolean);
  const sfz_chunks = [];
  let sfz_cur = '';
  for (const sfz_p of sfz_paras) {
    if (sfz_cur && (sfz_cur.length + sfz_p.length > 400 || sfz_cur.split('\n').length >= 4)) {
      sfz_chunks.push(sfz_cur);
      sfz_cur = sfz_p;
    } else {
      sfz_cur = sfz_cur ? sfz_cur + '\n' + sfz_p : sfz_p;
    }
  }
  if (sfz_cur) sfz_chunks.push(sfz_cur);
  return sfz_chunks;
}

module.exports = { sfz_parse_file, sfz_split_chunks };
