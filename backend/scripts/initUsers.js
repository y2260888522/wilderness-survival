/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 初始化后台用户表并写入测试账号（可重复执行，不会覆盖已有账号） */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

const yang_users = [
  ['admin', 'admin123', '管理员', 'admin'],
  ['yangchanghong', '123456', '杨长鉷', 'admin'],
  ['yuan001', '123456', '徒步小林', 'user'],
  ['yuan002', '123456', '露营老陈', 'user'],
  ['yuan003', '123456', '山友阿杰', 'user'],
  ['yuan004', '123456', '急救小苏', 'user'],
  ['yuan005', '123456', '装备小周', 'user'],
  ['yuan006', '123456', '求生小何', 'user']
];

const yang_init = async () => {
  const yang_pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 5
  });

  await yang_pool.query(`
    CREATE TABLE IF NOT EXISTS yang_users (
      yang_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
      yang_username VARCHAR(20) NOT NULL COMMENT '登录账号',
      yang_password VARCHAR(100) NOT NULL COMMENT 'bcrypt 密码哈希',
      yang_nickname VARCHAR(30) NOT NULL DEFAULT '' COMMENT '昵称',
      yang_role VARCHAR(20) NOT NULL DEFAULT 'user' COMMENT '角色：admin/user',
      yang_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
      PRIMARY KEY (yang_id),
      UNIQUE KEY yang_uk_username (yang_username)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='后台用户表'
  `);

  const yang_values = yang_users.map(([yang_username, yang_password, yang_nickname, yang_role]) => [
    yang_username,
    bcrypt.hashSync(yang_password, 10),
    yang_nickname,
    yang_role
  ]);

  await yang_pool.query(
    'INSERT IGNORE INTO yang_users (yang_username, yang_password, yang_nickname, yang_role) VALUES ?',
    [yang_values]
  );

  const [yang_rows] = await yang_pool.query(
    'SELECT yang_id, yang_username, yang_password, yang_nickname, yang_role FROM yang_users ORDER BY yang_id'
  );

  console.log(`用户表就绪，共 ${yang_rows.length} 个账号`);
  yang_rows.forEach((yang_row) => {
    console.log(`INSERT INTO yang_users (yang_username, yang_password, yang_nickname, yang_role) VALUES ('${yang_row.yang_username}', '${yang_row.yang_password}', '${yang_row.yang_nickname}', '${yang_row.yang_role}');`);
  });

  await yang_pool.end();
};

yang_init().catch((yang_error) => {
  console.error('初始化用户表失败：', yang_error);
  process.exit(1);
});
