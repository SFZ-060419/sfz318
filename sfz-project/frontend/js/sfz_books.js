/**
 * 姓名：孙芳卓 | 学号：24002120318
 * 时间：2026-11-20 | 大模型：GLM-5.3-Flash
 *
 * 图书图文列表页脚本：GET /api/books 渲染图文列表
 * 服务器返回的数据和错误信息输出到浏览器控制台
 */
(function () {
  'use strict';

  var sfz_list_el = document.getElementById('sfz_books_list');
  var sfz_status_el = document.getElementById('sfz_books_status');

  // 渲染单本图书
  function sfz_render_item(sfz_item) {
    var sfz_li = document.createElement('li');
    sfz_li.className = 'sfz_book_card';
    sfz_li.innerHTML =
      '<img class="sfz_book_cover" alt="封面">' +
      '<div class="sfz_book_info">' +
      '  <div class="sfz_book_head">' +
      '    <span class="sfz_book_name"></span>' +
      '    <span class="sfz_book_tag"></span>' +
      '  </div>' +
      '  <div class="sfz_book_author"></div>' +
      '  <p class="sfz_book_desc"></p>' +
      '  <div class="sfz_book_price"><small>价格</small>¥<span></span></div>' +
      '</div>';
    sfz_li.querySelector('.sfz_book_cover').src = sfz_item.sfz_cover;
    sfz_li.querySelector('.sfz_book_name').textContent = sfz_item.sfz_title;
    sfz_li.querySelector('.sfz_book_tag').textContent = sfz_item.sfz_category;
    sfz_li.querySelector('.sfz_book_author').textContent = '作者：' + sfz_item.sfz_author;
    sfz_li.querySelector('.sfz_book_desc').textContent = sfz_item.sfz_description;
    sfz_li.querySelector('.sfz_book_price span').textContent = Number(sfz_item.sfz_price).toFixed(2);
    return sfz_li;
  }

  // 加载图书列表
  fetch('/api/books')
    .then(function (sfz_response) {
      return sfz_response.json();
    })
    .then(function (sfz_data) {
      console.log('[sfz_books] 接口返回数据:', sfz_data);
      if (sfz_data.code === 0 && sfz_data.data && sfz_data.data.list) {
        sfz_status_el.textContent = '共加载 ' + sfz_data.data.total + ' 本图书';
        sfz_list_el.innerHTML = '';
        sfz_data.data.list.forEach(function (sfz_item) {
          sfz_list_el.appendChild(sfz_render_item(sfz_item));
        });
      } else {
        sfz_status_el.textContent = '✘ ' + (sfz_data.msg || '加载失败');
        sfz_status_el.classList.add('sfz_books_status_error');
      }
    })
    .catch(function (sfz_err) {
      console.error('[sfz_books] 请求失败:', sfz_err);
      sfz_status_el.textContent = '✘ 请求异常：' + sfz_err.message;
      sfz_status_el.classList.add('sfz_books_status_error');
    });
})();
