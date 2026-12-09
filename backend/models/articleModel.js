/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_pool = require('../config/db');

async function yang_findList(yang_query) {
  const yang_conditions = [];
  const yang_params = [];

  if (yang_query.categoryId) {
    yang_conditions.push('a.yang_category_id = ?');
    yang_params.push(yang_query.categoryId);
  }
  if (yang_query.keyword) {
    yang_conditions.push('(a.yang_title LIKE ? OR a.yang_summary LIKE ?)');
    yang_params.push(`%${yang_query.keyword}%`, `%${yang_query.keyword}%`);
  }
  if (yang_query.featured) {
    yang_conditions.push('a.yang_is_featured = 1');
  }

  const yang_where = yang_conditions.length ? `WHERE ${yang_conditions.join(' AND ')}` : '';
  const yang_offset = (yang_query.page - 1) * yang_query.pageSize;

  const [yang_rows] = await yang_pool.query(
    `SELECT a.yang_id, a.yang_title, a.yang_summary, a.yang_cover_image, a.yang_author,
            a.yang_read_count, a.yang_is_featured, a.yang_published_at,
            c.yang_name AS yang_category_name, c.yang_slug AS yang_category_slug
       FROM yang_articles a
       JOIN yang_categories c ON c.yang_id = a.yang_category_id
       ${yang_where}
       ORDER BY a.yang_published_at DESC
       LIMIT ? OFFSET ?`,
    [...yang_params, yang_query.pageSize, yang_offset]
  );

  const [yang_countRows] = await yang_pool.query(
    `SELECT COUNT(*) AS yang_total FROM yang_articles a ${yang_where}`,
    yang_params
  );

  return { list: yang_rows, total: yang_countRows[0].yang_total };
}

async function yang_findById(yang_id) {
  const [yang_rows] = await yang_pool.query(
    `SELECT a.*, c.yang_name AS yang_category_name, c.yang_slug AS yang_category_slug
       FROM yang_articles a
       JOIN yang_categories c ON c.yang_id = a.yang_category_id
      WHERE a.yang_id = ?`,
    [yang_id]
  );
  return yang_rows[0] || null;
}

async function yang_findRelated(yang_categoryId, yang_excludeId, yang_limit) {
  const [yang_rows] = await yang_pool.query(
    `SELECT yang_id, yang_title, yang_summary, yang_cover_image, yang_read_count, yang_published_at
       FROM yang_articles
      WHERE yang_category_id = ? AND yang_id <> ?
      ORDER BY yang_read_count DESC
      LIMIT ?`,
    [yang_categoryId, yang_excludeId, yang_limit]
  );
  return yang_rows;
}

async function yang_incrementReadCount(yang_id) {
  await yang_pool.query('UPDATE yang_articles SET yang_read_count = yang_read_count + 1 WHERE yang_id = ?', [yang_id]);
}

async function yang_countAll() {
  const [yang_rows] = await yang_pool.query('SELECT COUNT(*) AS yang_total FROM yang_articles');
  return yang_rows[0].yang_total;
}

async function yang_sumReadCount() {
  const [yang_rows] = await yang_pool.query('SELECT COALESCE(SUM(yang_read_count), 0) AS yang_total FROM yang_articles');
  return Number(yang_rows[0].yang_total);
}

module.exports = {
  yang_findList,
  yang_findById,
  yang_findRelated,
  yang_incrementReadCount,
  yang_countAll,
  yang_sumReadCount
};
