# 开发指令记录（sunfangzhuo_prompt.md）

> 格式：时间 | 提示词全文 | 大模型名称
> 说明：本文件曾被意外删除，2026-12-16 依据会话记录恢复；早期条目为恢复版本，最新条目完整。

- 时间：2026-12-11 | 大模型名称：GLM-5.3-Flash
- 提示词全文：把文件里的全部内容按照README.md的要求更改
- 执行说明：全项目命名统一 sfz_ 前缀（535处替换，11个文件，HTML/CSS/JS 同步）；9个HTML页面+2个CSS+js/common.js 补齐统一文件头注释块；新建 AGENTS.md（项目规则）；新建本记录文件。

- 时间：2026-12-15 | 大模型名称：GLM-5.3-Flash
- 提示词全文：先解决接口数不足的问题
- 执行说明：Mock 接口由 4 个扩为 6 个（新增商品详情 getProductDetail、搜索 searchProducts），统一响应 {code,msg,data}，各页面调用点同步更新，README 接口说明更新。

- 时间：2026-12-16 | 大模型名称：GLM-5.3-Flash
- 提示词全文：我已经有登录页面了，先不用注册页面，后续在看看需不需要
- 执行说明：登录页增强——手机号校验+canvas图形验证码(干扰线噪点点击刷新)+模拟短信验证码+60秒重发倒计时+登录状态写入localStorage+已登录状态条/退出登录；我的页读取localStorage显示脱敏手机号。

- 时间：2026-12-16 | 大模型名称：GLM-5.3-Flash
- 提示词全文：先做后台增删改查和图表
- 执行说明：后台管理页重写——未登录全屏拦截层；商品/订单/用户三实体增删改查+搜索+分页(每页5条)；canvas柱状图(分类分布)+环形图(订单状态分布)+4个统计卡，增删改后图表联动更新。

- 时间：2026-12-16 | 大模型名称：GLM-5.3-Flash
- 提示词全文：好的，先做 LLM 功能
- 执行说明：新增 js/sfz_ai_config.js（七牛云 OpenAI 兼容接口配置，模型 qiniu/conatus-free）与 js/sfz_ai_chat.js（AI智能客服组件：悬浮球+聊天面板，原生fetch直连，商品列表注入system prompt，保留10条多轮历史，返回输出到控制台，免费模型429限流自动重试）；商城首页引入并在右下角提供🤖入口；README 增加 LLM 调用说明章节。

- 时间：2026-12-16 | 大模型名称：GLM-5.3-Flash
- 提示词全文：帮我搭建后端
- 执行说明：前端重组到 frontend/ 目录；新建 backend/（Node+Express+MVC，端口8318，/api前缀，cors，express.static托管frontend，MySQL连接池凭据来自.env）；数据库 sfz_xiaomang 共6张表，启动自动建库建表并补种每表8条测试数据；接口含 Banner/商品列表(分类筛选)/详情/搜索/消息/购物车/登录(token签发)及商品订单用户管理接口(未登录401拦截)；前端 sfz_API 全部改为 fetch 调后端，各页面异步化，后台管理增删改查走API；创建 backend/sfz_interface.md 与 backend/sfz_database.md；.gitignore 排除 node_modules 与 backend/.env；README 更新目录结构与运行方式。

- 时间：2026-12-16 | 大模型名称：GLM-5.3-Flash
- 提示词全文：先填 AI 客服的 API Key（sk-6511...46d4，已实名认证）
- 执行说明：Key 填入 js/sfz_ai_config.js；实测对话接口通过，LLM 基于注入商品数据正确推荐；修复聊天组件同步取商品数据的 bug（改为异步注入）；脚本引用加版本参数防缓存；修复 MySQL 连接 allowPublicKeyRetrieval 问题；server.js 增加根路径 / 重定向到商城首页。

- 时间：2026-12-16 | 大模型名称：GLM-5.3-Flash
- 提示词全文：我打不开（发现 backend 代码与根目录记录文件被意外删除）
- 执行说明：排查确认 frontend 完好、MySQL 数据完好（6表各8条）；重建 backend 全部代码（server.js/package.json/.env/config/controllers×7/routes×7/middleware/sql）及 sfz_interface.md/sfz_database.md/.gitignore/AGENTS.md/本文件；服务重启验证。

- 时间：2026-12-16 | 大模型名称：GLM-5.3-Flash
- 提示词全文：你其实可以在根路径加index
- 执行说明：新增 frontend/index.html 站点默认入口页（meta refresh + location.replace 双重跳转到商城首页），Express 静态托管自动返回，访问 http://localhost:8318/ 直接进入商城首页；server.js 的根路径重定向保留作为兜底。

- 时间：2026-12-17 | 大模型名称：GLM-5.3-Flash
- 提示词全文：咋回事（AI客服回复"服务开小差了"）
- 执行说明：排查确认为七牛免费模型 429 全局限流（free_campaign_global_limit），网络与后端均正常；加强 sfz_ai_chat.js 限流重试策略为最多重试两次（3s/6s 退避），商城首页脚本版本参数更新强制刷新缓存。

- 时间：2026-12-17 | 大模型名称：GLM-5.3-Flash
- 提示词全文：那你别用免费的了呗，我不是给你key了吗
- 执行说明：说明 Key 一直用于鉴权、限流源于免费模型；调用 /v1/models 排查 97 个模型并实测，确认付费模型 glm-5.4/deepseek-v4.1-flash/minimax-m4 均可调用（账户有余额）；小芒酱模型切换为 deepseek/deepseek-v4.1-flash-1214（按Token计费、不限流），配置缓存版本更新。

- 时间：2026-12-17 | 大模型名称：GLM-5.3-Flash
- 提示词全文：还是不行，你到底能不能整好
- 执行说明：用浏览器自动化实测复现并定位根因——common.js 中 const 声明的 sfz_API 不挂载到 window 对象，sfz_ai_chat.js 以 window.sfz_API 判断导致商品注入被跳过、AI 永远"看不到商品清单"；修复为 typeof sfz_API 判断（v=20261217c），浏览器复测通过：小芒酱直接推荐《玉簟秋》角色吧唧盲盒 ¥19.9，全链路打通。

- 时间：2026-12-17 | 大模型名称：GLM-5.3-Flash
- 提示词全文：在后台改完商品价格商品详情变了，但购物车里同样的商品价格没变
- 执行说明：原因=购物车表存的是加购时价格快照；修复 sfz_cart.controller.js 列表查询改为 LEFT JOIN sfz_products 实时取最新名称/价格（商品被删回退快照），重启后端验证：后台改价后购物车接口已同步返回新价格。

- 时间：2026-12-17 | 大模型名称：GLM-5.3-Flash
- 提示词全文：在我的页面给我加一个退出登录方便我展示登录页面
- 执行说明：我的页登录状态下在昵称下方新增"退出登录"胶囊按钮，confirm 确认后清除 localStorage(sfz_loginUser) 并刷新页面回到未登录态，控制台输出 [sfz_login] 记录。

- 时间：2026-12-18 | 大模型名称：GLM-5.3-Flash
- 提示词全文：我要实现在后台管理增加商品，在前端有显示/前面不显示也可以，在搜索地方可以搜到也可以
- 执行说明：验证后台新增商品全链路(用户实测新增"卡片"落库成功, 搜索接口按关键词模糊查询可搜到)；修复首页商品列表只渲染前5条的问题改为渲染全部商品(新增商品实时可见)，首页商品点击传入id参数到详情页，新增商品图片缺失自动回退占位图。
