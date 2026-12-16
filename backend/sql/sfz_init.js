/* ============================================
 * 小芒App仿制项目 - 数据库自动初始化(幂等)
 * 姓名：孙芳卓 | 学号：24002120318 | 时间：2026-12-16 | 大模型：GLM-5.3-Flash
 * 启动时自动: 建库 -> 建表 -> 空表插入测试数据(每表至少8条)
 * 完整SQL见 backend/sfz_database.md
 * ============================================ */
const mysql = require('mysql2/promise');

const DB_NAME = process.env.DB_NAME || 'sfz_xiaomang';

const sfz_tables = {
  sfz_banners: `CREATE TABLE IF NOT EXISTS sfz_banners (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sfz_title VARCHAR(100) NOT NULL COMMENT '标题',
    sfz_sub VARCHAR(100) NOT NULL COMMENT '副标题',
    sfz_img VARCHAR(200) NOT NULL COMMENT '图片路径'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  sfz_products: `CREATE TABLE IF NOT EXISTS sfz_products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sfz_name VARCHAR(200) NOT NULL COMMENT '商品名',
    sfz_price DECIMAL(10,2) NOT NULL COMMENT '现价',
    sfz_old_price DECIMAL(10,2) NOT NULL COMMENT '原价',
    sfz_tag VARCHAR(20) NOT NULL COMMENT '分类标签',
    sfz_stock INT NOT NULL DEFAULT 100 COMMENT '库存',
    sfz_emoji VARCHAR(10) DEFAULT '' COMMENT '图标'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  sfz_messages: `CREATE TABLE IF NOT EXISTS sfz_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sfz_type VARCHAR(20) NOT NULL COMMENT '消息类型',
    sfz_title VARCHAR(50) NOT NULL COMMENT '标题',
    sfz_desc VARCHAR(200) NOT NULL COMMENT '摘要',
    sfz_time VARCHAR(30) DEFAULT '' COMMENT '时间',
    sfz_badge INT DEFAULT 0 COMMENT '未读数',
    sfz_emoji VARCHAR(10) DEFAULT '' COMMENT '图标',
    sfz_color VARCHAR(20) DEFAULT '#fff' COMMENT '底色'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  sfz_cart_items: `CREATE TABLE IF NOT EXISTS sfz_cart_items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sfz_product_id INT NOT NULL COMMENT '商品id',
    sfz_name VARCHAR(200) NOT NULL COMMENT '商品名',
    sfz_price DECIMAL(10,2) NOT NULL COMMENT '单价',
    sfz_old_price DECIMAL(10,2) NOT NULL COMMENT '原价',
    sfz_spec VARCHAR(50) DEFAULT '' COMMENT '规格',
    sfz_qty INT NOT NULL DEFAULT 1 COMMENT '数量',
    sfz_checked TINYINT NOT NULL DEFAULT 0 COMMENT '是否选中',
    sfz_discount VARCHAR(50) DEFAULT '' COMMENT '优惠信息'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  sfz_orders: `CREATE TABLE IF NOT EXISTS sfz_orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sfz_no VARCHAR(30) NOT NULL COMMENT '订单号',
    sfz_user_name VARCHAR(50) NOT NULL COMMENT '买家',
    sfz_amount DECIMAL(10,2) NOT NULL COMMENT '金额',
    sfz_status VARCHAR(20) NOT NULL DEFAULT '待付款' COMMENT '状态',
    sfz_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '下单时间'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`,
  sfz_app_users: `CREATE TABLE IF NOT EXISTS sfz_app_users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    sfz_name VARCHAR(50) NOT NULL COMMENT '昵称',
    sfz_level VARCHAR(10) NOT NULL DEFAULT 'Lv.1' COMMENT '等级',
    sfz_orders_count INT NOT NULL DEFAULT 0 COMMENT '订单数',
    sfz_phone VARCHAR(20) DEFAULT '' COMMENT '手机号'
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`
};

const sfz_seeds = {
  sfz_banners: [
    ['鹭卓官周小铺·北京站', '巡演主题周边上线', 'images/1.jpg'],
    ['《玉簟秋》角色吧唧', '19.9元/抽', 'images/4.jpg'],
    ['披荆斩棘2026', '限定周边发售', 'images/披荆斩棘.jpg'],
    ['乘风2026', '节目官方周边', 'images/乘风破浪.jpg'],
    ['南波万联名上新', 'ROADLATIVE系列现货', 'images/2.jpg'],
    ['芒芒赏·季度大赏', '投票赢签名礼', 'images/3.jpg'],
    ['开学季应援补给', '全场满99减20', 'images/5.jpg'],
    ['会员日狂欢', '积分兑好礼', 'images/1.5.jpg']
  ],
  sfz_products: [
    ['南波万动物塑卡通阔口宽松防晒冰袖', 29, 59, '促销直降', 120, '🧦'],
    ['【文韬/李晋晔同款】南波万×ROADLATIVE项链', 59, 109, '促销直降', 85, '📿'],
    ['【文韬/二姐同款】南波万×DAP粉色手链', 59, 69, '促销直降', 66, '💗'],
    ['【密神8同款】南波万×ROADLATIVE不规则吊坠', 49, 59, '促销直降', 90, '💠'],
    ['南波万印花针织编织吊带小背心', 79, 99, '新品', 40, '👚'],
    ['《玉簟秋》角色吧唧盲盒(随机)', 19.9, 39, '限量', 200, '🎴'],
    ['鹭卓2026巡回演唱会应援毛巾', 39, 59, '周边', 75, '🧣'],
    ['小芒限定盲盒福袋(随机周边)', 29.9, 88, '福袋', 150, '🎁']
  ],
  sfz_messages: [
    ['system', '小芒种草官', '🔥 摩动核威式色拼装敖丙现货开售', '10分钟前', 11, '🌱', '#e6f7ff'],
    ['system', '系统消息', '暂无消息', '', 0, '🔔', '#f0f5ff'],
    ['service', '小芒客服', '[卡片]', '2026-12-10', 0, '🎧', '#f6ffed'],
    ['system', '物流通知', '您的订单XM20261216001已发货', '1小时前', 2, '🚚', '#fff7e6'],
    ['activity', '芒芒赏', '季度大赏投票开启, 快来为爱豆打call', '今天 09:00', 5, '🏆', '#fff1f0'],
    ['activity', '会员福利', '本月会员日积分双倍', '昨天', 0, '👑', '#f9f0ff'],
    ['system', '优惠提醒', '收藏的商品降价啦, 快去看看', '2天前', 3, '💰', '#fffbe6'],
    ['service', '售后进度', '退款已受理, 预计1-3个工作日到账', '3天前', 0, '📋', '#f6ffed']
  ],
  sfz_cart_items: [
    [1, '南波万动物塑卡通阔口宽松防晒冰袖', 29, 59, '', 1, 0, '立减30元'],
    [2, '【文韬/李晋晔同款】南波万×ROADLATIVE', 59, 109, '', 1, 0, '立减50元'],
    [3, '【文韬/二姐同款】南波万×DAP粉色不规则', 59, 69, '36CM', 1, 0, '立减10元'],
    [4, '【密神8同款】南波万×ROADLATIVE不规则', 49, 59, '银色', 1, 0, '立减10元'],
    [5, '南波万印花针织编织吊带小背心', 79, 99, '均码', 1, 0, '新品9折'],
    [6, '《玉簟秋》角色吧唧盲盒(随机)', 19.9, 39, '整盒', 2, 0, '满39减10'],
    [7, '鹭卓2026巡回演唱会应援毛巾', 39, 59, '', 1, 0, '周边直降'],
    [8, '小芒限定盲盒福袋(随机周边)', 29.9, 88, '', 1, 0, '立减30元']
  ],
  sfz_orders: [
    ['XM20261216001', '柠檬之冰', 128, '已发货'],
    ['XM20261216002', '追星少女', 59, '待付款'],
    ['XM20261216003', '南波万铁粉', 238, '已完成'],
    ['XM20261216004', '小芒用户001', 19.9, '待发货'],
    ['XM20261216005', '冰糖雪梨', 88, '已完成'],
    ['XM20261216006', '云端漫步', 45, '已发货'],
    ['XM20261216007', '夏夜微风', 156, '待付款'],
    ['XM20261216008', '柠檬之冰', 29.9, '已完成']
  ],
  sfz_app_users: [
    ['柠檬之冰', 'Lv.3', 12, '13800001111'],
    ['追星少女', 'Lv.5', 48, '13800002222'],
    ['南波万铁粉', 'Lv.7', 126, '13800003333'],
    ['小芒用户001', 'Lv.1', 1, '13800004444'],
    ['冰糖雪梨', 'Lv.2', 6, '13800005555'],
    ['云端漫步', 'Lv.4', 23, '13800006666'],
    ['夏夜微风', 'Lv.6', 67, '13800007777'],
    ['深海月亮', 'Lv.2', 9, '13800008888']
  ]
};

const sfz_columns = {
  sfz_banners: ['sfz_title', 'sfz_sub', 'sfz_img'],
  sfz_products: ['sfz_name', 'sfz_price', 'sfz_old_price', 'sfz_tag', 'sfz_stock', 'sfz_emoji'],
  sfz_messages: ['sfz_type', 'sfz_title', 'sfz_desc', 'sfz_time', 'sfz_badge', 'sfz_emoji', 'sfz_color'],
  sfz_cart_items: ['sfz_product_id', 'sfz_name', 'sfz_price', 'sfz_old_price', 'sfz_spec', 'sfz_qty', 'sfz_checked', 'sfz_discount'],
  sfz_orders: ['sfz_no', 'sfz_user_name', 'sfz_amount', 'sfz_status'],
  sfz_app_users: ['sfz_name', 'sfz_level', 'sfz_orders_count', 'sfz_phone']
};

module.exports = async function sfz_init() {
  // 1. 建库
  const conn0 = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    allowPublicKeyRetrieval: true
  });
  await conn0.query(`CREATE DATABASE IF NOT EXISTS ${DB_NAME} DEFAULT CHARSET utf8mb4`);
  await conn0.end();

  // 2. 建表 + 补种
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: DB_NAME,
    allowPublicKeyRetrieval: true
  });
  for (const [table, ddl] of Object.entries(sfz_tables)) {
    await conn.query(ddl);
    const [rows] = await conn.query(`SELECT COUNT(*) AS c FROM ${table}`);
    if (rows[0].c === 0) {
      const cols = sfz_columns[table];
      const ph = cols.map(() => '?').join(',');
      for (const r of sfz_seeds[table]) {
        await conn.query(`INSERT INTO ${table} (${cols.join(',')}) VALUES (${ph})`, r);
      }
      console.log('[sfz_db] 表', table, '已插入', sfz_seeds[table].length, '条测试数据');
    }
  }
  await conn.end();
  console.log('[sfz_db] 数据库初始化完成:', DB_NAME);
};
