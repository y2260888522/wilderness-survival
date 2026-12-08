/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_fs = require('fs');
const yuan_path = require('path');
const yuan_mysql = require('mysql2/promise');

require('dotenv').config({ path: yuan_path.join(__dirname, '..', '.env') });

const yuan_DB_NAME = process.env.DB_NAME || 'wilderness_survival';

async function yuan_main() {
  if (!/^[a-zA-Z0-9_]+$/.test(yuan_DB_NAME)) {
    throw new Error('DB_NAME 只能包含字母、数字和下划线');
  }

  const yuan_connection = await yuan_mysql.createConnection({
    host: process.env.DB_HOST || '127.0.0.1',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
    charset: 'utf8mb4_unicode_ci'
  });

  const yuan_schema = yuan_fs.readFileSync(yuan_path.join(__dirname, '..', 'sql', 'schema.sql'), 'utf8');
  const yuan_seed = yuan_fs.readFileSync(yuan_path.join(__dirname, '..', 'sql', 'seed.sql'), 'utf8');

  await yuan_connection.query(
    `DROP DATABASE IF EXISTS \`${yuan_DB_NAME}\`; CREATE DATABASE \`${yuan_DB_NAME}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`
  );
  await yuan_connection.query(`USE \`${yuan_DB_NAME}\`;`);
  await yuan_connection.query(yuan_schema);
  await yuan_connection.query(yuan_seed);

  const yuan_tables = ['yuan_categories', 'yuan_articles', 'yuan_skills', 'yuan_gear', 'yuan_quiz_questions', 'yuan_tips', 'yuan_kb_files', 'yuan_kb_chunks', 'yuan_users'];
  for (const yuan_table of yuan_tables) {
    const [yuan_rows] = await yuan_connection.query(`SELECT COUNT(*) AS yuan_total FROM \`${yuan_table}\``);
    console.log(`${yuan_table}: ${yuan_rows[0].yuan_total} 条`);
  }

  await yuan_connection.end();
  console.log(`数据库 ${yuan_DB_NAME} 初始化完成`);
}

yuan_main().catch((yuan_error) => {
  console.error('数据库初始化失败:', yuan_error.message);
  process.exit(1);
});
