/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-12-04 | 大模型：GLM-5.3-Flash
 *
 * 每日开运测算页交互（仿"测测"App）
 * 接口：POST /api/fortune/ask，服务器返回的数据与错误均输出到浏览器控制台
 */

// 星空背景
(function sfz_init_stars() {
    const sfz_box = document.getElementById('sfz_stars');
    for (let sfz_i = 0; sfz_i < 46; sfz_i++) {
        const sfz_star = document.createElement('span');
        sfz_star.textContent = '✦';
        sfz_star.style.left = Math.random() * 100 + '%';
        sfz_star.style.top = Math.random() * 100 + '%';
        sfz_star.style.fontSize = (6 + Math.random() * 12) + 'px';
        sfz_star.style.animationDelay = (Math.random() * 3) + 's';
        sfz_box.appendChild(sfz_star);
    }
})();

const sfz_el = {
    birthday: document.getElementById('sfz_birthday'),
    zodiac: document.getElementById('sfz_zodiac'),
    question: document.getElementById('sfz_question'),
    askBtn: document.getElementById('sfz_ask_btn'),
    status: document.getElementById('sfz_status'),
    result: document.getElementById('sfz_result'),
    greeting: document.getElementById('sfz_greeting'),
    swatches: document.getElementById('sfz_swatches'),
    avoidColor: document.getElementById('sfz_avoid_color'),
    materials: document.getElementById('sfz_materials'),
    avoidMaterial: document.getElementById('sfz_avoid_material'),
    scores: document.getElementById('sfz_scores'),
    lucky: document.getElementById('sfz_lucky'),
    advice: document.getElementById('sfz_advice'),
    colorsBlock: document.getElementById('sfz_colors_block'),
    avoidColorBlock: document.getElementById('sfz_avoid_color_block'),
    materialsBlock: document.getElementById('sfz_materials_block'),
    scoresBlock: document.getElementById('sfz_scores_block')
};

// 快捷问题：点击填入输入框
document.getElementById('sfz_chips').addEventListener('click', function (sfz_e) {
    const sfz_btn = sfz_e.target.closest('.sfz_chip');
    if (sfz_btn) {
        sfz_el.question.value = sfz_btn.dataset.q;
        sfz_el.question.focus();
    }
});

function sfz_set_status(sfz_text, sfz_is_err) {
    sfz_el.status.textContent = sfz_text || '';
    sfz_el.status.classList.toggle('sfz_err', !!sfz_is_err);
}

function sfz_hex(sfz_c) {
    return '#' + String(sfz_c || 'CCCCCC').replace(/[^0-9a-fA-F]/g, '').padEnd(6, '0').slice(0, 6);
}

function sfz_render(sfz_fortune) {
    // 问候语
    sfz_el.greeting.textContent = sfz_fortune.greeting || '';

    // 幸运色色卡
    sfz_el.swatches.innerHTML = '';
    (sfz_fortune.colors || []).forEach(function (sfz_c) {
        const sfz_card = document.createElement('div');
        sfz_card.className = 'sfz_swatch';
        sfz_card.innerHTML =
            '<div class="sfz_swatch_color" style="background:' + sfz_hex(sfz_c.hex) + '"></div>' +
            '<div class="sfz_swatch_info">' +
            '<div class="sfz_swatch_name">' + (sfz_c.name || '') + ' <small style="color:#8f7fb8">' + sfz_hex(sfz_c.hex) + '</small></div>' +
            '<div class="sfz_swatch_reason">' + (sfz_c.reason || '') + '</div>' +
            '</div>';
        sfz_el.swatches.appendChild(sfz_card);
    });
    sfz_el.colorsBlock.hidden = !(sfz_fortune.colors || []).length;

    // 慎用色
    if (sfz_fortune.avoid_color && sfz_fortune.avoid_color.name) {
        sfz_el.avoidColor.innerHTML =
            '<div class="sfz_avoid_dot" style="background:' + sfz_hex(sfz_fortune.avoid_color.hex) + '"></div>' +
            '<div><div class="sfz_avoid_name">' + sfz_fortune.avoid_color.name + '</div>' +
            '<div class="sfz_avoid_reason">' + (sfz_fortune.avoid_color.reason || '') + '</div></div>';
        sfz_el.avoidColorBlock.hidden = false;
    } else {
        sfz_el.avoidColorBlock.hidden = true;
    }

    // 配饰材质
    sfz_el.materials.innerHTML = '';
    (sfz_fortune.materials || []).forEach(function (sfz_m) {
        const sfz_card = document.createElement('div');
        sfz_card.className = 'sfz_material';
        sfz_card.innerHTML =
            '<div class="sfz_material_name">' + (sfz_m.name || '') + '</div>' +
            '<div class="sfz_material_desc">' + (sfz_m.desc || '') + '</div>';
        sfz_el.materials.appendChild(sfz_card);
    });
    sfz_el.materialsBlock.hidden = !(sfz_fortune.materials || []).length;
    sfz_el.avoidMaterial.textContent = sfz_fortune.avoid_material ? '⚠ ' + sfz_fortune.avoid_material : '';

    // 指数条
    sfz_el.scores.innerHTML = '';
    const sfz_scores = sfz_fortune.scores || {};
    Object.keys(sfz_scores).forEach(function (sfz_key) {
        const sfz_val = Math.max(0, Math.min(100, parseInt(sfz_scores[sfz_key], 10) || 0));
        const sfz_row = document.createElement('div');
        sfz_row.className = 'sfz_score_row';
        sfz_row.innerHTML =
            '<span class="sfz_score_label">' + sfz_key + '</span>' +
            '<div class="sfz_score_track"><div class="sfz_score_fill" data-w="' + sfz_val + '"></div></div>' +
            '<span class="sfz_score_value">' + sfz_val + '</span>';
        sfz_el.scores.appendChild(sfz_row);
    });
    sfz_el.scoresBlock.hidden = !Object.keys(sfz_scores).length;

    // 幸运数字与建议
    sfz_el.lucky.innerHTML = '<div class="sfz_lucky_num">' +
        (sfz_fortune.lucky_number !== undefined && sfz_fortune.lucky_number !== null ? sfz_fortune.lucky_number : '·') +
        '</div><div class="sfz_lucky_label">幸运数字</div>';
    sfz_el.advice.textContent = sfz_fortune.advice || '';

    sfz_el.result.hidden = false;
    // 延迟一帧设置宽度，触发进度条动画
    setTimeout(function () {
        sfz_el.result.querySelectorAll('.sfz_score_fill').forEach(function (sfz_fill) {
            sfz_fill.style.width = sfz_fill.dataset.w + '%';
        });
    }, 30);
}

// 发起测算
sfz_el.askBtn.addEventListener('click', async function () {
    const sfz_question = sfz_el.question.value.trim();
    if (!sfz_question) {
        sfz_set_status('请先输入你的问题，或点击上方快捷问题', true);
        return;
    }

    sfz_el.askBtn.disabled = true;
    sfz_set_status('星语正在观星测算，请稍候……');

    const sfz_payload = {
        question: sfz_question,
        birthday: sfz_el.birthday.value || '',
        zodiac: sfz_el.zodiac.value || ''
    };
    console.log('[sfz_fortune] 发送请求:', sfz_payload);

    try {
        const sfz_res = await fetch('/api/fortune/ask', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sfz_payload)
        });
        const sfz_data = await sfz_res.json();
        console.log('[sfz_fortune] 服务器返回:', sfz_data);

        if (sfz_data.code !== 0) {
            sfz_set_status('测算失败：' + (sfz_data.msg || '未知错误'), true);
            return;
        }

        sfz_set_status('');
        if (sfz_data.data && sfz_data.data.fortune) {
            sfz_render(sfz_data.data.fortune);
        } else if (sfz_data.data && sfz_data.data.raw_reply) {
            // 大模型未按 JSON 返回时降级展示原文
            sfz_el.greeting.textContent = sfz_data.data.raw_reply;
            ['sfz_colors_block', 'sfz_avoid_color_block', 'sfz_materials_block', 'sfz_scores_block'].forEach(function (sfz_id) {
                document.getElementById(sfz_id).hidden = true;
            });
            sfz_el.lucky.innerHTML = '';
            sfz_el.advice.textContent = '';
            sfz_el.avoidMaterial.textContent = '';
            sfz_el.result.hidden = false;
        } else {
            sfz_set_status('返回数据为空', true);
        }
    } catch (sfz_err) {
        console.error('[sfz_fortune] 请求异常:', sfz_err);
        sfz_set_status('网络异常：' + sfz_err.message, true);
    } finally {
        sfz_el.askBtn.disabled = false;
    }
});
