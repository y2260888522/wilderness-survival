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
    `SELECT yuan_id, yuan_category, yuan_question, yuan_option_a, yuan_option_b, yuan_option_c,
            yuan_option_d, yuan_answer, yuan_explanation
       FROM yuan_quiz_questions
       ${yuan_where}
       ORDER BY yuan_id ASC`,
    yuan_params
  );
  return yuan_rows;
}

async function yuan_findCategories() {
  const [yuan_rows] = await yuan_pool.query(
    'SELECT DISTINCT yuan_category FROM yuan_quiz_questions ORDER BY yuan_category ASC'
  );
  return yuan_rows.map((yuan_row) => yuan_row.yuan_category);
}

async function yuan_countAll() {
  const [yuan_rows] = await yuan_pool.query('SELECT COUNT(*) AS yuan_total FROM yuan_quiz_questions');
  return yuan_rows[0].yuan_total;
}

module.exports = { yuan_findAll, yuan_findCategories, yuan_countAll };
