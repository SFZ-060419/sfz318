# 数据库记录（追加写入，仅凭本文件即可完整重建数据库）

-- 时间：2026-11-20 | 创建数据库、科技新闻表并插入 9 条测试数据

CREATE DATABASE IF NOT EXISTS sfz_project DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sfz_project;

CREATE TABLE IF NOT EXISTS sfz_news (
  sfz_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '新闻ID',
  sfz_title VARCHAR(200) NOT NULL COMMENT '新闻标题',
  sfz_summary VARCHAR(500) NOT NULL COMMENT '新闻摘要',
  sfz_source VARCHAR(100) NOT NULL COMMENT '新闻来源',
  sfz_category VARCHAR(50) NOT NULL COMMENT '新闻分类',
  sfz_publish_time DATETIME NOT NULL COMMENT '发布时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='科技新闻表';

INSERT INTO sfz_news (sfz_title, sfz_summary, sfz_source, sfz_category, sfz_publish_time) VALUES
('国产大模型推理成本再降七成，多家云厂商跟进降价', '国内头部AI公司发布新一代推理引擎，通过稀疏激活与算子融合技术，将大模型单位token推理成本降低约70%，多家云厂商宣布同步下调API价格。', '科技日报', '人工智能', '2026-11-18 09:30:00'),
('量子计算新突破：百量子比特纠错试验成功', '研究团队在超导量子计算平台上首次完成百量子比特规模的容错纠错试验，逻辑量子比特错误率降至10^-6量级，为实用化铺平道路。', '新华网', '前沿科技', '2026-11-17 14:00:00'),
('新一代国产GPU正式发布，显存带宽提升2.4倍', '国产GPU新品采用自研架构与Chiplet封装，半精度算力达同价位国际主流产品水平，首批已在国内三家头部云数据中心部署。', '36氪', '硬件芯片', '2026-11-16 10:15:00'),
('6G试验网完成外场测试，峰值速率突破1Tbps', '由高校与运营商联合建设的6G外场试验网完成第一阶段测试，在太赫兹频段实现峰值1.2Tbps、时延低于0.1ms的传输纪录。', '澎湃新闻', '通信技术', '2026-11-15 16:40:00'),
('AI辅助诊断系统进入三甲医院常态化使用', '覆盖肺结节、眼底病变等12个病种的AI辅助诊断系统通过审批，正式进入多家三甲医院日常流程，医生阅片效率平均提升40%。', '人民日报', '人工智能', '2026-11-14 08:20:00'),
('载人登月飞船完成首次无人绕月飞行测试', '新一代载人飞船完成无人绕月飞行并精准着陆，返回舱状态良好，各项技术指标满足载人任务要求，为2030年前载人登月奠定基础。', '央视新闻', '航空航天', '2026-11-13 11:05:00'),
('全固态电池量产线投产，整车续航突破1500公里', '国内首条全固态电池量产产线正式投产，能量密度达500Wh/kg，首批装车车型冬季实测续航突破1500公里，充电时间缩短至12分钟。', '第一财经', '新能源', '2026-11-12 13:30:00'),
('脑机接口临床试验完成首批10例植入', '侵入式脑机接口临床试验完成首批10例植入手术，受试者可通过意念控制光标与机械臂，未出现严重不良反应。', '科技日报', '生物医疗', '2026-11-11 15:50:00'),
('自动驾驶卡车获批在三条高速干线商业化运营', '自动驾驶重卡获准在三条省级高速干线开展商业化运营，全程无安全员接管里程占比达98.7%，单趟运输成本下降约18%。', '财新网', '智能交通', '2026-11-10 09:00:00');

-- 时间：2026-11-20 | 创建图书表（图文列表）并插入 8 条测试数据
-- 说明：封面图片为本项目自带文件（frontend/images/sfz_cover_1.svg ~ sfz_cover_8.svg），
--       重建数据库前请先确保 frontend/images/ 目录下存在这 8 张封面图片

USE sfz_project;

DROP TABLE IF EXISTS sfz_books;

CREATE TABLE IF NOT EXISTS sfz_books (
  sfz_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '图书ID',
  sfz_title VARCHAR(200) NOT NULL COMMENT '书名',
  sfz_author VARCHAR(100) NOT NULL COMMENT '作者',
  sfz_price DECIMAL(10,2) NOT NULL COMMENT '价格',
  sfz_category VARCHAR(50) NOT NULL COMMENT '分类',
  sfz_cover VARCHAR(500) NOT NULL COMMENT '封面图片URL',
  sfz_description VARCHAR(500) NOT NULL COMMENT '图书简介'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='图书表（图文列表）';

INSERT INTO sfz_books (sfz_title, sfz_author, sfz_price, sfz_category, sfz_cover, sfz_description) VALUES
('星际信使', '林远航', 59.80, '科幻小说', 'images/sfz_cover_1.svg', '公元2387年，年轻的星际信使叶蓝驾驶单人飞船穿越猎户臂，为失联四十年的殖民地送达改变人类命运的密信。'),
('山海食记', '陈小满', 45.00, '美食随笔', 'images/sfz_cover_2.svg', '一位美食作家历时三年走访二十座小城，记录菜市场里的吆喝与灶台边的家常味道，写尽中国餐桌上的四季与人情。'),
('量子迷宫', '吴隅', 52.00, '科技悬疑', 'images/sfz_cover_3.svg', '量子计算工程师在调试原型机时发现一段来历不明的代码，牵出一桩横跨十年的实验室谜案，真相藏在叠加态之中。'),
('时间的针脚', '苏青禾', 68.00, '历史小说', 'images/sfz_cover_4.svg', '以民国时期的裁缝铺为舞台，一位普通女工在时代洪流中用针线缝合家国离散的故事，细密针脚里藏着大历史的温度。'),
('云端之上', '许南汐', 49.00, '都市情感', 'images/sfz_cover_5.svg', '两个在大城市打拼的年轻人在天台偶遇，从互不相让的邻居到彼此照亮的人，写尽都市青年的孤独与温柔。'),
('草木人间', '顾青山', 39.80, '自然散文', 'images/sfz_cover_6.svg', '自然写作者深入秦岭腹地，以四季为章节记录草木荣枯与山民日常，是一本让人慢下来的山野观察手记。'),
('密码之下', '孟九', 55.00, '悬疑推理', 'images/sfz_cover_7.svg', '密码学教授收到一封用失传古密码写成的匿名信，随着破译深入，发现写信人竟指向二十年前失踪的同门师兄。'),
('少年与海', '周海生', 36.00, '儿童文学', 'images/sfz_cover_8.svg', '渔村少年阿潮用一只纸船开启梦想航行，在风浪与星光之间学会勇敢与告别，献给每一个心中有海的孩子。');

-- 时间：2026-11-25 | 创建客服常见问题表 sfz_faq 并插入 8 条测试数据

USE sfz_project;

CREATE TABLE IF NOT EXISTS sfz_faq (
  sfz_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '问题ID',
  sfz_question VARCHAR(200) NOT NULL COMMENT '常见问题',
  sfz_answer VARCHAR(1000) NOT NULL COMMENT '标准答案'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='客服常见问题表';

INSERT INTO sfz_faq (sfz_question, sfz_answer) VALUES
('你们的图书是正品吗？', '本店所有图书均从出版社及正规经销商渠道进货，100% 正版正品，支持查验防伪码，请放心购买。'),
('下单后多久发货？', '工作日 16:00 前下单的订单当天发货，之后及节假日的订单顺延至下一个工作日发出，默认快递为中通/圆通。'),
('快递大概几天能到？', '一般地区 2-4 天送达，偏远地区（新疆、西藏等）5-7 天，具体以物流实际更新为准，发货后可在订单页查看物流单号。'),
('收到书破损了怎么办？', '很抱歉给您带来不好的体验！请在签收后 48 小时内联系在线客服并提供破损照片，我们免费补发或全额退款，无需寄回。'),
('可以退换货吗？', '支持 7 天无理由退换，要求图书未拆封塑封、不影响二次销售；质量问题（错印、缺页、破损）不限塑封状态，运费由本店承担。'),
('支持哪些付款方式？', '支持微信支付、支付宝、银行卡以及货到付款（部分省市），大额订单还可使用花呗分期。'),
('有会员或优惠券吗？', '注册即送 10 元新人券，每周五发放 5 元无门槛券；累计消费满 200 元自动升级金牌会员，全场图书再享 95 折。'),
('发票怎么开具？', '下单时在"发票信息"填写抬头即可，支持电子普票和增值税专票，电子发票在发货后 24 小时内发送到您的邮箱。');

/* 2026-11-25 知识库（RAG）模块建表 */
USE sfz_project;
CREATE TABLE IF NOT EXISTS sfz_kb_files (
  sfz_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '文件ID',
  sfz_filename VARCHAR(255) NOT NULL COMMENT '原始文件名',
  sfz_filesize INT NOT NULL DEFAULT 0 COMMENT '文件大小(字节)',
  sfz_filetype VARCHAR(20) NOT NULL COMMENT '文件类型(doc/docx/pptx/pdf/txt/md)',
  sfz_chunk_count INT NOT NULL DEFAULT 0 COMMENT '切分片段数',
  sfz_char_count INT NOT NULL DEFAULT 0 COMMENT '解析出的总字符数',
  sfz_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '上传时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文件表';
CREATE TABLE IF NOT EXISTS sfz_kb_chunks (
  sfz_id INT AUTO_INCREMENT PRIMARY KEY COMMENT '片段ID',
  sfz_file_id INT NOT NULL COMMENT '所属文件ID',
  sfz_seq INT NOT NULL DEFAULT 0 COMMENT '片段序号',
  sfz_content TEXT NOT NULL COMMENT '片段文本内容',
  INDEX idx_sfz_kb_file (sfz_file_id),
  CONSTRAINT fk_sfz_kb_chunk_file FOREIGN KEY (sfz_file_id) REFERENCES sfz_kb_files(sfz_id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='知识库文本片段表';

/* 知识库测试数据：通过接口上传以下 2 个文件自动切块入库（文件在 frontend/files/，页面或 curl 上传即可重建）
   1) 芳卓书屋知识库.docx（443 字，2 片段）  2) 中华美食街招商手册.pptx（562 字，2 片段） */
INSERT INTO sfz_kb_files (sfz_id, sfz_filename, sfz_filesize, sfz_filetype, sfz_chunk_count, sfz_char_count) VALUES
(1, '芳卓书屋知识库.docx', 4074, 'docx', 2, 443),
(2, '中华美食街招商手册.pptx', 4903, 'pptx', 2, 562);
INSERT INTO sfz_kb_chunks (sfz_file_id, sfz_seq, sfz_content) VALUES
(1, 0, '芳卓书屋会员知识库
一、会员制度：注册即成为普通会员；累计消费满 200 元自动升级为金牌会员，全场图书再享 95 折；累计消费满 800 元升级为钻石会员，享 9 折优惠与新书优先购买权。
二、优惠券：注册即送 10 元新人券，满 99 元可用；每周五上午 10 点发放 5 元无门槛券，数量有限先到先得；优惠券有效期 7 天，过期作废。
三、配送范围与运费：全国包邮门槛为满 59 元，未满收取 6 元运费；新疆、西藏等偏远地区满 199 元包邮；同城订单支持次日达。'),
(1, 1, '四、退换货政策：签收后 7 天内支持无理由退换，要求图书未拆塑封；质量问题（缺页、错印、破损）15 天内可退，运费由本店承担；退款在收到退货后 3 个工作日内原路退回。
五、发票说明：支持电子普通发票与增值税专用发票；下单时填写抬头，电子发票在发货后 24 小时内发送至预留邮箱；专票需提供税号与开户信息。
六、客服时间：在线客服服务时间为工作日 9:00-18:00，节假日值班时间为 10:00-16:00。'),
(2, 0, '【第1页】中华美食街招商手册 2026 年版 · 招商部
【第2页】项目概况 中华美食街位于市中心文化广场东侧，总建筑面积 12000 平方米；共设 86 个餐饮摊位与 12 家主题餐厅；日均客流量约 3 万人次，节假日超 5 万。
【第3页】营业时间 美食街每天 10:00-22:00 营业，全年无休；商户需在 9:30 前完成备货，21:30 后可陆续收档。
【第4页】招牌业态 街区五大招牌业态：北京烤鸭、四川麻辣火锅、广东虾饺、兰州牛肉面、长沙臭豆腐；鼓励地方特色小吃与非遗美食入驻。'),
(2, 1, '【第5页】配送服务 美食街自建配送团队，覆盖周边 5 公里，满 50 元免配送费；商户可接入美团、饿了么双平台线上订单。
【第6页】招商政策 摊位租金按季度缴纳：A 类位置 8000 元/月，B 类 6000 元/月，C 类 4500 元/月；新商户首季度享 8 折优惠；保证金 1 万元，合同期满无违约全额退还。
【第7页】入驻流程 入驻流程：提交申请表与证照 -> 资质审核（5 个工作日）-> 实地考察签约 -> 装修验收 -> 试营业 7 天 -> 正式开业。
【第8页】联系方式 招商热线：028-8888-6666；招商邮箱：zhaoshang@meishijie.com；接待地址：美食街服务中心二楼 201 室。');
