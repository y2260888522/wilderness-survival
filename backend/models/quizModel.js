/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_pool = require('../config/db');

async function yang_findAll(yang_query = {}) {
  const yang_conditions = [];
  const yang_params = [];

  if (yang_query.category) {
    yang_conditions.push('yang_category = ?');
    yang_params.push(yang_query.category);
  }

  const yang_where = yang_conditions.length ? `WHERE ${yang_conditions.join(' AND ')}` : '';
  const [yang_rows] = await yang_pool.query(
    `SELECT yang_id, yang_category, yang_question, yang_option_a, yang_option_b, yang_option_c,
            yang_option_d, yang_answer, yang_explanation
       FROM yang_quiz_questions
       ${yang_where}
       ORDER BY yang_id ASC`,
    yang_params
  );
  return yang_rows;
}

async function yang_findCategories() {
  const [yang_rows] = await yang_pool.query(
    'SELECT DISTINCT yang_category FROM yang_quiz_questions ORDER BY yang_category ASC'
  );
  return yang_rows.map((yang_row) => yang_row.yang_category);
}

async function yang_countAll() {
  const [yang_rows] = await yang_pool.query('SELECT COUNT(*) AS yang_total FROM yang_quiz_questions');
  return yang_rows[0].yang_total;
}

module.exports = { yang_findAll, yang_findCategories, yang_countAll };
