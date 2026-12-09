/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_pool = require('../config/db');

async function yang_findAll() {
  const [yang_rows] = await yang_pool.query(
    'SELECT yang_id, yang_name, yang_slug, yang_icon, yang_description FROM yang_categories ORDER BY yang_sort_order ASC, yang_id ASC'
  );
  return yang_rows;
}

module.exports = { yang_findAll };
