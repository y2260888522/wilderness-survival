/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_pool = require('../config/db');

async function yang_findAll() {
  const [yang_rows] = await yang_pool.query(
    'SELECT yang_id, yang_title, yang_content, yang_scene, yang_level FROM yang_tips ORDER BY yang_id ASC'
  );
  return yang_rows;
}

async function yang_countAll() {
  const [yang_rows] = await yang_pool.query('SELECT COUNT(*) AS yang_total FROM yang_tips');
  return yang_rows[0].yang_total;
}

module.exports = { yang_findAll, yang_countAll };
