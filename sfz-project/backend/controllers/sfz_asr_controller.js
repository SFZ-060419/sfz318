/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 *
 * 语音识别控制器（ASR）：上传/录音音频 -> 转发七牛 Qwen-Audio-3.0-ASR-Flash -> 返回文字
 * 七牛 key 配置从 .env 读取，发送/接收的数据输出到服务端控制台
 */
const multer = require('multer');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const sfz_upload_dir = path.join(__dirname, '..', 'sfz_kb_uploads');
const sfz_allow_ext = ['wav', 'mp3', 'm4a', 'aac', 'ogg', 'webm', 'flac'];
const sfz_storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, sfz_upload_dir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + Math.round(Math.random() * 1e6) + path.extname(file.originalname))
});
const sfz_upload = multer({
  storage: sfz_storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const sfz_ext = path.extname(file.originalname).replace('.', '').toLowerCase();
    if (sfz_allow_ext.includes(sfz_ext)) {
      cb(null, true);
    } else {
      cb(new Error('仅支持 ' + sfz_allow_ext.join('/') + ' 音频格式'));
    }
  }
}).single('sfz_audio');

/**
 * 调用单个 ASR 平台：返回 { ok, status, data, provider, model, url }
 */
async function sfz_call_asr(sfz_conf, sfz_audio_buffer, sfz_orig_name, sfz_mime) {
  const sfz_fd = new FormData();
  sfz_fd.append('file', new Blob([sfz_audio_buffer], { type: sfz_mime || 'audio/wav' }), sfz_orig_name || 'audio.wav');
  sfz_fd.append('model', sfz_conf.model);

  console.log('[sfz_asr] 发送给大模型的数据: POST ' + sfz_conf.url + ' model=' + sfz_conf.model +
    ' 平台=' + sfz_conf.name + ' 音频=' + sfz_orig_name + '（' + sfz_audio_buffer.length + ' 字节）');

  const sfz_response = await fetch(sfz_conf.url, {
    method: 'POST',
    headers: { 'Authorization': 'Bearer ' + sfz_conf.key },
    body: sfz_fd
  });
  const sfz_data = await sfz_response.json();

  // 控制台输出：接收自大模型的数据
  console.log('[sfz_asr] 接收自大模型的数据(HTTP ' + sfz_response.status + '):', JSON.stringify(sfz_data).slice(0, 1000));

  return { ok: sfz_response.ok, status: sfz_response.status, data: sfz_data, provider: sfz_conf.name, model: sfz_conf.model };
}

/**
 * POST /api/asr/transcribe  （multipart/form-data，字段名 sfz_audio）
 * 音频先转发七牛 Qwen-Audio-3.0-ASR-Flash；若七牛通道不可用（模型未上架/上游故障），
 * 自动降级到硅基流动 SenseVoiceSmall，保证功能可用
 */
exports.sfz_transcribe = (req, res) => {
  sfz_upload(req, res, async (sfz_err) => {
    if (sfz_err) {
      console.error('[sfz_asr_error]', sfz_err.message);
      return res.json({ code: 1, msg: '上传失败：' + sfz_err.message, data: null });
    }
    if (!req.file) {
      return res.json({ code: 1, msg: '请上传或录制音频', data: null });
    }

    const sfz_qiniu_key = process.env.SFZ_QINIU_API_KEY;
    const sfz_qiniu_url = process.env.SFZ_QINIU_ASR_URL;
    const sfz_qiniu_model = process.env.SFZ_QINIU_ASR_MODEL || 'Qwen-Audio-3.0-ASR-Flash';
    if (!sfz_qiniu_key || !sfz_qiniu_url) {
      fs.unlinkSync(req.file.path);
      return res.json({ code: 1, msg: 'ASR 服务未配置，请检查 .env 中七牛相关配置', data: null });
    }

    try {
      const sfz_audio_buffer = fs.readFileSync(req.file.path);
      const sfz_orig_name = req.file.originalname || 'audio.wav';
      const sfz_mime = req.file.mimetype || 'audio/wav';
      fs.unlinkSync(req.file.path);

      // 主通道：七牛
      const sfz_main = await sfz_call_asr(
        { name: '七牛', url: sfz_qiniu_url, key: sfz_qiniu_key, model: sfz_qiniu_model },
        sfz_audio_buffer, sfz_orig_name, sfz_mime
      );
      if (sfz_main.ok) {
        const sfz_text = sfz_main.data.text || (sfz_main.data.data && sfz_main.data.data.text) || '';
        return res.json({
          code: 0,
          msg: '识别成功',
          data: { text: sfz_text, model: sfz_main.model, provider: sfz_main.provider, duration: sfz_main.data.duration || null }
        });
      }

      // 主通道失败原因
      const sfz_main_msg = (sfz_main.data && (sfz_main.data.error && sfz_main.data.error.message || sfz_main.data.message)) || '';
      console.log('[sfz_asr] 七牛主通道不可用，尝试降级硅基流动:', sfz_main_msg);

      // 备用通道：硅基流动 SenseVoiceSmall
      const sfz_fb_url = process.env.SFZ_SILICONFLOW_ASR_URL;
      const sfz_fb_model = process.env.SFZ_SILICONFLOW_ASR_MODEL || 'FunAudioLLM/SenseVoiceSmall';
      const sfz_fb_key = process.env.SFZ_SILICONFLOW_API_KEY;
      if (!sfz_fb_url || !sfz_fb_key) {
        return res.json({ code: 1, msg: 'ASR 服务返回错误（HTTP ' + sfz_main.status + '）' + (sfz_main_msg ? '：' + sfz_main_msg : ''), data: null });
      }
      const sfz_fb = await sfz_call_asr(
        { name: '硅基流动', url: sfz_fb_url, key: sfz_fb_key, model: sfz_fb_model },
        sfz_audio_buffer, sfz_orig_name, sfz_mime
      );
      if (sfz_fb.ok) {
        const sfz_text = sfz_fb.data.text || (sfz_fb.data.data && sfz_fb.data.data.text) || '';
        return res.json({
          code: 0,
          msg: '识别成功（七牛主通道不可用，已自动降级硅基流动）',
          data: { text: sfz_text, model: sfz_fb.model, provider: sfz_fb.provider, duration: sfz_fb.data.duration || null }
        });
      }

      const sfz_fb_msg = (sfz_fb.data && (sfz_fb.data.error && sfz_fb.data.error.message || sfz_fb.data.message)) || '';
      return res.json({
        code: 1,
        msg: 'ASR 服务返回错误：七牛（' + (sfz_main_msg || 'HTTP 错误') + '）；硅基流动备用（' + (sfz_fb_msg || 'HTTP 错误') + '）',
        data: null
      });
    } catch (sfz_e) {
      console.error('[sfz_asr_transcribe_error]', sfz_e.message);
      res.json({ code: 1, msg: '语音识别失败：' + sfz_e.message, data: null });
    }
  });
};
