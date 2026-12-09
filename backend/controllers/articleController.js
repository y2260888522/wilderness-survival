/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_articleModel = require('../models/articleModel');
const { yang_success, yang_fail } = require('../utils/response');

async function yang_getArticles(yang_req, yang_res) {
  const yang_page = Math.max(1, parseInt(yang_req.query.page, 10) || 1);
  const yang_pageSize = Math.min(50, Math.max(1, parseInt(yang_req.query.pageSize, 10) || 10));
  const yang_categoryId = parseInt(yang_req.query.categoryId, 10) || 0;
  const yang_keyword = (yang_req.query.keyword || '').trim();
  const yang_featured = yang_req.query.featured === '1' || yang_req.query.featured === 'true';

  const yang_result = await yang_articleModel.yang_findList({
    categoryId: yang_categoryId,
    keyword: yang_keyword,
    featured: yang_featured,
    page: yang_page,
    pageSize: yang_pageSize
  });

  yang_success(yang_res, {
    list: yang_result.list,
    total: yang_result.total,
    page: yang_page,
    pageSize: yang_pageSize
  });
}

async function yang_getArticleDetail(yang_req, yang_res) {
  const yang_id = parseInt(yang_req.params.id, 10);
  if (!yang_id) {
    return yang_fail(yang_res, 400, '文章 id 不合法');
  }

  const yang_article = await yang_articleModel.yang_findById(yang_id);
  if (!yang_article) {
    return yang_fail(yang_res, 404, '文章不存在');
  }

  await yang_articleModel.yang_incrementReadCount(yang_id);
  const yang_related = await yang_articleModel.yang_findRelated(yang_article.yang_category_id, yang_id, 3);

  yang_success(yang_res, {
    ...yang_article,
    yang_read_count: yang_article.yang_read_count + 1,
    yang_related
  });
}

module.exports = { yang_getArticles, yang_getArticleDetail };
