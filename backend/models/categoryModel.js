/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_pool = require('../config/db');

async function yuan_findAll() {
  const [yuan_rows] = await yuan_pool.query(
    'SELECT yuan_id, yuan_name, yuan_slug, yuan_icon, yuan_description FROM yuan_categories ORDER BY yuan_sort_order ASC, yuan_id ASC'
  );
  return yuan_rows;
}

module.exports = { yuan_findAll };
