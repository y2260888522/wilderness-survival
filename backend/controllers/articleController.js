/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_articleModel = require('../models/articleModel');
const { yuan_success, yuan_fail } = require('../utils/response');

async function yuan_getArticles(yuan_req, yuan_res) {
  const yuan_page = Math.max(1, parseInt(yuan_req.query.page, 10) || 1);
  const yuan_pageSize = Math.min(50, Math.max(1, parseInt(yuan_req.query.pageSize, 10) || 10));
  const yuan_categoryId = parseInt(yuan_req.query.categoryId, 10) || 0;
  const yuan_keyword = (yuan_req.query.keyword || '').trim();
  const yuan_featured = yuan_req.query.featured === '1' || yuan_req.query.featured === 'true';

  const yuan_result = await yuan_articleModel.yuan_findList({
    categoryId: yuan_categoryId,
    keyword: yuan_keyword,
    featured: yuan_featured,
    page: yuan_page,
    pageSize: yuan_pageSize
  });

  yuan_success(yuan_res, {
    list: yuan_result.list,
    total: yuan_result.total,
    page: yuan_page,
    pageSize: yuan_pageSize
  });
}

async function yuan_getArticleDetail(yuan_req, yuan_res) {
  const yuan_id = parseInt(yuan_req.params.id, 10);
  if (!yuan_id) {
    return yuan_fail(yuan_res, 400, '文章 id 不合法');
  }

  const yuan_article = await yuan_articleModel.yuan_findById(yuan_id);
  if (!yuan_article) {
    return yuan_fail(yuan_res, 404, '文章不存在');
  }

  await yuan_articleModel.yuan_incrementReadCount(yuan_id);
  const yuan_related = await yuan_articleModel.yuan_findRelated(yuan_article.yuan_category_id, yuan_id, 3);

  yuan_success(yuan_res, {
    ...yuan_article,
    yuan_read_count: yuan_article.yuan_read_count + 1,
    yuan_related
  });
}

module.exports = { yuan_getArticles, yuan_getArticleDetail };
