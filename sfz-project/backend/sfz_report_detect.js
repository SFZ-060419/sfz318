/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-27 | 大模型：GLM-5.3-Flash
 * 一次性脚本：AI 网页检测——把 6 张页面截图逐张交给视觉模型检测分析，
 * 结果存为 sfz_ai_report_data.json 供报告生成使用（执行后删除）
 */
require('dotenv').config();
const fs = require('fs');
const path = require('path');

const sfz_dir = path.join(__dirname, '..', 'report_assets');
const sfz_pages = [
  { file: '2d02603669825948bf633558e870caf.png', name: '知识库问答页（RAG）' },
  { file: '8cb7a37e34ed83c8b4b550bfb820472.png', name: 'AI 在线客服页（中华美食街）' },
  { file: '958340f8e8e3e1e53321aa02291be72.png', name: '图像识别页（识别中）' },
  { file: 'ef097ec4c7e90dfb558d4fd4c763dff.png', name: '图像识别页（结果详情）' },
  { file: 'fcad337a8f542eaaafe068dfc76838f.png', name: '知识库问答页（多文件）' },
  { file: '79c2e4b662bb15e889d888a2c2f6a56.png', name: '语音识别页（ASR）' }
];

const sfz_prompt = `你是一名严格的网页质量检测专家。这是一个课程作业网站某页面的截图（页面名称：{PAGE}）。
请对该页面做质量检测，只输出一个 JSON 对象（不要 markdown 代码块），结构如下：
{
  "page_type": "识别的页面类型",
  "functionality": ["检测到的功能点，每条一句"],
  "layout_check": "布局与视觉评价（1-2句）",
  "issues": ["发现的问题或可改进点，没有则写'未发现明显问题'"],
  "suggestions": ["具体改进建议，最多3条"],
  "score": 8
}
score 为 1-10 的整体质量分。`;

(async () => {
  const sfz_results = [];
  for (const sfz_p of sfz_pages) {
    const sfz_buf = fs.readFileSync(path.join(sfz_dir, sfz_p.file));
    const sfz_uri = 'data:image/png;base64,' + sfz_buf.toString('base64');
    process.stdout.write('检测中: ' + sfz_p.name + ' ... ');
    try {
      const sfz_res = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + process.env.SFZ_SILICONFLOW_API_KEY,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          model: process.env.SFZ_SILICONFLOW_VISION_MODEL || 'Qwen/Qwen3-VL-8B-Instruct',
          messages: [{
            role: 'user',
            content: [
              { type: 'image_url', image_url: { url: sfz_uri } },
              { type: 'text', text: sfz_prompt.replace('{PAGE}', sfz_p.name) }
            ]
          }],
          max_tokens: 1024,
          temperature: 0.3
        })
      });
      const sfz_data = await sfz_res.json();
      let sfz_text = sfz_data.choices[0].message.content || '';
      // 剥掉可能的 markdown 代码块包裹
      sfz_text = sfz_text.replace(/```json|```/g, '').trim();
      const sfz_m = sfz_text.match(/\{[\s\S]*\}/);
      let sfz_obj = null;
      try { sfz_obj = JSON.parse(sfz_m ? sfz_m[0] : sfz_text); } catch (e) { /* 解析失败用原文 */ }
      console.log('OK score=' + (sfz_obj && sfz_obj.score));
      sfz_results.push({ ...sfz_p, analysis: sfz_obj, raw: sfz_obj ? '' : sfz_text });
    } catch (e) {
      console.log('FAIL', e.message);
      sfz_results.push({ ...sfz_p, analysis: null, raw: '检测失败：' + e.message });
    }
  }
  fs.writeFileSync(path.join(__dirname, 'sfz_ai_report_data.json'), JSON.stringify(sfz_results, null, 2));
  console.log('完成，结果已写入 sfz_ai_report_data.json');
})();
