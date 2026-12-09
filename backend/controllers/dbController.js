/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_mysql = require('mysql2/promise');
const { yang_success, yang_fail } = require('../utils/response');

async function yang_testConnection(yang_req, yang_res) {
  const yang_user = String(yang_req.body.user || '').trim();
  const yang_password = typeof yang_req.body.password === 'string' ? yang_req.body.password : '';
  const yang_host = process.env.DB_HOST || '127.0.0.1';
  const yang_database = process.env.DB_NAME || 'wilderness_survival';

  if (!yang_user) {
    return yang_fail(yang_res, 400, '请输入数据库用户名');
  }

  let yang_connection = null;
  try {
    yang_connection = await yang_mysql.createConnection({
      host: yang_host,
      port: Number(process.env.DB_PORT) || 3306,
      user: yang_user,
      password: yang_password,
      database: yang_database,
      charset: 'utf8mb4_unicode_ci',
      connectTimeout: 6000
    });

    const [yang_versionRows] = await yang_connection.query(
      'SELECT VERSION() AS yang_version, DATABASE() AS yang_database'
    );
    const [yang_tableRows] = await yang_connection.query('SHOW TABLES');

    const yang_result = {
      yang_user,
      yang_host,
      yang_database: yang_versionRows[0].yang_database,
      yang_version: yang_versionRows[0].yang_version,
      yang_table_count: yang_tableRows.length,
      yang_tables: yang_tableRows.map((yang_row) => Object.values(yang_row)[0])
    };

    console.log(`[数据库测试] 用户 ${yang_user} 连接成功，库 ${yang_result.yang_database}，共 ${yang_result.yang_table_count} 张表`);
    yang_success(yang_res, yang_result, '数据库连接成功');
  } catch (yang_error) {
    const yang_detail = `${yang_error.code ? yang_error.code + ' ' : ''}${yang_error.message}`;
    console.error(`[数据库测试] 用户 ${yang_user} 连接失败：${yang_detail}`);
    return yang_fail(yang_res, 500, `数据库连接失败：${yang_detail}`);
  } finally {
    if (yang_connection) {
      await yang_connection.end().catch(() => {});
    }
  }
}

module.exports = { yang_testConnection };
