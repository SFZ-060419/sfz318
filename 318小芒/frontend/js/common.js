/* ============================================
 * 小芒App仿制项目 - 公共JS
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-11 | 大模型：GLM-5.3-Flash
 * 包含: Mock数据接口(6个)、轮播、Tab切换、购物车等交互
 * ============================================ */

/* ---------- 数据接口 (fetch直连后端 /api, 统一响应格式 {code, msg, data}) ---------- */
const sfz_API = {
  _base: '/api',
  // 请求头: 自动携带登录token(管理接口需要)
  _headers: function () {
    const h = { 'Content-Type': 'application/json' };
    try {
      const u = JSON.parse(localStorage.getItem('sfz_loginUser') || 'null');
      if (u && u.token) h['Authorization'] = 'Bearer ' + u.token;
    } catch (e) {}
    return h;
  },
  _log: function (name, res) {
    if (res.code !== 0) console.error('[sfz_API] ' + name + ' 失败:', res.msg);
    console.log('[sfz_API] ' + name + ' =>', res);
    return res;
  },
  _request: function (path, method, body, name) {
    return fetch(this._base + path, {
      method: method || 'GET',
      headers: this._headers(),
      body: method && method !== 'GET' ? JSON.stringify(body || {}) : undefined
    })
      .then(r => r.json())
      .catch(err => {
        console.error('[sfz_API] ' + (name || path) + ' 网络异常:', err.message);
        return { code: -1, msg: '网络异常, 请确认后端服务已启动', data: null };
      })
      .then(res => this._log(name || path, res));
  },
  // 接口1: 获取商城首页Banner数据
  getBanners: function () { return this._request('/banners', 'GET', null, 'getBanners'); },
  // 接口2: 获取商品列表(支持分类筛选 ?category=)
  getProducts: function (category) {
    return this._request('/products' + (category ? '?category=' + encodeURIComponent(category) : ''), 'GET', null, 'getProducts');
  },
  // 接口3: 获取商品详情(按id)
  getProductDetail: function (id) { return this._request('/products/' + id, 'GET', null, 'getProductDetail'); },
  // 接口4: 搜索商品(按关键词匹配名称 ?keyword=)
  searchProducts: function (keyword) {
    return this._request('/products?keyword=' + encodeURIComponent(keyword || ''), 'GET', null, 'searchProducts');
  },
  // 接口5: 获取消息列表
  getMessages: function () { return this._request('/messages', 'GET', null, 'getMessages'); },
  // 接口6: 获取购物车数据
  getCart: function () { return this._request('/cart', 'GET', null, 'getCart'); },
  // 接口7: 登录(手机号+验证码, 返回token)
  login: function (phone, code) {
    return this._request('/auth/login', 'POST', { sfz_phone: phone, sfz_code: code }, 'login');
  },
  // 管理接口(需登录token, 未登录返回401): 商品/订单/用户 增删改查
  getOrders: function () { return this._request('/orders', 'GET', null, 'getOrders'); },
  addOrder: function (d) { return this._request('/orders', 'POST', d, 'addOrder'); },
  updateOrder: function (id, d) { return this._request('/orders/' + id, 'PUT', d, 'updateOrder'); },
  deleteOrder: function (id) { return this._request('/orders/' + id, 'DELETE', null, 'deleteOrder'); },
  getUsers: function () { return this._request('/users', 'GET', null, 'getUsers'); },
  addUser: function (d) { return this._request('/users', 'POST', d, 'addUser'); },
  updateUser: function (id, d) { return this._request('/users/' + id, 'PUT', d, 'updateUser'); },
  deleteUser: function (id) { return this._request('/users/' + id, 'DELETE', null, 'deleteUser'); },
  addProduct: function (d) { return this._request('/products', 'POST', d, 'addProduct'); },
  updateProduct: function (id, d) { return this._request('/products/' + id, 'PUT', d, 'updateProduct'); },
  deleteProduct: function (id) { return this._request('/products/' + id, 'DELETE', null, 'deleteProduct'); }
};

/* ---------- Toast提示 ---------- */
function sfz_toast(msg) {
  let t = document.querySelector('.sfz_toast');
  if (!t) {
    t = document.createElement('div');
    t.className = 'sfz_toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 1800);
}

/* ---------- Banner轮播 (效果1) ----------
 * 数据格式: {title, sub, img:'图片文件名.jpg', bg:'渐变底色(可选)'}
 * 用法: 把图片放进 images 文件夹, 在 img 字段写文件名即可
 */
function sfz_initBanner(trackSelector, dotsSelector, data) {
  const track = document.querySelector(trackSelector);
  const dotsBox = document.querySelector(dotsSelector);
  if (!track || !data) return;
  let idx = 0;
  // 渲染slides: 优先用<img>标签显示图片, 没有img就用bg渐变
  track.innerHTML = data.map(b => {
    let media = '';
    if (b.img) {
      // 有图片: 用img标签, object-fit:cover自动铺满
      media = `<img src="${b.img}" style="position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover;z-index:0" alt="">`;
    } else if (b.bg) {
      media = `<div style="position:absolute;top:0;left:0;width:100%;height:100%;background:${b.bg};z-index:0"></div>`;
    }
    return `<div class="sfz_banner_slide" style="position:relative;overflow:hidden">
       ${media}
       <div style="position:relative;z-index:1">
         <div style="font-size:18px;font-weight:700;margin-bottom:4px;text-shadow:0 1px 4px rgba(0,0,0,0.5)">${b.title}</div>
         <div style="font-size:13px;opacity:0.9;text-shadow:0 1px 4px rgba(0,0,0,0.5)">${b.sub}  ▶</div>
       </div>
     </div>`;
  }).join('');
  if (dotsBox) {
    dotsBox.innerHTML = data.map((_, i) =>
      `<span class="sfz_banner_dot ${i===0?'active':''}" data-i="${i}"></span>`
    ).join('');
    dotsBox.querySelectorAll('.sfz_banner_dot').forEach(d => {
      d.onclick = () => { idx = +d.dataset.i; go(); };
    });
  }
  function go() {
    track.style.transform = `translateX(-${idx*100}%)`;
    if (dotsBox) {
      dotsBox.querySelectorAll('.sfz_banner_dot').forEach((d,i) => d.classList.toggle('active', i===idx));
    }
  }
  setInterval(() => { idx = (idx+1) % data.length; go(); }, 3500);
}

/* ---------- 横向分类Tab切换 (效果2) ---------- */
function sfz_initCats(selector) {
  document.querySelectorAll(selector).forEach(cat => {
    cat.onclick = () => {
      document.querySelectorAll(selector).forEach(c => c.classList.remove('active'));
      cat.classList.add('active');
      sfz_toast('切换到: ' + cat.textContent.trim());
    };
  });
}

/* ---------- 子Tab切换 (效果3) ---------- */
function sfz_initSubTabs(selector) {
  document.querySelectorAll(selector).forEach(tab => {
    tab.onclick = () => {
      document.querySelectorAll(selector).forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
    };
  });
}

/* ---------- 购物车数量增减 (效果4) ---------- */
function sfz_initSteppers() {
  document.querySelectorAll('.sfz_stepper').forEach(step => {
    const input = step.querySelector('input');
    step.querySelectorAll('button').forEach(btn => {
      btn.onclick = () => {
        let v = parseInt(input.value) || 1;
        if (btn.textContent === '+') v++;
        else if (v > 1) v--;
        input.value = v;
        if (window.sfz_updateCartTotal) window.sfz_updateCartTotal();
      };
    });
  });
}

/* ---------- 复选框 (效果5) ---------- */
function sfz_initCheckboxes() {
  document.querySelectorAll('.sfz_checkbox').forEach(cb => {
    cb.onclick = () => {
      cb.classList.toggle('checked');
      if (window.sfz_updateCartTotal) window.sfz_updateCartTotal();
    };
  });
}

/* ---------- 搜索框聚焦效果 (效果6) ---------- */
function sfz_initSearch() {
  const bar = document.querySelector('.sfz_searchbar');
  if (!bar) return;
  const input = bar.querySelector('input');
  bar.onclick = () => input && input.focus();
  if (input) {
    input.addEventListener('focus', () => bar.style.background = '#e8e8e8');
    input.addEventListener('blur', () => bar.style.background = '#f2f3f5');
  }
}

/* ---------- 页面加载初始化 ---------- */
document.addEventListener('DOMContentLoaded', () => {
  sfz_initSearch();
  sfz_fitBuyBar();
});
window.addEventListener('resize', sfz_fitBuyBar);

/* ---------- 消除结算栏与底部Tab栏之间的缝隙 (sfz_新增) ---------- */
// 结算栏原先写死 bottom:70px, 但底部Tab栏实际高度随设备变化,
// 这里实时测量Tab栏高度, 把结算栏精确贴在Tab栏上沿, 不留缝隙
function sfz_fitBuyBar() {
  const sfz_tabbar = document.querySelector('.sfz_tabbar');
  const sfz_buybar = document.querySelector('.sfz_buy_bar');
  if (!sfz_tabbar || !sfz_buybar) return;
  sfz_buybar.style.bottom = sfz_tabbar.offsetHeight + 'px';
}

/* ---------- 移动端状态栏 (sfz_新增: 时间/刘海/信号/WiFi/电量) ---------- */
// 在 body 最顶部插入仿手机状态栏，所有页面共用
function sfz_initStatusBar() {
  const sfz_bar = document.createElement('div');
  sfz_bar.className = 'sfz_statusbar';
  sfz_bar.innerHTML =
    '<span class="sfz_statusbar_time">1:30</span>' +
    '<span class="sfz_statusbar_island"><i></i></span>' +
    '<span class="sfz_statusbar_right">' +
      // 信号: 四根递增柱
      '<svg width="14" height="10" viewBox="0 0 16 11"><rect x="0" y="7" width="3" height="4" rx="1" fill="#111"/><rect x="4.3" y="5" width="3" height="6" rx="1" fill="#111"/><rect x="8.6" y="2.5" width="3" height="8.5" rx="1" fill="#111"/><rect x="12.9" y="0" width="3" height="11" rx="1" fill="#111"/></svg>' +
      '<span class="sfz_statusbar_sig">11</span>' +
      // WiFi: 三段扇形弧
      '<svg width="13" height="10" viewBox="0 0 15 11"><path d="M7.5 9.2 L9.6 6.8 A3.4 3.4 0 0 0 5.4 6.8 Z" fill="#111"/><path d="M11.2 4.9 A5.9 5.9 0 0 0 3.8 4.9 L5.1 6.4 A4 4 0 0 1 9.9 6.4 Z" fill="#111"/><path d="M13.6 2.4 A9 9 0 0 0 1.4 2.4 L2.7 3.9 A7 7 0 0 1 12.3 3.9 Z" fill="#111"/></svg>' +
      // 电量: 绿色电池+充电闪电(与截图一致)
      '<svg width="22" height="10" viewBox="0 0 25 12"><rect x="0.5" y="0.5" width="21" height="11" rx="3.5" fill="none" stroke="#111" stroke-opacity=".35"/><rect x="2" y="2" width="18" height="8" rx="2" fill="#34c759"/><rect x="22.8" y="3.8" width="1.8" height="4.4" rx="0.9" fill="#111" fill-opacity=".4"/><path d="M12.2 2.2 L8.6 6.6 L11 6.6 L10 9.8 L13.8 5.2 L11.3 5.2 Z" fill="#fff"/></svg>' +
    '</span>';
  document.body.insertBefore(sfz_bar, document.body.firstChild);
}

// 更新状态栏左侧时间为当前时间，格式 h:mm(小时不补零，与手机一致)
function sfz_tickStatusBar() {
  const sfz_now = new Date();
  const sfz_text = sfz_now.getHours() + ':' + String(sfz_now.getMinutes()).padStart(2, '0');
  const sfz_el = document.querySelector('.sfz_statusbar_time');
  if (sfz_el) sfz_el.textContent = sfz_text;
}

sfz_initStatusBar();
sfz_tickStatusBar();
setInterval(sfz_tickStatusBar, 30000);
