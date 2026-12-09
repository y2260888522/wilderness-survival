/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_pool = require('../config/db');

async function yang_findAll(yang_query = {}) {
  const yang_conditions = [];
  const yang_params = [];

  if (yang_query.difficulty) {
    yang_conditions.push('s.yang_difficulty = ?');
    yang_params.push(yang_query.difficulty);
  }
  if (yang_query.categoryId) {
    yang_conditions.push('s.yang_category_id = ?');
    yang_params.push(yang_query.categoryId);
  }

  const yang_where = yang_conditions.length ? `WHERE ${yang_conditions.join(' AND ')}` : '';
  const [yang_rows] = await yang_pool.query(
    `SELECT s.yang_id, s.yang_name, s.yang_difficulty, s.yang_environment, s.yang_duration,
            s.yang_steps, s.yang_caution,
            c.yang_name AS yang_category_name, c.yang_slug AS yang_category_slug, c.yang_icon AS yang_category_icon
       FROM yang_skills s
       JOIN yang_categories c ON c.yang_id = s.yang_category_id
       ${yang_where}
       ORDER BY FIELD(s.yang_difficulty, '入门', '进阶', '高阶'), s.yang_id ASC`,
    yang_params
  );
  return yang_rows;
}

async function yang_countAll() {
  const [yang_rows] = await yang_pool.query('SELECT COUNT(*) AS yang_total FROM yang_skills');
  return yang_rows[0].yang_total;
}

module.exports = { yang_findAll, yang_countAll };
