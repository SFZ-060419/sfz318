# 小芒App仿制项目 - 高级网页设计I期末作业

## 项目信息
- 题目: 小芒App移动端网页仿制
- 技术栈: HTML5 + CSS3 + 原生JavaScript (无框架)
- 适配: 移动端 (max-width: 480px 居中, viewport适配)
- 布局前缀: `sfz_` 
- 学号: 24002120318  姓名: 孙芳卓

## 目录结构
```
xiaomang-app/
├── index.html          # 一级页面: 商城首页
├── play.html           # 一级页面: 来玩社区
├── message.html        # 一级页面: 消息中心
├── cart.html           # 一级页面: 购物车
├── profile.html        # 一级页面: 个人中心(我的)
├── category.html       # 二级页面: 分类栏目页
├── detail.html         # 三级页面: 商品详情页
├── admin.html          # 后台管理页: 数据/商品/订单/用户
├── README.md           # 项目说明
├── css/
│   └── common.css      # 公共样式(含图标字体)
├── js/
│   └── common.js       # 公共JS(Mock接口+交互效果)
└── images/             # 图片资源目录
```

## 页面跳转关系
```
index(商城) ──TabBar──> play(来玩) / message(消息) / cart(购物车) / profile(我的)
    │
    ├──点击商品/爱豆──> category.html (二级栏目页)
    │                        │
    │                        └──点击商品──> detail.html (三级详情页)
    │
    └──点击我的右上角设置图标──> admin.html (后台管理)
```

## 图标字体
使用图片中提供的iconfont class名, 以本地SVG data-URI实现:
- `.icon-gouwuchekong` 购物车空
- `.icon-shequ-jihuo`   社区激活
- `.icon-wode`          我的
- `.icon-shangcheng`    商城
- `.icon-a-xiaoxiaoxiguanli` 消息管理
- 另有 `.icon-sousuo` `.icon-fanhui` `.icon-shezhi` 等辅助图标

## JavaScript交互效果 (共15个)
1. **Banner轮播** - 自动轮播+指示点点击切换 (index)
2. **横向分类Tab切换** - 选中态切换+Toast提示 (index)
3. **购物车数量增减** - stepper按钮动态修改数量并实时计算总价 (cart)
4. **复选框全选/单选** - 购物车商品选中状态联动 (cart)
5. **搜索框聚焦效果** - 聚焦/失焦背景色变化 (所有页面)
6. **Toast轻提示** - 操作反馈弹窗
7. **后台面板切换** - 数据概览/商品/订单/用户Tab切换 (admin)
8. **规格选择** - 商品详情页规格选中态切换 (detail)
9. **商品关键词搜索** - 输入实时调用搜索接口过滤商品 (idol)
10. **canvas图形验证码** - 随机字符+干扰线噪点+点击刷新+校验 (登录)
11. **短信验证码倒计时** - 60秒重发倒计时+按钮禁用 (登录)
12. **登录状态保持/退出登录** - localStorage跨页保持+一键退出 (登录/我的)
13. **后台增删改查+搜索分页** - 弹窗表单+删除确认+关键词过滤+分页 (admin)
14. **仪表盘canvas图表** - 柱状图+环形图由接口真实数据驱动 (admin)
15. **AI智能客服多轮对话** - LLM接口+商品数据注入+上下文记忆 (index)

## 后端接口 (共18个, Express + MySQL, 统一返回{code,msg,data})
1. `POST /api/auth/login` - 登录(签发token) / `GET /api/auth/me` - 当前用户
2. `GET /api/banners` - Banner轮播数据
3. `GET /api/products` - 商品列表(?category=筛选 / ?keyword=搜索)
4. `GET /api/products/:id` - 商品详情
5. `POST /api/products` / `PUT /:id` / `DELETE /:id` - 商品增删改(需登录)
6. `GET /api/cart` - 购物车(价格实时关联商品表)
7. `GET/POST/PUT/DELETE /api/orders` - 订单管理
8. `GET/POST/PUT/DELETE /api/users` - 用户管理
9. `GET /api/messages` - 消息列表

## 安装运行
```
cd backend
npm install     # 首次
npm start       # 启动后端(端口8318, 需本地MySQL, 配置见 backend/.env)
```
浏览器打开 `http://localhost:8318` 即为商城首页。

## Git提交历史(示例)
```
git init
git add .
git commit -m "feat: 初始化小芒App项目, 创建8个页面骨架"
git commit -m "feat: 完成商城首页Banner轮播和分类Tab"
git commit -m "feat: 完成购物车数量联动和全选功能"
git commit -m "feat: 完成商品详情页和规格选择"
git commit -m "feat: 完成后台管理面板切换和数据表格"
git commit -m "docs: 添加README项目说明"
git remote add origin <你的Git仓库地址>
git push -u origin main
```
在当前项目根目录创建 AGENTS.md，写入以下规则。

## 项目结构与技术栈
- 前端：frontend/ 目录
  - 原生 HTML、CSS、JavaScript，禁止使用任何第三方库、框架、CDN 链接
  - 目录结构：frontend/ 下建 css/、js/、fonts/、images/ 子目录；
    fonts/ 存放 iconfont 图标文件（如果有）
- 后端：backend/ 目录，Node.js + Express，RESTful+MVC 风格，
  所有接口以 /api/ 为前缀，端口固定为 8318
- 使用 express.static 托管 frontend/ 静态资源目录。
- 后端通过 cors 中间件开放全部跨域访问，本配置仅用于课程作业。
- 后端依赖安装：预先将 npm 源切换为国内镜像：
  npm config set registry https://registry.npmmirror.com
- 后端依赖安装： npm i 包名
- 数据库：MySQL（用户名 root、密码：Sfz060419）
- 数据库凭据写入 backend/.env（变量名：DB_USER、DB_PASSWORD、DB_HOST、DB_NAME），
  不得出现在代码或 AGENTS.md 中；.env 同时加入 .gitignore
- 根据后端的要求自行建立和修改数据库表，每张表建立后，插入至少 8 条有真实业务意义的测试数据

## 命名与注释
- CSS 类名、JS 变量名、JS 函数名、数据库表名（及字段相关命名）
  一律以 sfz_ 开头
- 每个文件头部包含注释块：
  姓名：孙芳卓 | 学号：24002120318 |
  时间：yyyy-mm-dd | 大模型：{本次使用的大模型名称}

## 记录文件（一律追加写入，禁止覆盖已有内容）
- sunfangzhuo_prompt.md（项目根目录）：每次向 AI 发出开发指令后，
  追加记录：时间 | 提示词全文 | 大模型名称
- backend/sfz_interface.md：每次创建或修改接口后，追加：
  接口路径 | HTTP 方法 | 请求参数（含示例）|
  响应格式（含 JSON 示例）| 修改时间
- backend/sfz_database.md：每次建表、改表或插入数据后，
  按执行顺序追加对应 SQL 语句（含测试数据的 INSERT），
  要求仅凭此文件即可在新机器上完整重建数据库
- 统一 JSON 响应格式：{ "code": 0, "msg": "提示信息", "data": {...} }，
  code=0 表示成功，非 0 表示失败


## 前端约定
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）；
- 新建 HTML 页面后，在 frontend/index.html 中追加超链接入口；
  文件名包含 detail 的页面除外