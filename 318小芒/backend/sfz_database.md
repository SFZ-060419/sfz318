# 小芒App 数据库记录文件
> 每次创建或修改数据表后，须追加建表和改表的 SQL 到本文件。
> 数据库凭据存在 backend/.env，不写入本文件。

## 数据库
- 数据库名：`sfz_xiaomang`（服务启动时自动创建）
- 共 6 张表，均以 `sfz_` 前缀命名，字段同样 `sfz_` 前缀

## 建表 SQL

### 1. sfz_banners（商城首页 Banner）
```sql
CREATE TABLE IF NOT EXISTS sfz_banners (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sfz_title VARCHAR(100) NOT NULL COMMENT '标题',
  sfz_sub VARCHAR(100) NOT NULL COMMENT '副标题',
  sfz_img VARCHAR(200) NOT NULL COMMENT '图片路径'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```
测试数据 8 条（种子见 backend/sql/sfz_init.js）。

### 2. sfz_products（商品表）
```sql
CREATE TABLE IF NOT EXISTS sfz_products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sfz_name VARCHAR(200) NOT NULL COMMENT '商品名',
  sfz_price DECIMAL(10,2) NOT NULL COMMENT '现价',
  sfz_old_price DECIMAL(10,2) NOT NULL COMMENT '原价',
  sfz_tag VARCHAR(20) NOT NULL COMMENT '分类标签',
  sfz_stock INT NOT NULL DEFAULT 100 COMMENT '库存',
  sfz_emoji VARCHAR(10) DEFAULT '' COMMENT '图标'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```
测试数据 8 条。

### 3. sfz_messages（消息表）
```sql
CREATE TABLE IF NOT EXISTS sfz_messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sfz_type VARCHAR(20) NOT NULL COMMENT '消息类型',
  sfz_title VARCHAR(50) NOT NULL COMMENT '标题',
  sfz_desc VARCHAR(200) NOT NULL COMMENT '摘要',
  sfz_time VARCHAR(30) DEFAULT '' COMMENT '时间',
  sfz_badge INT DEFAULT 0 COMMENT '未读数',
  sfz_emoji VARCHAR(10) DEFAULT '' COMMENT '图标',
  sfz_color VARCHAR(20) DEFAULT '#fff' COMMENT '底色'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```
测试数据 8 条。

### 4. sfz_cart_items（购物车表）
```sql
CREATE TABLE IF NOT EXISTS sfz_cart_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sfz_product_id INT NOT NULL COMMENT '商品id',
  sfz_name VARCHAR(200) NOT NULL COMMENT '商品名',
  sfz_price DECIMAL(10,2) NOT NULL COMMENT '单价',
  sfz_old_price DECIMAL(10,2) NOT NULL COMMENT '原价',
  sfz_spec VARCHAR(50) DEFAULT '' COMMENT '规格',
  sfz_qty INT NOT NULL DEFAULT 1 COMMENT '数量',
  sfz_checked TINYINT NOT NULL DEFAULT 0 COMMENT '是否选中',
  sfz_discount VARCHAR(50) DEFAULT '' COMMENT '优惠信息'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```
测试数据 8 条。

### 5. sfz_orders（订单表）
```sql
CREATE TABLE IF NOT EXISTS sfz_orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sfz_no VARCHAR(30) NOT NULL COMMENT '订单号',
  sfz_user_name VARCHAR(50) NOT NULL COMMENT '买家',
  sfz_amount DECIMAL(10,2) NOT NULL COMMENT '金额',
  sfz_status VARCHAR(20) NOT NULL DEFAULT '待付款' COMMENT '状态',
  sfz_created_at DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '下单时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```
测试数据 8 条。

### 6. sfz_app_users（用户表）
```sql
CREATE TABLE IF NOT EXISTS sfz_app_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sfz_name VARCHAR(50) NOT NULL COMMENT '昵称',
  sfz_level VARCHAR(10) NOT NULL DEFAULT 'Lv.1' COMMENT '等级',
  sfz_orders_count INT NOT NULL DEFAULT 0 COMMENT '订单数',
  sfz_phone VARCHAR(20) DEFAULT '' COMMENT '手机号'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
```
测试数据 8 条。

## 初始化方式
后端启动（`npm start`）时自动执行建库、建表，空表自动补种测试数据；
也可手动执行上述 SQL 重建。完整种子数据见 `backend/sql/sfz_init.js`。
