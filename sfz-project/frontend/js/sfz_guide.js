/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 *
 * 接入实录页交互：AI 服务状态灯、提示词记录渲染与一键复制、验收清单本地保存
 * 服务器返回的数据与错误均输出到浏览器控制台
 */

// ---------- AI 服务状态灯 ----------
(function sfz_status_light() {
    const sfz_pill = document.getElementById('sfz_ai_status');
    if (!sfz_pill) return;
    fetch('/api/health')
        .then(function (sfz_res) { return sfz_res.json(); })
        .then(function (sfz_data) {
            console.log('[sfz_guide] 健康检查返回:', sfz_data);
            const sfz_ok = sfz_data && sfz_data.code === 0;
            sfz_pill.classList.add(sfz_ok ? 'sfz_on' : 'sfz_off');
            sfz_pill.childNodes[sfz_pill.childNodes.length - 1].textContent =
                sfz_ok ? 'AI 服务已连接' : 'AI 服务异常';
        })
        .catch(function (sfz_err) {
            console.error('[sfz_guide] 健康检查失败:', sfz_err);
            sfz_pill.classList.add('sfz_off');
            sfz_pill.childNodes[sfz_pill.childNodes.length - 1].textContent = 'AI 服务未连接';
        });
})();

// ---------- 提示词记录（来自 sunfangzhuo_prompt.md 的真实开发指令） ----------
const sfz_prompts = [
    { date: '2026-11-20', title: '项目初始化', text: '请初始化本项目：git init + .gitignore + 首次提交；按 AGENTS.md 规则创建前后端目录骨架、安装依赖；创建前端首页（含姓名学号、canvas 背景动画）；创建 readme.md。' },
    { date: '2026-11-21', title: '数据库连接页', text: '创建 database.html 页面，输入用户名、密码连接数据库，数据库使用 mysql，成功和错误都有提示，默认用户名 root。' },
    { date: '2026-11-25', title: 'AI 聊天 + 客服人设', text: '使用硅基流动 API key 创建基本 AI 应用：AI 聊天。然后为客服设定"中华美食街"人设，只回答营业时间、招牌菜、配送范围三类问题。最后实现多平台热切换。' },
    { date: '2026-11-27', title: 'RAG 知识库 + 图像识别', text: '完成知识库文件上传功能，构建 2 个知识库文件，支持 doc/docx/ppt，完成基于知识库的问答（RAG），在控制台输出发送给大模型的数据和接收自大模型的数据。完成图像识别功能，上传图片返回描述。' },
    { date: '2026-11-28', title: '语音识别（双通道降级）', text: '实现语音识别功能，使用七牛的 Qwen-Audio-3.0-ASR-Flash 模型，输入语音输出文字；因七牛网关无可用通道，增加硅基流动 SenseVoiceSmall 自动降级通道。' },
    { date: '2026-12-04', title: '每日开运测算（仿测测App）', text: '重新制作一个网页仿照测测 app，要求可以问 AI 今天适合什么颜色的衣服、什么材质的配饰等问题。' }
];

(function sfz_render_prompts() {
    const sfz_box = document.getElementById('sfz_prompt_list');
    if (!sfz_box) return;
    sfz_prompts.forEach(function (sfz_p, sfz_i) {
        const sfz_card = document.createElement('div');
        sfz_card.className = 'sfz_prompt_card';
        sfz_card.innerHTML =
            '<div class="sfz_prompt_head">' +
            '<b>' + String(sfz_i + 1).padStart(2, '0') + ' · ' + sfz_p.title + '</b>' +
            '<span class="sfz_prompt_date">' + sfz_p.date + '</span>' +
            '<button class="sfz_copy_btn" data-i="' + sfz_i + '">复制</button></div>' +
            '<p class="sfz_prompt_text">' + sfz_p.text + '</p>';
        sfz_box.appendChild(sfz_card);
    });
    sfz_box.addEventListener('click', function (sfz_e) {
        const sfz_btn = sfz_e.target.closest('.sfz_copy_btn');
        if (!sfz_btn) return;
        const sfz_text = sfz_prompts[+sfz_btn.dataset.i].text;
        navigator.clipboard.writeText(sfz_text).then(function () {
            sfz_btn.textContent = '已复制 ✓';
            setTimeout(function () { sfz_btn.textContent = '复制'; }, 1500);
        }).catch(function (sfz_err) {
            console.error('[sfz_guide] 复制失败:', sfz_err);
            sfz_btn.textContent = '复制失败';
        });
    });
})();

// ---------- 验收清单：勾选自动保存（localStorage） ----------
(function sfz_checklist_save() {
    const sfz_boxes = document.querySelectorAll('[data-sfz-check]');
    sfz_boxes.forEach(function (sfz_cb) {
        if (localStorage.getItem('sfz_check_' + sfz_cb.dataset.sfzCheck) === '1') {
            sfz_cb.checked = true;
            sfz_cb.closest('li').classList.add('sfz_done');
        }
        sfz_cb.addEventListener('change', function () {
            localStorage.setItem('sfz_check_' + sfz_cb.dataset.sfzCheck, sfz_cb.checked ? '1' : '0');
            sfz_cb.closest('li').classList.toggle('sfz_done', sfz_cb.checked);
            console.log('[sfz_guide] 清单状态已保存:', sfz_cb.dataset.sfzCheck, sfz_cb.checked);
        });
    });
})();
