/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 初始化后台用户表并写入测试账号（可重复执行，不会覆盖已有账号） */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const yuan_users = [
  ['admin', 'admin123', '管理员', 'admin'],
  ['yangchanghong', '123456', '杨长鉷', 'admin'],
  ['yuan001', '123456', '徒步小林', 'user'],
  ['yuan002', '123456', '露营老陈', 'user'],
  ['yuan003', '123456', '山友阿杰', 'user'],
  ['yuan004', '123456', '急救小苏', 'user'],
  ['yuan005', '123456', '装备小周', 'user'],
  ['yuan006', '123456', '求生小何', 'user']
];

const yuan_init = async () => {
  const yuan_pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 5
  });

  await yuan_pool.query(`
    CREATE TABLE IF NOT EXISTS yuan_users (
      yuan_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
      yuan_username VARCHAR(20) NOT NULL COMMENT '登录账号',
      yuan_password VARCHAR(100) NOT NULL COMMENT 'bcrypt 密码哈希',
      yuan_nickname VARCHAR(30) NOT NULL DEFAULT '' COMMENT '昵称',
      yuan_role VARCHAR(20) NOT NULL DEFAULT 'user' COMMENT '角色：admin/user',
      yuan_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
      PRIMARY KEY (yuan_id),
      UNIQUE KEY yuan_uk_username (yuan_username)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='后台用户表'
  `);

  const yuan_values = yuan_users.map(([yuan_username, yuan_password, yuan_nickname, yuan_role]) => [
    yuan_username,
    bcrypt.hashSync(yuan_password, 10),
    yuan_nickname,
    yuan_role
  ]);

  await yuan_pool.query(
    'INSERT IGNORE INTO yuan_users (yuan_username, yuan_password, yuan_nickname, yuan_role) VALUES ?',
    [yuan_values]
  );

  const [yuan_rows] = await yuan_pool.query(
    'SELECT yuan_id, yuan_username, yuan_password, yuan_nickname, yuan_role FROM yuan_users ORDER BY yuan_id'
  );

  console.log(`用户表就绪，共 ${yuan_rows.length} 个账号`);
  yuan_rows.forEach((yuan_row) => {
    console.log(`INSERT INTO yuan_users (yuan_username, yuan_password, yuan_nickname, yuan_role) VALUES ('${yuan_row.yuan_username}', '${yuan_row.yuan_password}', '${yuan_row.yuan_nickname}', '${yuan_row.yuan_role}');`);
  });

  await yuan_pool.end();
};

yuan_init().catch((yuan_error) => {
  console.error('初始化用户表失败：', yuan_error);
  process.exit(1);
});
