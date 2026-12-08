/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-12-08 | 大模型：DeepSeek-V4.1-Flash */
/* 后台管理控制器：参数校验 + 统一响应；所有接口均需登录，未登录返回 401 */
const yuan_bcrypt = require('bcryptjs');
const yuan_adminModel = require('../models/adminModel');
const { yuan_success, yuan_fail } = require('../utils/response');

const yuan_USERNAME_RULE = /^[a-zA-Z0-9_]{4,20}$/;
const yuan_PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d_@.#$%^&*!-]{6,20}$/;
const yuan_DIFFICULTY = ['入门', '进阶', '高阶'];
const yuan_ROLE = ['admin', 'user'];

function yuan_paging(yuan_req) {
  const yuan_page = Math.max(1, parseInt(yuan_req.query.page, 10) || 1);
  const yuan_pageSize = Math.min(50, Math.max(1, parseInt(yuan_req.query.pageSize, 10) || 8));
  return { page: yuan_page, pageSize: yuan_pageSize };
}

function yuan_toDateTime(yuan_value) {
  const yuan_text = String(yuan_value || '').trim().replace('T', ' ');
  if (!yuan_text) return null;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(yuan_text)) return `${yuan_text}:00`;
  return yuan_text;
}

function yuan_text(yuan_value, yuan_max) {
  return String(yuan_value == null ? '' : yuan_value).trim().slice(0, yuan_max);
}

/* ---------------- 仪表盘 ---------------- */
async function yuan_getOverview(yuan_req, yuan_res) {
  try {
    const yuan_data = await yuan_adminModel.yuan_overview();
    console.log('[后台] 仪表盘统计：', yuan_data.totals);
    return yuan_success(yuan_res, yuan_data);
  } catch (yuan_error) {
    console.error('[后台] 仪表盘统计失败：', yuan_error);
    return yuan_fail(yuan_res, 500, '获取统计数据失败');
  }
}

async function yuan_getCategories(yuan_req, yuan_res) {
  try {
    const yuan_list = await yuan_adminModel.yuan_listCategories();
    return yuan_success(yuan_res, { list: yuan_list });
  } catch (yuan_error) {
    console.error('[后台] 获取分类失败：', yuan_error);
    return yuan_fail(yuan_res, 500, '获取分类失败');
  }
}

/* ---------------- 文章 ---------------- */
async function yuan_getArticles(yuan_req, yuan_res) {
  const yuan_pageInfo = yuan_paging(yuan_req);
  const yuan_result = await yuan_adminModel.yuan_listArticles({
    ...yuan_pageInfo,
    keyword: yuan_text(yuan_req.query.keyword, 60),
    categoryId: parseInt(yuan_req.query.categoryId, 10) || 0
  });
  return yuan_success(yuan_res, { ...yuan_result, ...yuan_pageInfo });
}

async function yuan_getArticleDetail(yuan_req, yuan_res) {
  const yuan_id = parseInt(yuan_req.params.id, 10);
  if (!yuan_id) return yuan_fail(yuan_res, 400, '文章 id 不合法');

  const yuan_article = await yuan_adminModel.yuan_findArticle(yuan_id);
  if (!yuan_article) return yuan_fail(yuan_res, 404, '文章不存在');
  return yuan_success(yuan_res, { article: yuan_article });
}

function yuan_readArticleBody(yuan_body) {
  return {
    categoryId: parseInt(yuan_body.categoryId, 10) || 0,
    title: yuan_text(yuan_body.title, 120),
    summary: yuan_text(yuan_body.summary, 300),
    content: String(yuan_body.content || '').trim(),
    coverImage: yuan_text(yuan_body.coverImage, 500),
    author: yuan_text(yuan_body.author, 40),
    readCount: Math.max(0, parseInt(yuan_body.readCount, 10) || 0),
    isFeatured: yuan_body.isFeatured === true || yuan_body.isFeatured === 1 || yuan_body.isFeatured === '1',
    publishedAt: yuan_toDateTime(yuan_body.publishedAt)
  };
}

function yuan_checkArticle(yuan_data) {
  if (!yuan_data.categoryId) return '请选择所属分类';
  if (yuan_data.title.length < 2) return '标题至少 2 个字';
  if (!yuan_data.summary) return '请填写摘要';
  if (!yuan_data.content) return '请填写正文内容';
  if (!yuan_data.author) return '请填写作者';
  return '';
}

async function yuan_createArticle(yuan_req, yuan_res) {  const yuan_data = yuan_readArticleBody(yuan_req.body || {});
  const yuan_error = yuan_checkArticle(yuan_data);
  if (yuan_error) return yuan_fail(yuan_res, 400, yuan_error);

  try {
    yuan_data.publishedAt = yuan_data.publishedAt || yuan_toDateTime(new Date().toISOString().slice(0, 16));
    const yuan_id = await yuan_adminModel.yuan_createArticle(yuan_data);
    const yuan_article = await yuan_adminModel.yuan_findArticle(yuan_id);
    console.log('[后台] 新增文章：', { id: yuan_id, title: yuan_data.title });
    return yuan_success(yuan_res, { article: yuan_article }, '新增成功');
  } catch (yuan_dbError) {
    console.error('[后台] 新增文章失败：', yuan_dbError);
    return yuan_fail(yuan_res, 500, '新增失败，请检查分类是否存在');
  }
}

async function yuan_updateArticle(yuan_req, yuan_res) {
  const yuan_id = parseInt(yuan_req.params.id, 10);
  if (!yuan_id) return yuan_fail(yuan_res, 400, '文章 id 不合法');

  const yuan_data = yuan_readArticleBody(yuan_req.body || {});
  const yuan_error = yuan_checkArticle(yuan_data);
  if (yuan_error) return yuan_fail(yuan_res, 400, yuan_error);

  try {
    const yuan_exists = await yuan_adminModel.yuan_findArticle(yuan_id);
    if (!yuan_exists) return yuan_fail(yuan_res, 404, '文章不存在');

    yuan_data.publishedAt = yuan_data.publishedAt || yuan_toDateTime(new Date().toISOString().slice(0, 16));
    await yuan_adminModel.yuan_updateArticle(yuan_id, yuan_data);
    const yuan_article = await yuan_adminModel.yuan_findArticle(yuan_id);
    console.log('[后台] 修改文章：', { id: yuan_id, title: yuan_data.title });
    return yuan_success(yuan_res, { article: yuan_article }, '保存成功');
  } catch (yuan_dbError) {
    console.error('[后台] 修改文章失败：', yuan_dbError);
    return yuan_fail(yuan_res, 500, '保存失败，请检查分类是否存在');
  }
}

async function yuan_deleteArticle(yuan_req, yuan_res) {
  const yuan_id = parseInt(yuan_req.params.id, 10);
  if (!yuan_id) return yuan_fail(yuan_res, 400, '文章 id 不合法');

  try {
    const yuan_affected = await yuan_adminModel.yuan_deleteArticle(yuan_id);
    if (!yuan_affected) return yuan_fail(yuan_res, 404, '文章不存在');
    console.log('[后台] 删除文章：', { id: yuan_id });
    return yuan_success(yuan_res, { id: yuan_id }, '删除成功');
  } catch (yuan_dbError) {
    console.error('[后台] 删除文章失败：', yuan_dbError);
    return yuan_fail(yuan_res, 500, '删除失败，该文章可能已被其他数据引用');
  }
}

/* ---------------- 技能 ---------------- */
async function yuan_getSkills(yuan_req, yuan_res) {
  const yuan_pageInfo = yuan_paging(yuan_req);
  const yuan_difficulty = yuan_text(yuan_req.query.difficulty, 20);
  const yuan_result = await yuan_adminModel.yuan_listSkills({
    ...yuan_pageInfo,
    keyword: yuan_text(yuan_req.query.keyword, 60),
    difficulty: yuan_DIFFICULTY.includes(yuan_difficulty) ? yuan_difficulty : ''
  });
  return yuan_success(yuan_res, { ...yuan_result, ...yuan_pageInfo });
}

function yuan_readSkillBody(yuan_body) {
  return {
    categoryId: parseInt(yuan_body.categoryId, 10) || 0,
    name: yuan_text(yuan_body.name, 80),
    difficulty: yuan_text(yuan_body.difficulty, 20),
    environment: yuan_text(yuan_body.environment, 80),
    duration: yuan_text(yuan_body.duration, 40),
    steps: String(yuan_body.steps || '').trim(),
    caution: yuan_text(yuan_body.caution, 300)
  };
}

function yuan_checkSkill(yuan_data) {
  if (!yuan_data.categoryId) return '请选择所属分类';
  if (!yuan_data.name) return '请填写技能名称';
  if (!yuan_DIFFICULTY.includes(yuan_data.difficulty)) return '难度只能是入门、进阶或高阶';
  if (!yuan_data.environment) return '请填写适用环境';
  if (!yuan_data.duration) return '请填写预计耗时';
  if (!yuan_data.steps) return '请填写操作步骤';
  if (!yuan_data.caution) return '请填写安全提示';
  return '';
}

async function yuan_createSkill(yuan_req, yuan_res) {
  const yuan_data = yuan_readSkillBody(yuan_req.body || {});
  const yuan_error = yuan_checkSkill(yuan_data);
  if (yuan_error) return yuan_fail(yuan_res, 400, yuan_error);

  try {
    const yuan_id = await yuan_adminModel.yuan_createSkill(yuan_data);
    const yuan_skill = await yuan_adminModel.yuan_findSkill(yuan_id);
    console.log('[后台] 新增技能：', { id: yuan_id, name: yuan_data.name });
    return yuan_success(yuan_res, { skill: yuan_skill }, '新增成功');
  } catch (yuan_dbError) {
    console.error('[后台] 新增技能失败：', yuan_dbError);
    return yuan_fail(yuan_res, 500, '新增失败，请检查分类是否存在');
  }
}

async function yuan_updateSkill(yuan_req, yuan_res) {
  const yuan_id = parseInt(yuan_req.params.id, 10);
  if (!yuan_id) return yuan_fail(yuan_res, 400, '技能 id 不合法');

  const yuan_data = yuan_readSkillBody(yuan_req.body || {});
  const yuan_error = yuan_checkSkill(yuan_data);
  if (yuan_error) return yuan_fail(yuan_res, 400, yuan_error);

  try {
    const yuan_exists = await yuan_adminModel.yuan_findSkill(yuan_id);
    if (!yuan_exists) return yuan_fail(yuan_res, 404, '技能不存在');

    await yuan_adminModel.yuan_updateSkill(yuan_id, yuan_data);
    const yuan_skill = await yuan_adminModel.yuan_findSkill(yuan_id);
    console.log('[后台] 修改技能：', { id: yuan_id, name: yuan_data.name });
    return yuan_success(yuan_res, { skill: yuan_skill }, '保存成功');
  } catch (yuan_dbError) {
    console.error('[后台] 修改技能失败：', yuan_dbError);
    return yuan_fail(yuan_res, 500, '保存失败，请检查分类是否存在');
  }
}

async function yuan_deleteSkill(yuan_req, yuan_res) {
  const yuan_id = parseInt(yuan_req.params.id, 10);
  if (!yuan_id) return yuan_fail(yuan_res, 400, '技能 id 不合法');

  try {
    const yuan_affected = await yuan_adminModel.yuan_deleteSkill(yuan_id);
    if (!yuan_affected) return yuan_fail(yuan_res, 404, '技能不存在');
    console.log('[后台] 删除技能：', { id: yuan_id });
    return yuan_success(yuan_res, { id: yuan_id }, '删除成功');
  } catch (yuan_dbError) {
    console.error('[后台] 删除技能失败：', yuan_dbError);
    return yuan_fail(yuan_res, 500, '删除失败');
  }
}

/* ---------------- 用户 ---------------- */
async function yuan_getUsers(yuan_req, yuan_res) {
  const yuan_pageInfo = yuan_paging(yuan_req);
  const yuan_role = yuan_text(yuan_req.query.role, 20);
  const yuan_result = await yuan_adminModel.yuan_listUsers({
    ...yuan_pageInfo,
    keyword: yuan_text(yuan_req.query.keyword, 60),
    role: yuan_ROLE.includes(yuan_role) ? yuan_role : ''
  });
  return yuan_success(yuan_res, { ...yuan_result, ...yuan_pageInfo });
}

async function yuan_createUser(yuan_req, yuan_res) {
  const yuan_username = yuan_text(yuan_req.body.username, 20);
  const yuan_password = String(yuan_req.body.password || '');
  const yuan_nickname = yuan_text(yuan_req.body.nickname, 30);
  const yuan_role = yuan_text(yuan_req.body.role, 20) || 'user';

  if (!yuan_USERNAME_RULE.test(yuan_username)) return yuan_fail(yuan_res, 400, '用户名需为 4-20 位字母、数字或下划线');
  if (!yuan_PASSWORD_RULE.test(yuan_password)) return yuan_fail(yuan_res, 400, '密码需为 6-20 位，且同时包含字母和数字');
  if (!yuan_ROLE.includes(yuan_role)) return yuan_fail(yuan_res, 400, '角色只能是 admin 或 user');

  try {
    const yuan_exists = await yuan_adminModel.yuan_findUserByName(yuan_username);
    if (yuan_exists) return yuan_fail(yuan_res, 409, '该用户名已存在');

    const yuan_hash = await yuan_bcrypt.hash(yuan_password, 10);
    const yuan_id = await yuan_adminModel.yuan_createUser({
      username: yuan_username,
      password: yuan_hash,
      nickname: yuan_nickname || yuan_username,
      role: yuan_role
    });
    const yuan_user = await yuan_adminModel.yuan_findUser(yuan_id);
    console.log('[后台] 新增用户：', { id: yuan_id, username: yuan_username, role: yuan_role });
    return yuan_success(yuan_res, { user: yuan_user }, '新增成功');
  } catch (yuan_dbError) {
    console.error('[后台] 新增用户失败：', yuan_dbError);
    return yuan_fail(yuan_res, 500, '新增失败');
  }
}

async function yuan_updateUser(yuan_req, yuan_res) {
  const yuan_id = parseInt(yuan_req.params.id, 10);
  if (!yuan_id) return yuan_fail(yuan_res, 400, '用户 id 不合法');

  const yuan_nickname = yuan_text(yuan_req.body.nickname, 30);
  const yuan_role = yuan_text(yuan_req.body.role, 20) || 'user';
  const yuan_password = String(yuan_req.body.password || '');

  if (!yuan_ROLE.includes(yuan_role)) return yuan_fail(yuan_res, 400, '角色只能是 admin 或 user');
  if (yuan_password && !yuan_PASSWORD_RULE.test(yuan_password)) {
    return yuan_fail(yuan_res, 400, '新密码需为 6-20 位，且同时包含字母和数字');
  }

  try {
    const yuan_exists = await yuan_adminModel.yuan_findUser(yuan_id);
    if (!yuan_exists) return yuan_fail(yuan_res, 404, '用户不存在');

    const yuan_hash = yuan_password ? await yuan_bcrypt.hash(yuan_password, 10) : '';
    await yuan_adminModel.yuan_updateUser(yuan_id, {
      nickname: yuan_nickname || yuan_exists.yuan_username,
      role: yuan_role,
      password: yuan_hash
    });
    const yuan_user = await yuan_adminModel.yuan_findUser(yuan_id);
    console.log('[后台] 修改用户：', { id: yuan_id, role: yuan_role });
    return yuan_success(yuan_res, { user: yuan_user }, '保存成功');
  } catch (yuan_dbError) {
    console.error('[后台] 修改用户失败：', yuan_dbError);
    return yuan_fail(yuan_res, 500, '保存失败');
  }
}

async function yuan_deleteUser(yuan_req, yuan_res) {
  const yuan_id = parseInt(yuan_req.params.id, 10);
  if (!yuan_id) return yuan_fail(yuan_res, 400, '用户 id 不合法');
  if (yuan_req.yuan_auth && Number(yuan_req.yuan_auth.id) === yuan_id) {
    return yuan_fail(yuan_res, 400, '不能删除当前登录的账号');
  }

  try {
    const yuan_affected = await yuan_adminModel.yuan_deleteUser(yuan_id);
    if (!yuan_affected) return yuan_fail(yuan_res, 404, '用户不存在');
    console.log('[后台] 删除用户：', { id: yuan_id });
    return yuan_success(yuan_res, { id: yuan_id }, '删除成功');
  } catch (yuan_dbError) {
    console.error('[后台] 删除用户失败：', yuan_dbError);
    return yuan_fail(yuan_res, 500, '删除失败');
  }
}

module.exports = {
  yuan_getOverview,
  yuan_getCategories,
  yuan_getArticles,
  yuan_getArticleDetail,
  yuan_createArticle,
  yuan_updateArticle,
  yuan_deleteArticle,
  yuan_getSkills,
  yuan_createSkill,
  yuan_updateSkill,
  yuan_deleteSkill,
  yuan_getUsers,
  yuan_createUser,
  yuan_updateUser,
  yuan_deleteUser
};
