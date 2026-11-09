/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_mysql = require('mysql2/promise');
const { yuan_success, yuan_fail } = require('../utils/response');

async function yuan_testConnection(yuan_req, yuan_res) {
  const yuan_user = String(yuan_req.body.user || '').trim();
  const yuan_password = typeof yuan_req.body.password === 'string' ? yuan_req.body.password : '';
  const yuan_host = process.env.DB_HOST || '127.0.0.1';
  const yuan_database = process.env.DB_NAME || 'wilderness_survival';

  if (!yuan_user) {
    return yuan_fail(yuan_res, 400, '请输入数据库用户名');
  }

  let yuan_connection = null;
  try {
    yuan_connection = await yuan_mysql.createConnection({
      host: yuan_host,
      port: Number(process.env.DB_PORT) || 3306,
      user: yuan_user,
      password: yuan_password,
      database: yuan_database,
      charset: 'utf8mb4_unicode_ci',
      connectTimeout: 6000
    });

    const [yuan_versionRows] = await yuan_connection.query(
      'SELECT VERSION() AS yuan_version, DATABASE() AS yuan_database'
    );
    const [yuan_tableRows] = await yuan_connection.query('SHOW TABLES');

    const yuan_result = {
      yuan_user,
      yuan_host,
      yuan_database: yuan_versionRows[0].yuan_database,
      yuan_version: yuan_versionRows[0].yuan_version,
      yuan_table_count: yuan_tableRows.length,
      yuan_tables: yuan_tableRows.map((yuan_row) => Object.values(yuan_row)[0])
    };

    console.log(`[数据库测试] 用户 ${yuan_user} 连接成功，库 ${yuan_result.yuan_database}，共 ${yuan_result.yuan_table_count} 张表`);
    yuan_success(yuan_res, yuan_result, '数据库连接成功');
  } catch (yuan_error) {
    const yuan_detail = `${yuan_error.code ? yuan_error.code + ' ' : ''}${yuan_error.message}`;
    console.error(`[数据库测试] 用户 ${yuan_user} 连接失败：${yuan_detail}`);
    return yuan_fail(yuan_res, 500, `数据库连接失败：${yuan_detail}`);
  } finally {
    if (yuan_connection) {
      await yuan_connection.end().catch(() => {});
    }
  }
}

module.exports = { yuan_testConnection };
