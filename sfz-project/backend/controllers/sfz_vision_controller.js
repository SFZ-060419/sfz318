/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-25 | 大模型：GLM-5.3-Flash
 *
 * 图像识别控制器：上传图片 -> base64 编码 -> 硅基流动视觉模型（Qwen2.5-VL）返回图片描述
 * 复用 sfz_ai_client（发送/接收的大模型数据自动输出到服务端控制台）
 */
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sfz_client = require('../models/sfz_ai_client');

const sfz_upload_dir = path.join(__dirname, '..', 'sfz_kb_uploads');
const sfz_allow_ext = ['jpg', 'jpeg', 'png', 'webp', 'gif'];
const sfz_storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, sfz_upload_dir),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + Math.round(Math.random() * 1e6) + path.extname(file.originalname))
});
const sfz_upload = multer({
  storage: sfz_storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const sfz_ext = path.extname(file.originalname).replace('.', '').toLowerCase();
    if (sfz_allow_ext.includes(sfz_ext)) {
      cb(null, true);
    } else {
      cb(new Error('仅支持 ' + sfz_allow_ext.join('/') + ' 图片格式'));
    }
  }
}).single('sfz_image');

// 各扩展名对应的 MIME 类型（构造 data URI 用）
const sfz_mime_map = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif'
};

/**
 * POST /api/vision/describe  （multipart/form-data，字段名 sfz_image）
 * 可选参数：detail（提问侧重点，如"详细描述画面内容"）
 */
exports.sfz_describe = (req, res) => {
  sfz_upload(req, res, async (sfz_err) => {
    if (sfz_err) {
      console.error('[sfz_vision_error]', sfz_err.message);
      return res.json({ code: 1, msg: '上传失败：' + sfz_err.message, data: null });
    }
    if (!req.file) {
      return res.json({ code: 1, msg: '请选择要识别的图片', data: null });
    }

    try {
      // 读取图片并转为 base64 data URI
      const sfz_ext = path.extname(req.file.originalname).replace('.', '').toLowerCase() || 'png';
      const sfz_mime = sfz_mime_map[sfz_ext] || 'image/jpeg';
      const sfz_buffer = fs.readFileSync(req.file.path);
      const sfz_data_uri = 'data:' + sfz_mime + ';base64,' + sfz_buffer.toString('base64');
      // 识别完成后删除临时图片
      fs.unlinkSync(req.file.path);

      const sfz_question = (req.body && typeof req.body.detail === 'string' && req.body.detail.trim())
        ? req.body.detail.trim()
        : '请详细描述这张图片的内容，包括画面主体、场景、颜色和风格。';

      const sfz_messages = [
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: sfz_data_uri } },
            { type: 'text', text: sfz_question }
          ]
        }
      ];

      // 调用硅基流动视觉模型（sfz_ai_client 会打印发送/接收的数据到控制台）
      const sfz_result = await sfz_client.sfz_chat_completion(
        'siliconflow',
        sfz_messages,
        process.env.SFZ_SILICONFLOW_VISION_MODEL
      );

      res.json({
        code: 0,
        msg: '识别成功',
        data: {
          description: sfz_result.reply,
          model: sfz_result.model,
          provider: sfz_result.provider,
          usage: sfz_result.usage
        }
      });
    } catch (sfz_e) {
      console.error('[sfz_vision_describe_error]', sfz_e.message);
      res.json({ code: 1, msg: '图片识别失败：' + sfz_e.message, data: null });
    }
  });
};
