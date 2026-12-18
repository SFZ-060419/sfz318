/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-20 | 大模型：GLM-5.3-Flash
 *
 * 科技新闻列表页脚本：GET /api/news 渲染列表
 * 服务器返回的数据和错误信息输出到浏览器控制台
 */
(function () {
  'use strict';

  var sfz_list_el = document.getElementById('sfz_news_list');
  var sfz_status_el = document.getElementById('sfz_news_status');

  // 补零
  function sfz_pad(sfz_n) {
    return sfz_n < 10 ? '0' + sfz_n : '' + sfz_n;
  }

  // 格式化发布时间
  function sfz_format_time(sfz_str) {
    var sfz_d = new Date(sfz_str);
    if (isNaN(sfz_d.getTime())) return sfz_str;
    return sfz_d.getFullYear() + '-' + sfz_pad(sfz_d.getMonth() + 1) + '-' +
      sfz_pad(sfz_d.getDate()) + ' ' + sfz_pad(sfz_d.getHours()) + ':' + sfz_pad(sfz_d.getMinutes());
  }

  // 渲染单条新闻
  function sfz_render_item(sfz_item) {
    var sfz_li = document.createElement('li');
    sfz_li.className = 'sfz_news_item';
    sfz_li.innerHTML =
      '<h3 class="sfz_news_item_title"></h3>' +
      '<div class="sfz_news_meta">' +
      '  <span class="sfz_news_tag"></span>' +
      '  <span class="sfz_news_source"></span>' +
      '  <span class="sfz_news_time"></span>' +
      '</div>' +
      '<p class="sfz_news_summary"></p>';
    sfz_li.querySelector('.sfz_news_item_title').textContent = sfz_item.sfz_title;
    sfz_li.querySelector('.sfz_news_tag').textContent = sfz_item.sfz_category;
    sfz_li.querySelector('.sfz_news_source').textContent = '来源：' + sfz_item.sfz_source;
    sfz_li.querySelector('.sfz_news_time').textContent = sfz_format_time(sfz_item.sfz_publish_time);
    sfz_li.querySelector('.sfz_news_summary').textContent = sfz_item.sfz_summary;
    return sfz_li;
  }

  // 加载新闻列表
  fetch('/api/news')
    .then(function (sfz_response) {
      return sfz_response.json();
    })
    .then(function (sfz_data) {
      console.log('[sfz_news] 接口返回数据:', sfz_data);
      if (sfz_data.code === 0 && sfz_data.data && sfz_data.data.list) {
        sfz_status_el.textContent = '共加载 ' + sfz_data.data.total + ' 条新闻';
        sfz_list_el.innerHTML = '';
        sfz_data.data.list.forEach(function (sfz_item) {
          sfz_list_el.appendChild(sfz_render_item(sfz_item));
        });
      } else {
        sfz_status_el.textContent = '✘ ' + (sfz_data.msg || '加载失败');
        sfz_status_el.classList.add('sfz_news_status_error');
      }
    })
    .catch(function (sfz_err) {
      console.error('[sfz_news] 请求失败:', sfz_err);
      sfz_status_el.textContent = '✘ 请求异常：' + sfz_err.message;
      sfz_status_el.classList.add('sfz_news_status_error');
    });
})();
