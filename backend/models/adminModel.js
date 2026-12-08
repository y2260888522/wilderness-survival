/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-12-08 | 大模型：DeepSeek-V4.1-Flash */
/* 后台管理数据访问：文章、技能、用户三个实体的增删改查与仪表盘统计 */
const yuan_pool = require('../config/db');

/* ---------------- 分类 ---------------- */
async function yuan_listCategories() {
  const [yuan_rows] = await yuan_pool.query(
    'SELECT yuan_id, yuan_name FROM yuan_categories ORDER BY yuan_sort_order ASC, yuan_id ASC'
  );
  return yuan_rows;
}

/* ---------------- 文章 ---------------- */
async function yuan_listArticles(yuan_query) {
  const yuan_conditions = [];
  const yuan_params = [];

  if (yuan_query.keyword) {
    yuan_conditions.push('(a.yuan_title LIKE ? OR a.yuan_summary LIKE ?)');
    yuan_params.push(`%${yuan_query.keyword}%`, `%${yuan_query.keyword}%`);
  }
  if (yuan_query.categoryId) {
    yuan_conditions.push('a.yuan_category_id = ?');
    yuan_params.push(yuan_query.categoryId);
  }

  const yuan_where = yuan_conditions.length ? `WHERE ${yuan_conditions.join(' AND ')}` : '';
  const yuan_offset = (yuan_query.page - 1) * yuan_query.pageSize;

  const [yuan_rows] = await yuan_pool.query(
    `SELECT a.yuan_id, a.yuan_category_id, a.yuan_title, a.yuan_summary, a.yuan_author,
            a.yuan_read_count, a.yuan_is_featured, a.yuan_published_at,
            c.yuan_name AS yuan_category_name
       FROM yuan_articles a
       JOIN yuan_categories c ON c.yuan_id = a.yuan_category_id
       ${yuan_where}
       ORDER BY a.yuan_id DESC
       LIMIT ? OFFSET ?`,
    [...yuan_params, yuan_query.pageSize, yuan_offset]
  );

  const [yuan_countRows] = await yuan_pool.query(
    `SELECT COUNT(*) AS yuan_total FROM yuan_articles a ${yuan_where}`,
    yuan_params
  );

  return { list: yuan_rows, total: yuan_countRows[0].yuan_total };
}

async function yuan_findArticle(yuan_id) {
  const [yuan_rows] = await yuan_pool.query('SELECT * FROM yuan_articles WHERE yuan_id = ?', [yuan_id]);
  return yuan_rows[0] || null;
}

async function yuan_createArticle(yuan_data) {
  const [yuan_result] = await yuan_pool.query(
    `INSERT INTO yuan_articles
       (yuan_category_id, yuan_title, yuan_summary, yuan_content, yuan_cover_image,
        yuan_author, yuan_read_count, yuan_is_featured, yuan_published_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      yuan_data.categoryId,
      yuan_data.title,
      yuan_data.summary,
      yuan_data.content,
      yuan_data.coverImage,
      yuan_data.author,
      yuan_data.readCount,
      yuan_data.isFeatured ? 1 : 0,
      yuan_data.publishedAt
    ]
  );
  return yuan_result.insertId;
}

async function yuan_updateArticle(yuan_id, yuan_data) {
  const [yuan_result] = await yuan_pool.query(
    `UPDATE yuan_articles SET
       yuan_category_id = ?, yuan_title = ?, yuan_summary = ?, yuan_content = ?,
       yuan_cover_image = ?, yuan_author = ?, yuan_read_count = ?,
       yuan_is_featured = ?, yuan_published_at = ?
     WHERE yuan_id = ?`,
    [
      yuan_data.categoryId,
      yuan_data.title,
      yuan_data.summary,
      yuan_data.content,
      yuan_data.coverImage,
      yuan_data.author,
      yuan_data.readCount,
      yuan_data.isFeatured ? 1 : 0,
      yuan_data.publishedAt,
      yuan_id
    ]
  );
  return yuan_result.affectedRows;
}

async function yuan_deleteArticle(yuan_id) {
  const [yuan_result] = await yuan_pool.query('DELETE FROM yuan_articles WHERE yuan_id = ?', [yuan_id]);
  return yuan_result.affectedRows;
}

/* ---------------- 技能 ---------------- */
async function yuan_listSkills(yuan_query) {
  const yuan_conditions = [];
  const yuan_params = [];

  if (yuan_query.keyword) {
    yuan_conditions.push('(s.yuan_name LIKE ? OR s.yuan_environment LIKE ?)');
    yuan_params.push(`%${yuan_query.keyword}%`, `%${yuan_query.keyword}%`);
  }
  if (yuan_query.difficulty) {
    yuan_conditions.push('s.yuan_difficulty = ?');
    yuan_params.push(yuan_query.difficulty);
  }

  const yuan_where = yuan_conditions.length ? `WHERE ${yuan_conditions.join(' AND ')}` : '';
  const yuan_offset = (yuan_query.page - 1) * yuan_query.pageSize;

  const [yuan_rows] = await yuan_pool.query(
    `SELECT s.*, c.yuan_name AS yuan_category_name
       FROM yuan_skills s
       JOIN yuan_categories c ON c.yuan_id = s.yuan_category_id
       ${yuan_where}
       ORDER BY s.yuan_id DESC
       LIMIT ? OFFSET ?`,
    [...yuan_params, yuan_query.pageSize, yuan_offset]
  );

  const [yuan_countRows] = await yuan_pool.query(
    `SELECT COUNT(*) AS yuan_total FROM yuan_skills s ${yuan_where}`,
    yuan_params
  );

  return { list: yuan_rows, total: yuan_countRows[0].yuan_total };
}

async function yuan_findSkill(yuan_id) {
  const [yuan_rows] = await yuan_pool.query('SELECT * FROM yuan_skills WHERE yuan_id = ?', [yuan_id]);
  return yuan_rows[0] || null;
}

async function yuan_createSkill(yuan_data) {
  const [yuan_result] = await yuan_pool.query(
    `INSERT INTO yuan_skills
       (yuan_category_id, yuan_name, yuan_difficulty, yuan_environment, yuan_duration, yuan_steps, yuan_caution)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      yuan_data.categoryId,
      yuan_data.name,
      yuan_data.difficulty,
      yuan_data.environment,
      yuan_data.duration,
      yuan_data.steps,
      yuan_data.caution
    ]
  );
  return yuan_result.insertId;
}

async function yuan_updateSkill(yuan_id, yuan_data) {
  const [yuan_result] = await yuan_pool.query(
    `UPDATE yuan_skills SET
       yuan_category_id = ?, yuan_name = ?, yuan_difficulty = ?,
       yuan_environment = ?, yuan_duration = ?, yuan_steps = ?, yuan_caution = ?
     WHERE yuan_id = ?`,
    [
      yuan_data.categoryId,
      yuan_data.name,
      yuan_data.difficulty,
      yuan_data.environment,
      yuan_data.duration,
      yuan_data.steps,
      yuan_data.caution,
      yuan_id
    ]
  );
  return yuan_result.affectedRows;
}

async function yuan_deleteSkill(yuan_id) {
  const [yuan_result] = await yuan_pool.query('DELETE FROM yuan_skills WHERE yuan_id = ?', [yuan_id]);
  return yuan_result.affectedRows;
}

/* ---------------- 用户 ---------------- */
async function yuan_listUsers(yuan_query) {
  const yuan_conditions = [];
  const yuan_params = [];

  if (yuan_query.keyword) {
    yuan_conditions.push('(yuan_username LIKE ? OR yuan_nickname LIKE ?)');
    yuan_params.push(`%${yuan_query.keyword}%`, `%${yuan_query.keyword}%`);
  }
  if (yuan_query.role) {
    yuan_conditions.push('yuan_role = ?');
    yuan_params.push(yuan_query.role);
  }

  const yuan_where = yuan_conditions.length ? `WHERE ${yuan_conditions.join(' AND ')}` : '';
  const yuan_offset = (yuan_query.page - 1) * yuan_query.pageSize;

  const [yuan_rows] = await yuan_pool.query(
    `SELECT yuan_id, yuan_username, yuan_nickname, yuan_role, yuan_created_at
       FROM yuan_users
       ${yuan_where}
       ORDER BY yuan_id DESC
       LIMIT ? OFFSET ?`,
    [...yuan_params, yuan_query.pageSize, yuan_offset]
  );

  const [yuan_countRows] = await yuan_pool.query(
    `SELECT COUNT(*) AS yuan_total FROM yuan_users ${yuan_where}`,
    yuan_params
  );

  return { list: yuan_rows, total: yuan_countRows[0].yuan_total };
}

async function yuan_findUser(yuan_id) {
  const [yuan_rows] = await yuan_pool.query(
    'SELECT yuan_id, yuan_username, yuan_nickname, yuan_role, yuan_created_at FROM yuan_users WHERE yuan_id = ?',
    [yuan_id]
  );
  return yuan_rows[0] || null;
}

async function yuan_findUserByName(yuan_username) {
  const [yuan_rows] = await yuan_pool.query('SELECT * FROM yuan_users WHERE yuan_username = ?', [yuan_username]);
  return yuan_rows[0] || null;
}

async function yuan_createUser(yuan_data) {
  const [yuan_result] = await yuan_pool.query(
    `INSERT INTO yuan_users (yuan_username, yuan_password, yuan_nickname, yuan_role)
     VALUES (?, ?, ?, ?)`,
    [yuan_data.username, yuan_data.password, yuan_data.nickname, yuan_data.role]
  );
  return yuan_result.insertId;
}

async function yuan_updateUser(yuan_id, yuan_data) {
  const yuan_fields = ['yuan_nickname = ?', 'yuan_role = ?'];
  const yuan_params = [yuan_data.nickname, yuan_data.role];

  if (yuan_data.password) {
    yuan_fields.push('yuan_password = ?');
    yuan_params.push(yuan_data.password);
  }

  yuan_params.push(yuan_id);
  const [yuan_result] = await yuan_pool.query(
    `UPDATE yuan_users SET ${yuan_fields.join(', ')} WHERE yuan_id = ?`,
    yuan_params
  );
  return yuan_result.affectedRows;
}

async function yuan_deleteUser(yuan_id) {
  const [yuan_result] = await yuan_pool.query('DELETE FROM yuan_users WHERE yuan_id = ?', [yuan_id]);
  return yuan_result.affectedRows;
}

/* ---------------- 仪表盘统计 ---------------- */
async function yuan_overview() {
  const [yuan_totals] = await yuan_pool.query(
    `SELECT
       (SELECT COUNT(*) FROM yuan_articles) AS yuan_articles,
       (SELECT COUNT(*) FROM yuan_skills) AS yuan_skills,
       (SELECT COUNT(*) FROM yuan_users) AS yuan_users,
       (SELECT COUNT(*) FROM yuan_categories) AS yuan_categories,
       (SELECT COUNT(*) FROM yuan_gear) AS yuan_gear,
       (SELECT COALESCE(SUM(yuan_read_count), 0) FROM yuan_articles) AS yuan_reads`
  );

  const [yuan_categoryRows] = await yuan_pool.query(
    `SELECT c.yuan_name AS yuan_name, COUNT(a.yuan_id) AS yuan_count
       FROM yuan_categories c
       LEFT JOIN yuan_articles a ON a.yuan_category_id = c.yuan_id
      GROUP BY c.yuan_id, c.yuan_name
      ORDER BY yuan_count DESC, c.yuan_sort_order ASC`
  );

  const [yuan_difficultyRows] = await yuan_pool.query(
    `SELECT yuan_difficulty AS yuan_name, COUNT(*) AS yuan_count
       FROM yuan_skills
      GROUP BY yuan_difficulty
      ORDER BY yuan_count DESC`
  );

  const [yuan_topRows] = await yuan_pool.query(
    `SELECT yuan_title, yuan_read_count
       FROM yuan_articles
      ORDER BY yuan_read_count DESC, yuan_id ASC
      LIMIT 5`
  );

  return {
    totals: yuan_totals[0],
    categories: yuan_categoryRows,
    difficulties: yuan_difficultyRows,
    topArticles: yuan_topRows
  };
}

module.exports = {
  yuan_listCategories,
  yuan_listArticles,
  yuan_findArticle,
  yuan_createArticle,
  yuan_updateArticle,
  yuan_deleteArticle,
  yuan_listSkills,
  yuan_findSkill,
  yuan_createSkill,
  yuan_updateSkill,
  yuan_deleteSkill,
  yuan_listUsers,
  yuan_findUser,
  yuan_findUserByName,
  yuan_createUser,
  yuan_updateUser,
  yuan_deleteUser,
  yuan_overview
};
