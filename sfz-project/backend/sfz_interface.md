# 接口记录（追加写入）

POST /api/database/connect | POST | 请求参数（JSON body）：`{ "username": "root", "password": "Sfz060419" }` | 响应格式（统一 JSON）：成功 `{"code":0,"msg":"数据库连接成功","data":{"host":"localhost","user":"root","mysql_version":"8.x.xx","time":"2026-11-20T06:00:00.000Z"}}`；失败 `{"code":1,"msg":"数据库连接失败：ER_ACCESS_DENIED_ERROR","data":null}`；参数缺失 `{"code":1,"msg":"请输入用户名和密码","data":null}` | 修改时间：2026-11-20

GET /api/news | GET | 无请求参数（可选：无） | 响应格式（统一 JSON）：成功 `{"code":0,"msg":"查询成功","data":{"total":9,"list":[{"sfz_id":1,"sfz_title":"国产大模型推理成本再降七成，多家云厂商跟进降价","sfz_summary":"国内头部AI公司发布新一代推理引擎...","sfz_source":"科技日报","sfz_category":"人工智能","sfz_publish_time":"2026-11-18T01:30:00.000Z"}]}}`（按发布时间倒序，data.list 为新闻数组）；失败 `{"code":1,"msg":"查询新闻失败：ER_XXX","data":null}` | 修改时间：2026-11-20

GET /api/books | GET | 无请求参数 | 响应格式（统一 JSON）：成功 `{"code":0,"msg":"查询成功","data":{"total":8,"list":[{"sfz_id":1,"sfz_title":"星际信使","sfz_author":"林远航","sfz_price":"59.80","sfz_category":"科幻小说","sfz_cover":"images/sfz_cover_1.svg","sfz_description":"公元2387年，年轻的星际信使叶蓝..."}]}}`（按图书 ID 正序，sfz_cover 为封面图片相对路径）；失败 `{"code":1,"msg":"查询图书失败：ER_XXX","data":null}` | 修改时间：2026-11-20

POST /api/ai/chat | POST | JSON：`{"message":"你好","history":[{"role":"user","content":"上一句"},{"role":"assistant","content":"上一答"}]}`，message 必填（≤2000 字），history 可选（保留最近 10 条多轮上下文） | 响应格式（统一 JSON）：成功 `{"code":0,"msg":"回复成功","data":{"reply":"你好，我是小卓助手...","model":"Qwen/Qwen2.5-7B-Instruct","usage":{"total_tokens":40}}}`；空消息 `{"code":1,"msg":"请输入聊天内容","data":null}`；上游错误 `{"code":1,"msg":"AI 服务返回错误（HTTP xxx）","data":null}` | 修改时间：2026-11-25

GET /api/service/faq | GET | 无请求参数 | 响应格式（统一 JSON）：成功 `{"code":0,"msg":"查询成功","data":{"total":8,"list":[{"sfz_id":1,"sfz_question":"你们的图书是正品吗？","sfz_answer":"本店所有图书均从出版社及正规经销商渠道进货..."}]}}`（按问题 ID 正序）；失败 `{"code":1,"msg":"查询常见问题失败：ER_XXX","data":null}` | 修改时间：2026-11-25

POST /api/service/chat | POST | JSON：`{"message":"书多久能到？","history":[{"role":"user","content":"上一句"},{"role":"assistant","content":"上一答"}]}`，message 必填（≤2000 字），history 可选（保留最近 10 条多轮上下文） | 响应格式（统一 JSON）：成功 `{"code":0,"msg":"回复成功","data":{"reply":"您好，一般地区 2-4 天送达...","model":"Qwen/Qwen2.5-7B-Instruct","usage":{"total_tokens":xxx}}}`（AI 以书店客服人设结合数据库 sfz_faq 知识库回答）；空消息 `{"code":1,"msg":"请输入咨询内容","data":null}`；上游错误 `{"code":1,"msg":"客服服务暂时不可用（HTTP xxx）...","data":null}` | 修改时间：2026-11-25

GET /api/ai/providers | GET | 无请求参数 | 响应格式（统一 JSON）：成功 `{"code":0,"msg":"查询成功","data":{"default":"siliconflow","list":[{"id":"siliconflow","name":"硅基流动"},{"id":"qiniu","name":"七牛"}]}}`（平台配置读取自 .env）；失败 `{"code":1,...}` | 修改时间：2026-11-25

POST /api/ai/chat（改造：中华美食街在线客服 + 多平台） | POST | JSON：`{"message":"你们几点营业？","history":[...],"provider":"siliconflow|qiniu"}`，message 必填，history 可选（最近 10 条），provider 可选（未传用 .env 默认平台） | 响应格式（统一 JSON）：成功 `{"code":0,"msg":"回复成功","data":{"reply":"中华美食街每天 10:00-22:00 营业...","model":"Qwen/Qwen2.5-7B-Instruct","provider":"siliconflow","usage":{...}}}`；system 提示词限定只回答营业时间/招牌菜/配送范围，其他问题礼貌引导留言；平台无效或 key 错误 `{"code":1,"msg":"AI 服务异常：平台 七牛 返回错误（HTTP 401）：Invalid API key","data":null}` | 修改时间：2026-11-25

POST /api/kb/upload | POST | multipart/form-data，字段 sfz_file，支持 doc/docx/ppt/pptx/pdf/txt/md，<=10MB，例：curl -F "sfz_file=@知识库.docx" http://localhost:8318/api/kb/upload | 响应格式（统一 JSON）：成功 {"code":0,"msg":"上传并解析成功","data":{"file_id":5,"filename":"芳卓书屋知识库.docx","chunk_count":2,"char_count":443}}；失败 {"code":1,"msg":"上传失败：仅支持 doc/docx/ppt/pptx/pdf/txt/md 格式","data":null}；中文文件名已做 latin1->UTF-8 重解码修复 | 修改时间：2026-11-25

GET /api/kb/files | GET | 无请求参数 | 响应格式：{"code":0,"msg":"查询成功","data":{"total":2,"list":[{"sfz_id":1,"sfz_filename":"芳卓书屋知识库.docx","sfz_filesize":4074,"sfz_filetype":"docx","sfz_chunk_count":2,"sfz_char_count":443,"sfz_created_at":"..."}]}} | 修改时间：2026-11-25

DELETE /api/kb/files/:id | DELETE | 路径参数 id，例 /api/kb/files/1 | 响应格式：成功 {"code":0,"msg":"删除成功","data":null}（级联删除片段）；失败 {"code":1,"msg":"文件不存在","data":null} | 修改时间：2026-11-25

POST /api/kb/ask | POST | JSON：{"question":"会员等级怎么升级？","provider":"siliconflow|qiniu(可选)"} | 响应格式：{"code":0,"msg":"回答成功","data":{"answer":"满200元可以升级为金牌会员。","model":"Qwen/Qwen2.5-7B-Instruct","provider":"siliconflow","sources":[{"chunk_id":9,"file_id":5}]}}；RAG 流程：关键词重合度检索 top3 片段 -> 拼入 system 提示词 -> 调用大模型；发送/接收的大模型数据均在服务端控制台输出 | 修改时间：2026-11-25

POST /api/vision/describe | POST | multipart/form-data，字段 sfz_image（jpg/jpeg/png/webp/gif，<=5MB），可选 detail（提问侧重点），例：curl -F "sfz_image=@photo.png" http://localhost:8318/api/vision/describe | 响应格式（统一 JSON）：成功 {"code":0,"msg":"识别成功","data":{"description":"这张图片是...（完整描述）","model":"Qwen/Qwen3-VL-8B-Instruct","provider":"siliconflow","usage":{...}}}；失败 {"code":1,"msg":"上传失败：仅支持 jpg/jpeg/png/webp/gif 图片格式","data":null} / {"code":1,"msg":"图片识别失败：...","data":null}；图片转 base64 data URI 发送给硅基流动视觉模型 Qwen/Qwen3-VL-8B-Instruct，发送/接收的大模型数据均在服务端控制台输出 | 修改时间：2026-11-25

POST /api/asr/transcribe | POST | multipart/form-data，字段 sfz_audio（wav/mp3/m4a/aac/ogg/webm/flac，<=15MB），例：curl -F "sfz_audio=@record.wav" http://localhost:8318/api/asr/transcribe | 响应格式（统一 JSON）：成功 {"code":0,"msg":"识别成功","data":{"text":"识别出的文字","model":"Qwen-Audio-3.0-ASR-Flash","provider":"qiniu","duration":null}}；失败 {"code":1,"msg":"ASR 服务返回错误（HTTP 401）：Invalid API key","data":null} / {"code":1,"msg":"上传失败：仅支持 wav/mp3/... 音频格式","data":null}；后端把音频 multipart 转发到七牛 https://api.qnaigc.com/v1/audio/transcriptions（模型 Qwen-Audio-3.0-ASR-Flash，.env 配置），发送/接收的数据在服务端控制台输出 | 修改时间：2026-11-25

POST /api/asr/transcribe（更新：双通道自动降级） | POST | multipart/form-data，字段 sfz_audio，例：curl -F "sfz_audio=@record.wav" http://localhost:8318/api/asr/transcribe | 响应格式：成功 {"code":0,"msg":"识别成功","data":{"text":"...","model":"Qwen-Audio-3.0-ASR-Flash","provider":"七牛","duration":null}}；七牛通道不可用时自动降级硅基流动 {"code":0,"msg":"识别成功（七牛主通道不可用，已自动降级硅基流动）","data":{"text":"...","model":"FunAudioLLM/SenseVoiceSmall","provider":"硅基流动"}}；两通道均失败时 code=1 并附两家错误信息 | 修改时间：2026-11-27

## 每日开运测算（仿测测App）
接口路径：/api/fortune/ask | HTTP 方法：POST | 修改时间：2026-12-04
请求参数（JSON）：{ "question": "今天适合什么颜色的衣服？", "birthday": "2003-05-12"(选填), "zodiac": "金牛座"(选填) }
响应格式：{ "code": 0, "msg": "测算完成", "data": { "fortune": { "greeting": "...", "colors": [{"name":"深蓝","hex":"1e1e2d","reason":"..."}], "avoid_color": {"name":"亮黄","hex":"f5d000","reason":"..."}, "materials": [{"name":"珍珠","desc":"..."}], "avoid_material": "...", "scores": {"综合运势":85,"爱情":78,"事业":88,"健康":90}, "lucky_number": 5, "advice": "..." }, "model": "...", "provider": "..." } }
说明：参数缺失返回 {"code":1,"msg":"请输入你的问题"}；发送/接收大模型的数据输出到服务端控制台
