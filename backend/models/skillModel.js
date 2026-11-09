/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_pool = require('../config/db');

async function yuan_findAll(yuan_query = {}) {
  const yuan_conditions = [];
  const yuan_params = [];

  if (yuan_query.difficulty) {
    yuan_conditions.push('s.yuan_difficulty = ?');
    yuan_params.push(yuan_query.difficulty);
  }
  if (yuan_query.categoryId) {
    yuan_conditions.push('s.yuan_category_id = ?');
    yuan_params.push(yuan_query.categoryId);
  }

  const yuan_where = yuan_conditions.length ? `WHERE ${yuan_conditions.join(' AND ')}` : '';
  const [yuan_rows] = await yuan_pool.query(
    `SELECT s.yuan_id, s.yuan_name, s.yuan_difficulty, s.yuan_environment, s.yuan_duration,
            s.yuan_steps, s.yuan_caution,
            c.yuan_name AS yuan_category_name, c.yuan_slug AS yuan_category_slug, c.yuan_icon AS yuan_category_icon
       FROM yuan_skills s
       JOIN yuan_categories c ON c.yuan_id = s.yuan_category_id
       ${yuan_where}
       ORDER BY FIELD(s.yuan_difficulty, '入门', '进阶', '高阶'), s.yuan_id ASC`,
    yuan_params
  );
  return yuan_rows;
}

async function yuan_countAll() {
  const [yuan_rows] = await yuan_pool.query('SELECT COUNT(*) AS yuan_total FROM yuan_skills');
  return yuan_rows[0].yuan_total;
}

module.exports = { yuan_findAll, yuan_countAll };
