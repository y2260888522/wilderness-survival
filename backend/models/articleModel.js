/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_pool = require('../config/db');

async function yuan_findList(yuan_query) {
  const yuan_conditions = [];
  const yuan_params = [];

  if (yuan_query.categoryId) {
    yuan_conditions.push('a.yuan_category_id = ?');
    yuan_params.push(yuan_query.categoryId);
  }
  if (yuan_query.keyword) {
    yuan_conditions.push('(a.yuan_title LIKE ? OR a.yuan_summary LIKE ?)');
    yuan_params.push(`%${yuan_query.keyword}%`, `%${yuan_query.keyword}%`);
  }
  if (yuan_query.featured) {
    yuan_conditions.push('a.yuan_is_featured = 1');
  }

  const yuan_where = yuan_conditions.length ? `WHERE ${yuan_conditions.join(' AND ')}` : '';
  const yuan_offset = (yuan_query.page - 1) * yuan_query.pageSize;

  const [yuan_rows] = await yuan_pool.query(
    `SELECT a.yuan_id, a.yuan_title, a.yuan_summary, a.yuan_cover_image, a.yuan_author,
            a.yuan_read_count, a.yuan_is_featured, a.yuan_published_at,
            c.yuan_name AS yuan_category_name, c.yuan_slug AS yuan_category_slug
       FROM yuan_articles a
       JOIN yuan_categories c ON c.yuan_id = a.yuan_category_id
       ${yuan_where}
       ORDER BY a.yuan_published_at DESC
       LIMIT ? OFFSET ?`,
    [...yuan_params, yuan_query.pageSize, yuan_offset]
  );

  const [yuan_countRows] = await yuan_pool.query(
    `SELECT COUNT(*) AS yuan_total FROM yuan_articles a ${yuan_where}`,
    yuan_params
  );

  return { list: yuan_rows, total: yuan_countRows[0].yuan_total };
}

async function yuan_findById(yuan_id) {
  const [yuan_rows] = await yuan_pool.query(
    `SELECT a.*, c.yuan_name AS yuan_category_name, c.yuan_slug AS yuan_category_slug
       FROM yuan_articles a
       JOIN yuan_categories c ON c.yuan_id = a.yuan_category_id
      WHERE a.yuan_id = ?`,
    [yuan_id]
  );
  return yuan_rows[0] || null;
}

async function yuan_findRelated(yuan_categoryId, yuan_excludeId, yuan_limit) {
  const [yuan_rows] = await yuan_pool.query(
    `SELECT yuan_id, yuan_title, yuan_summary, yuan_cover_image, yuan_read_count, yuan_published_at
       FROM yuan_articles
      WHERE yuan_category_id = ? AND yuan_id <> ?
      ORDER BY yuan_read_count DESC
      LIMIT ?`,
    [yuan_categoryId, yuan_excludeId, yuan_limit]
  );
  return yuan_rows;
}

async function yuan_incrementReadCount(yuan_id) {
  await yuan_pool.query('UPDATE yuan_articles SET yuan_read_count = yuan_read_count + 1 WHERE yuan_id = ?', [yuan_id]);
}

async function yuan_countAll() {
  const [yuan_rows] = await yuan_pool.query('SELECT COUNT(*) AS yuan_total FROM yuan_articles');
  return yuan_rows[0].yuan_total;
}

async function yuan_sumReadCount() {
  const [yuan_rows] = await yuan_pool.query('SELECT COALESCE(SUM(yuan_read_count), 0) AS yuan_total FROM yuan_articles');
  return Number(yuan_rows[0].yuan_total);
}

module.exports = {
  yuan_findList,
  yuan_findById,
  yuan_findRelated,
  yuan_incrementReadCount,
  yuan_countAll,
  yuan_sumReadCount
};
