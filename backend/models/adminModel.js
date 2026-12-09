/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-12-08 | 大模型：DeepSeek-V4.1-Flash */
/* 后台管理数据访问：文章、技能、用户三个实体的增删改查与仪表盘统计 */
const yang_pool = require('../config/db');

/* ---------------- 分类 ---------------- */
async function yang_listCategories() {
  const [yang_rows] = await yang_pool.query(
    'SELECT yang_id, yang_name FROM yang_categories ORDER BY yang_sort_order ASC, yang_id ASC'
  );
  return yang_rows;
}

/* ---------------- 文章 ---------------- */
async function yang_listArticles(yang_query) {
  const yang_conditions = [];
  const yang_params = [];

  if (yang_query.keyword) {
    yang_conditions.push('(a.yang_title LIKE ? OR a.yang_summary LIKE ?)');
    yang_params.push(`%${yang_query.keyword}%`, `%${yang_query.keyword}%`);
  }
  if (yang_query.categoryId) {
    yang_conditions.push('a.yang_category_id = ?');
    yang_params.push(yang_query.categoryId);
  }

  const yang_where = yang_conditions.length ? `WHERE ${yang_conditions.join(' AND ')}` : '';
  const yang_offset = (yang_query.page - 1) * yang_query.pageSize;

  const [yang_rows] = await yang_pool.query(
    `SELECT a.yang_id, a.yang_category_id, a.yang_title, a.yang_summary, a.yang_author,
            a.yang_read_count, a.yang_is_featured, a.yang_published_at,
            c.yang_name AS yang_category_name
       FROM yang_articles a
       JOIN yang_categories c ON c.yang_id = a.yang_category_id
       ${yang_where}
       ORDER BY a.yang_id DESC
       LIMIT ? OFFSET ?`,
    [...yang_params, yang_query.pageSize, yang_offset]
  );

  const [yang_countRows] = await yang_pool.query(
    `SELECT COUNT(*) AS yang_total FROM yang_articles a ${yang_where}`,
    yang_params
  );

  return { list: yang_rows, total: yang_countRows[0].yang_total };
}

async function yang_findArticle(yang_id) {
  const [yang_rows] = await yang_pool.query('SELECT * FROM yang_articles WHERE yang_id = ?', [yang_id]);
  return yang_rows[0] || null;
}

async function yang_createArticle(yang_data) {
  const [yang_result] = await yang_pool.query(
    `INSERT INTO yang_articles
       (yang_category_id, yang_title, yang_summary, yang_content, yang_cover_image,
        yang_author, yang_read_count, yang_is_featured, yang_published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      yang_data.categoryId,
      yang_data.title,
      yang_data.summary,
      yang_data.content,
      yang_data.coverImage,
      yang_data.author,
      yang_data.readCount,
      yang_data.isFeatured ? 1 : 0,
      yang_data.publishedAt
    ]
  );
  return yang_result.insertId;
}

async function yang_updateArticle(yang_id, yang_data) {
  const [yang_result] = await yang_pool.query(
    `UPDATE yang_articles SET
       yang_category_id = ?, yang_title = ?, yang_summary = ?, yang_content = ?,
       yang_cover_image = ?, yang_author = ?, yang_read_count = ?,
       yang_is_featured = ?, yang_published_at = ?
     WHERE yang_id = ?`,
    [
      yang_data.categoryId,
      yang_data.title,
      yang_data.summary,
      yang_data.content,
      yang_data.coverImage,
      yang_data.author,
      yang_data.readCount,
      yang_data.isFeatured ? 1 : 0,
      yang_data.publishedAt,
      yang_id
    ]
  );
  return yang_result.affectedRows;
}

async function yang_deleteArticle(yang_id) {
  const [yang_result] = await yang_pool.query('DELETE FROM yang_articles WHERE yang_id = ?', [yang_id]);
  return yang_result.affectedRows;
}

/* ---------------- 技能 ---------------- */
async function yang_listSkills(yang_query) {
  const yang_conditions = [];
  const yang_params = [];

  if (yang_query.keyword) {
    yang_conditions.push('(s.yang_name LIKE ? OR s.yang_environment LIKE ?)');
    yang_params.push(`%${yang_query.keyword}%`, `%${yang_query.keyword}%`);
  }
  if (yang_query.difficulty) {
    yang_conditions.push('s.yang_difficulty = ?');
    yang_params.push(yang_query.difficulty);
  }

  const yang_where = yang_conditions.length ? `WHERE ${yang_conditions.join(' AND ')}` : '';
  const yang_offset = (yang_query.page - 1) * yang_query.pageSize;

  const [yang_rows] = await yang_pool.query(
    `SELECT s.*, c.yang_name AS yang_category_name
       FROM yang_skills s
       JOIN yang_categories c ON c.yang_id = s.yang_category_id
       ${yang_where}
       ORDER BY s.yang_id DESC
       LIMIT ? OFFSET ?`,
    [...yang_params, yang_query.pageSize, yang_offset]
  );

  const [yang_countRows] = await yang_pool.query(
    `SELECT COUNT(*) AS yang_total FROM yang_skills s ${yang_where}`,
    yang_params
  );

  return { list: yang_rows, total: yang_countRows[0].yang_total };
}

async function yang_findSkill(yang_id) {
  const [yang_rows] = await yang_pool.query('SELECT * FROM yang_skills WHERE yang_id = ?', [yang_id]);
  return yang_rows[0] || null;
}

async function yang_createSkill(yang_data) {
  const [yang_result] = await yang_pool.query(
    `INSERT INTO yang_skills
       (yang_category_id, yang_name, yang_difficulty, yang_environment, yang_duration, yang_steps, yang_caution)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      yang_data.categoryId,
      yang_data.name,
      yang_data.difficulty,
      yang_data.environment,
      yang_data.duration,
      yang_data.steps,
      yang_data.caution
    ]
  );
  return yang_result.insertId;
}

async function yang_updateSkill(yang_id, yang_data) {
  const [yang_result] = await yang_pool.query(
    `UPDATE yang_skills SET
       yang_category_id = ?, yang_name = ?, yang_difficulty = ?,
       yang_environment = ?, yang_duration = ?, yang_steps = ?, yang_caution = ?
     WHERE yang_id = ?`,
    [
      yang_data.categoryId,
      yang_data.name,
      yang_data.difficulty,
      yang_data.environment,
      yang_data.duration,
      yang_data.steps,
      yang_data.caution,
      yang_id
    ]
  );
  return yang_result.affectedRows;
}

async function yang_deleteSkill(yang_id) {
  const [yang_result] = await yang_pool.query('DELETE FROM yang_skills WHERE yang_id = ?', [yang_id]);
  return yang_result.affectedRows;
}

/* ---------------- 用户 ---------------- */
async function yang_listUsers(yang_query) {
  const yang_conditions = [];
  const yang_params = [];

  if (yang_query.keyword) {
    yang_conditions.push('(yang_username LIKE ? OR yang_nickname LIKE ?)');
    yang_params.push(`%${yang_query.keyword}%`, `%${yang_query.keyword}%`);
  }
  if (yang_query.role) {
    yang_conditions.push('yang_role = ?');
    yang_params.push(yang_query.role);
  }

  const yang_where = yang_conditions.length ? `WHERE ${yang_conditions.join(' AND ')}` : '';
  const yang_offset = (yang_query.page - 1) * yang_query.pageSize;

  const [yang_rows] = await yang_pool.query(
    `SELECT yang_id, yang_username, yang_nickname, yang_role, yang_created_at
       FROM yang_users
       ${yang_where}
       ORDER BY yang_id DESC
       LIMIT ? OFFSET ?`,
    [...yang_params, yang_query.pageSize, yang_offset]
  );

  const [yang_countRows] = await yang_pool.query(
    `SELECT COUNT(*) AS yang_total FROM yang_users ${yang_where}`,
    yang_params
  );

  return { list: yang_rows, total: yang_countRows[0].yang_total };
}

async function yang_findUser(yang_id) {
  const [yang_rows] = await yang_pool.query(
    'SELECT yang_id, yang_username, yang_nickname, yang_role, yang_created_at FROM yang_users WHERE yang_id = ?',
    [yang_id]
  );
  return yang_rows[0] || null;
}

async function yang_findUserByName(yang_username) {
  const [yang_rows] = await yang_pool.query('SELECT * FROM yang_users WHERE yang_username = ?', [yang_username]);
  return yang_rows[0] || null;
}

async function yang_createUser(yang_data) {
  const [yang_result] = await yang_pool.query(
    `INSERT INTO yang_users (yang_username, yang_password, yang_nickname, yang_role)
     VALUES (?, ?, ?, ?)`,
    [yang_data.username, yang_data.password, yang_data.nickname, yang_data.role]
  );
  return yang_result.insertId;
}

async function yang_updateUser(yang_id, yang_data) {
  const yang_fields = ['yang_nickname = ?', 'yang_role = ?'];
  const yang_params = [yang_data.nickname, yang_data.role];

  if (yang_data.password) {
    yang_fields.push('yang_password = ?');
    yang_params.push(yang_data.password);
  }

  yang_params.push(yang_id);
  const [yang_result] = await yang_pool.query(
    `UPDATE yang_users SET ${yang_fields.join(', ')} WHERE yang_id = ?`,
    yang_params
  );
  return yang_result.affectedRows;
}

async function yang_deleteUser(yang_id) {
  const [yang_result] = await yang_pool.query('DELETE FROM yang_users WHERE yang_id = ?', [yang_id]);
  return yang_result.affectedRows;
}

/* ---------------- 仪表盘统计 ---------------- */
async function yang_overview() {
  const [yang_totals] = await yang_pool.query(
    `SELECT
       (SELECT COUNT(*) FROM yang_articles) AS yang_articles,
       (SELECT COUNT(*) FROM yang_skills) AS yang_skills,
       (SELECT COUNT(*) FROM yang_users) AS yang_users,
       (SELECT COUNT(*) FROM yang_categories) AS yang_categories,
       (SELECT COUNT(*) FROM yang_gear) AS yang_gear,
       (SELECT COALESCE(SUM(yang_read_count), 0) FROM yang_articles) AS yang_reads`
  );

  const [yang_categoryRows] = await yang_pool.query(
    `SELECT c.yang_name AS yang_name, COUNT(a.yang_id) AS yang_count
       FROM yang_categories c
       LEFT JOIN yang_articles a ON a.yang_category_id = c.yang_id
      GROUP BY c.yang_id, c.yang_name
      ORDER BY yang_count DESC, c.yang_sort_order ASC`
  );

  const [yang_difficultyRows] = await yang_pool.query(
    `SELECT yang_difficulty AS yang_name, COUNT(*) AS yang_count
       FROM yang_skills
      GROUP BY yang_difficulty
      ORDER BY yang_count DESC`
  );

  const [yang_topRows] = await yang_pool.query(
    `SELECT yang_title, yang_read_count
       FROM yang_articles
      ORDER BY yang_read_count DESC, yang_id ASC
      LIMIT 5`
  );

  return {
    totals: yang_totals[0],
    categories: yang_categoryRows,
    difficulties: yang_difficultyRows,
    topArticles: yang_topRows
  };
}

module.exports = {
  yang_listCategories,
  yang_listArticles,
  yang_findArticle,
  yang_createArticle,
  yang_updateArticle,
  yang_deleteArticle,
  yang_listSkills,
  yang_findSkill,
  yang_createSkill,
  yang_updateSkill,
  yang_deleteSkill,
  yang_listUsers,
  yang_findUser,
  yang_findUserByName,
  yang_createUser,
  yang_updateUser,
  yang_deleteUser,
  yang_overview
};
