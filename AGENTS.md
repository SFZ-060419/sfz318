# AGENTS.md — 项目规则（小芒App仿制项目）

> 姓名孙芳卓，学号 24002120318，代码和注释所有命名一律加 sfz_ 前缀（iconfont 官方 icon-* 类名除外）。
> 每个文件开头写：姓名孙芳卓 | 学号24002120318 | 时间 | 大模型GLM-5.3-Flash。
> 每次开发指令记录到 sunfangzhuo_prompt.md：时间 | 提示词全文 | 大模型名称。
> 数据库凭据一律不写入本文件，只存 backend/.env。

## 项目结构（前后端分离）
```
318小芒/
├── frontend/   前端：HTML页面 + css/ + js/ + images/ + font_vwh32m1xcu/
├── backend/    后端：Node.js + Express + MySQL (MVC)
│   ├── server.js        入口，端口 8318，/api/ 前缀，express.static 托管 frontend/
│   ├── config/          数据库连接池（凭据来自 .env）
│   ├── routes/          路由层
│   ├── controllers/     控制器层
│   ├── middleware/      登录鉴权（token，未登录访问管理接口须被拦截）
│   ├── sql/             建库建表+种子数据（自动初始化，幂等）
│   ├── .env             数据库凭据（DB_USER/DB_PASSWORD/DB_HOST/DB_NAME/PORT），加入 .gitignore
│   ├── sfz_interface.md 接口记录文件
│   └── sfz_database.md  数据库记录文件
├── README.md   项目说明
└── .gitignore  排除 node_modules 与 backend/.env
```

## 接口规范
- RESTful，路径以 /api/ 开头，端口 8318
- 统一响应格式：`{ "code": 0, "msg": "成功", "data": ... }`，code=0 成功，401 未登录，500 服务异常
- 接口每次创建或修改后，追加到 backend/sfz_interface.md
- 服务器返回的数据和错误信息输出到浏览器控制台（console.log / console.error）；后端错误输出到终端

## 数据库规范
- 表名及字段命名均以 sfz_ 前缀
- 每张表至少 8 条测试数据
- 每次创建或修改数据表后，追加建表和改表的 SQL 到 backend/sfz_database.md

## 前端规范
- 所有文件名/HTML结构命名加 sfz_ 前缀；iconfont 类名 icon-* 保持官方
- 数据接口统一写在 frontend/js/common.js 的 sfz_API 对象（fetch 直连 /api）
- 禁止使用 CDN 和外部框架，全部原生 HTML/CSS/JS
- LLM 调用配置在 frontend/js/sfz_ai_config.js（七牛云 OpenAI 兼容接口，模型 deepseek/deepseek-v4.1-flash-1214）
