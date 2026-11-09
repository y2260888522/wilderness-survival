/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_pool = require('../config/db');

async function yuan_findAll() {
  const [yuan_rows] = await yuan_pool.query(
    'SELECT yuan_id, yuan_title, yuan_content, yuan_scene, yuan_level FROM yuan_tips ORDER BY yuan_id ASC'
  );
  return yuan_rows;
}

async function yuan_countAll() {
  const [yuan_rows] = await yuan_pool.query('SELECT COUNT(*) AS yuan_total FROM yuan_tips');
  return yuan_rows[0].yuan_total;
}

module.exports = { yuan_findAll, yuan_countAll };
