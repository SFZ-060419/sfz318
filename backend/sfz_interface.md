# 小芒App 接口记录文件
> 每次创建或修改接口后，须追加接口说明到本文件。
> 统一响应格式：`{ "code": 0, "msg": "...", "data": ... }`，code=0 成功，401 未登录，500 服务异常。
> 基础地址：`http://localhost:8318`

## 公开接口（无需登录）

### GET /api/banners — Banner 列表（接口1）
响应 data 示例：`[{ "id":1, "title":"鹭卓官周小铺·北京站", "sub":"巡演主题周边上线", "img":"images/1.jpg" }]`

### GET /api/products — 商品列表（接口2，支持分类筛选）
- 查询参数：`?category=促销直降`（可选）
- 响应 data 示例：`[{ "id":1, "name":"南波万...冰袖", "price":29, "oldPrice":59, "tag":"促销直降", "stock":120, "emoji":"🧦" }]`

### GET /api/products/:id — 商品详情（接口3）
- 响应 data：单个商品对象；id 不存在时 `{code:1, msg:"商品不存在"}`

### GET /api/products?keyword=xx — 商品搜索（接口4）
- 按商品名模糊匹配

### GET /api/messages — 消息列表（接口5）
### GET /api/cart — 购物车列表（接口6）

## 认证接口

### POST /api/auth/login — 登录（接口7）
- 请求体：`{ "sfz_phone": "13800001111", "sfz_code": "1234" }`
- 校验：11 位手机号 + 4 位验证码格式；成功返回 `{code:0, msg:"登录成功", data:{ token:"sfz_...", phone:"..." }}`
- token 由服务端内存 Map 管理，用于后续管理接口鉴权

### GET /api/auth/me — 当前登录用户信息（需 Bearer token）

## 管理接口（需登录，未登录返回 401 拦截）
请求头：`Authorization: Bearer <token>`（前端 sfz_API 自动携带 localStorage 中的 token）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET    | /api/orders      | 订单列表 |
| POST   | /api/orders      | 新增订单 `{no?, user, amount, status?}`，no 自动生成 |
| PUT    | /api/orders/:id  | 修改订单 |
| DELETE | /api/orders/:id  | 删除订单 |
| GET    | /api/users       | 用户列表 |
| POST   | /api/users       | 新增用户 `{name, level?, orders?, phone?}` |
| PUT    | /api/users/:id   | 修改用户 |
| DELETE | /api/users/:id   | 删除用户 |
| POST   | /api/products    | 新增商品 `{name, price, oldPrice?, tag?, stock?, emoji?}` |
| PUT    | /api/products/:id| 修改商品 |
| DELETE | /api/products/:id| 删除商品 |

### 401 拦截示例
```
GET /api/orders （未带token）
=> HTTP 401 { "code":401, "msg":"未登录或登录已过期", "data":null }
```

## LLM 接口（第三方，前端直连）
- `POST https://api.qnaigc.com/v1/chat/completions`（七牛云 OpenAI 兼容接口）
- 模型：`deepseek/deepseek-v4.1-flash-1214`（付费按Token计费，不限流），Key 配置于 `frontend/js/sfz_ai_config.js`
- 用途：商城首页 AI 智能客服，商品列表注入 system prompt
- 注意：曾用免费模型 qiniu/conatus-free，因 429 全局限流切换为付费模型；前端保留限流自动重试逻辑

## 变更记录
- 2026-12-16：初版，共 7 类后端接口 + 1 个 LLM 第三方接口。
- 2026-12-16：新增根路径 `/` 重定向到商城首页；接口说明补充限流注意事项。
