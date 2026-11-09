/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_pool = require('../config/db');

async function yuan_findAll(yuan_query = {}) {
  const yuan_conditions = [];
  const yuan_params = [];

  if (yuan_query.category) {
    yuan_conditions.push('yuan_category = ?');
    yuan_params.push(yuan_query.category);
  }

  const yuan_where = yuan_conditions.length ? `WHERE ${yuan_conditions.join(' AND ')}` : '';
  const [yuan_rows] = await yuan_pool.query(
    `SELECT yuan_id, yuan_name, yuan_category, yuan_purpose, yuan_weight, yuan_price, yuan_rating, yuan_image
       FROM yuan_gear
       ${yuan_where}
       ORDER BY yuan_rating DESC, yuan_id ASC`,
    yuan_params
  );
  return yuan_rows;
}

async function yuan_findCategories() {
  const [yuan_rows] = await yuan_pool.query('SELECT DISTINCT yuan_category FROM yuan_gear ORDER BY yuan_category ASC');
  return yuan_rows.map((yuan_row) => yuan_row.yuan_category);
}

async function yuan_countAll() {
  const [yuan_rows] = await yuan_pool.query('SELECT COUNT(*) AS yuan_total FROM yuan_gear');
  return yuan_rows[0].yuan_total;
}

module.exports = { yuan_findAll, yuan_findCategories, yuan_countAll };
