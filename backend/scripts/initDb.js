/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_fs = require('fs');
const yang_path = require('path');
const yang_mysql = require('mysql2/promise');

require('dotenv').config({ path: yang_path.join(__dirname, '..', '.env') });

const yang_DB_NAME = process.env.DB_NAME || 'wilderness_survival';

async function yang_main() {
  if (!/^[a-zA-Z0-9_]+$/.test(yang_DB_NAME)) {
    throw new Error('DB_NAME 只能包含字母、数字和下划线');
  }

  const yang_connection = await yang_mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    charset: 'utf8mb4_unicode_ci'
  });

  const yang_schema = yang_fs.readFileSync(yang_path.join(__dirname, '..', 'sql', 'schema.sql'), 'utf8');
  const yang_seed = yang_fs.readFileSync(yang_path.join(__dirname, '..', 'sql', 'seed.sql'), 'utf8');

  await yang_connection.query(
    `DROP DATABASE IF EXISTS \`${yang_DB_NAME}\`; CREATE DATABASE \`${yang_DB_NAME}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await yang_connection.query(`USE \`${yang_DB_NAME}\`;`);
  await yang_connection.query(yang_schema);
  await yang_connection.query(yang_seed);

  const yang_tables = ['yang_categories', 'yang_articles', 'yang_skills', 'yang_gear', 'yang_quiz_questions', 'yang_tips', 'yang_kb_files', 'yang_kb_chunks', 'yang_users'];
  for (const yang_table of yang_tables) {
    const [yang_rows] = await yang_connection.query(`SELECT COUNT(*) AS yang_total FROM \`${yang_table}\``);
    console.log(`${yang_table}: ${yang_rows[0].yang_total} 条`);
  }

  await yang_connection.end();
  console.log(`数据库 ${yang_DB_NAME} 初始化完成`);
}

yang_main().catch((yang_error) => {
  console.error('数据库初始化失败:', yang_error.message);
  process.exit(1);
});
