/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-12-08 | 大模型：DeepSeek-V4.1-Flash */
/* 后台管理控制器：参数校验 + 统一响应；所有接口均需登录，未登录返回 401 */
const yang_bcrypt = require('bcryptjs');
const yang_adminModel = require('../models/adminModel');
const { yang_success, yang_fail } = require('../utils/response');

const yang_USERNAME_RULE = /^[a-zA-Z0-9_]{4,20}$/;
const yang_PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d_@.#$%^&*!-]{6,20}$/;
const yang_DIFFICULTY = ['入门', '进阶', '高阶'];
const yang_ROLE = ['admin', 'user'];

function yang_paging(yang_req) {
  const yang_page = Math.max(1, parseInt(yang_req.query.page, 10) || 1);
  const yang_pageSize = Math.min(50, Math.max(1, parseInt(yang_req.query.pageSize, 10) || 8));
  return { page: yang_page, pageSize: yang_pageSize };
}

function yang_toDateTime(yang_value) {
  const yang_text = String(yang_value || '').trim().replace('T', ' ');
  if (!yang_text) return null;
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(yang_text)) return `${yang_text}:00`;
  return yang_text;
}

function yang_text(yang_value, yang_max) {
  return String(yang_value == null ? '' : yang_value).trim().slice(0, yang_max);
}

/* ---------------- 仪表盘 ---------------- */
async function yang_getOverview(yang_req, yang_res) {
  try {
    const yang_data = await yang_adminModel.yang_overview();
    console.log('[后台] 仪表盘统计：', yang_data.totals);
    return yang_success(yang_res, yang_data);
  } catch (yang_error) {
    console.error('[后台] 仪表盘统计失败：', yang_error);
    return yang_fail(yang_res, 500, '获取统计数据失败');
  }
}

async function yang_getCategories(yang_req, yang_res) {
  try {
    const yang_list = await yang_adminModel.yang_listCategories();
    return yang_success(yang_res, { list: yang_list });
  } catch (yang_error) {
    console.error('[后台] 获取分类失败：', yang_error);
    return yang_fail(yang_res, 500, '获取分类失败');
  }
}

/* ---------------- 文章 ---------------- */
async function yang_getArticles(yang_req, yang_res) {
  const yang_pageInfo = yang_paging(yang_req);
  const yang_result = await yang_adminModel.yang_listArticles({
    ...yang_pageInfo,
    keyword: yang_text(yang_req.query.keyword, 60),
    categoryId: parseInt(yang_req.query.categoryId, 10) || 0
  });
  return yang_success(yang_res, { ...yang_result, ...yang_pageInfo });
}

async function yang_getArticleDetail(yang_req, yang_res) {
  const yang_id = parseInt(yang_req.params.id, 10);
  if (!yang_id) return yang_fail(yang_res, 400, '文章 id 不合法');

  const yang_article = await yang_adminModel.yang_findArticle(yang_id);
  if (!yang_article) return yang_fail(yang_res, 404, '文章不存在');
  return yang_success(yang_res, { article: yang_article });
}

function yang_readArticleBody(yang_body) {
  return {
    categoryId: parseInt(yang_body.categoryId, 10) || 0,
    title: yang_text(yang_body.title, 120),
    summary: yang_text(yang_body.summary, 300),
    content: String(yang_body.content || '').trim(),
    coverImage: yang_text(yang_body.coverImage, 500),
    author: yang_text(yang_body.author, 40),
    readCount: Math.max(0, parseInt(yang_body.readCount, 10) || 0),
    isFeatured: yang_body.isFeatured === true || yang_body.isFeatured === 1 || yang_body.isFeatured === '1',
    publishedAt: yang_toDateTime(yang_body.publishedAt)
  };
}

function yang_checkArticle(yang_data) {
  if (!yang_data.categoryId) return '请选择所属分类';
  if (yang_data.title.length < 2) return '标题至少 2 个字';
  if (!yang_data.summary) return '请填写摘要';
  if (!yang_data.content) return '请填写正文内容';
  if (!yang_data.author) return '请填写作者';
  return '';
}

async function yang_createArticle(yang_req, yang_res) {  const yang_data = yang_readArticleBody(yang_req.body || {});
  const yang_error = yang_checkArticle(yang_data);
  if (yang_error) return yang_fail(yang_res, 400, yang_error);

  try {
    yang_data.publishedAt = yang_data.publishedAt || yang_toDateTime(new Date().toISOString().slice(0, 16));
    const yang_id = await yang_adminModel.yang_createArticle(yang_data);
    const yang_article = await yang_adminModel.yang_findArticle(yang_id);
    console.log('[后台] 新增文章：', { id: yang_id, title: yang_data.title });
    return yang_success(yang_res, { article: yang_article }, '新增成功');
  } catch (yang_dbError) {
    console.error('[后台] 新增文章失败：', yang_dbError);
    return yang_fail(yang_res, 500, '新增失败，请检查分类是否存在');
  }
}

async function yang_updateArticle(yang_req, yang_res) {
  const yang_id = parseInt(yang_req.params.id, 10);
  if (!yang_id) return yang_fail(yang_res, 400, '文章 id 不合法');

  const yang_data = yang_readArticleBody(yang_req.body || {});
  const yang_error = yang_checkArticle(yang_data);
  if (yang_error) return yang_fail(yang_res, 400, yang_error);

  try {
    const yang_exists = await yang_adminModel.yang_findArticle(yang_id);
    if (!yang_exists) return yang_fail(yang_res, 404, '文章不存在');

    yang_data.publishedAt = yang_data.publishedAt || yang_toDateTime(new Date().toISOString().slice(0, 16));
    await yang_adminModel.yang_updateArticle(yang_id, yang_data);
    const yang_article = await yang_adminModel.yang_findArticle(yang_id);
    console.log('[后台] 修改文章：', { id: yang_id, title: yang_data.title });
    return yang_success(yang_res, { article: yang_article }, '保存成功');
  } catch (yang_dbError) {
    console.error('[后台] 修改文章失败：', yang_dbError);
    return yang_fail(yang_res, 500, '保存失败，请检查分类是否存在');
  }
}

async function yang_deleteArticle(yang_req, yang_res) {
  const yang_id = parseInt(yang_req.params.id, 10);
  if (!yang_id) return yang_fail(yang_res, 400, '文章 id 不合法');

  try {
    const yang_affected = await yang_adminModel.yang_deleteArticle(yang_id);
    if (!yang_affected) return yang_fail(yang_res, 404, '文章不存在');
    console.log('[后台] 删除文章：', { id: yang_id });
    return yang_success(yang_res, { id: yang_id }, '删除成功');
  } catch (yang_dbError) {
    console.error('[后台] 删除文章失败：', yang_dbError);
    return yang_fail(yang_res, 500, '删除失败，该文章可能已被其他数据引用');
  }
}

/* ---------------- 技能 ---------------- */
async function yang_getSkills(yang_req, yang_res) {
  const yang_pageInfo = yang_paging(yang_req);
  const yang_difficulty = yang_text(yang_req.query.difficulty, 20);
  const yang_result = await yang_adminModel.yang_listSkills({
    ...yang_pageInfo,
    keyword: yang_text(yang_req.query.keyword, 60),
    difficulty: yang_DIFFICULTY.includes(yang_difficulty) ? yang_difficulty : ''
  });
  return yang_success(yang_res, { ...yang_result, ...yang_pageInfo });
}

function yang_readSkillBody(yang_body) {
  return {
    categoryId: parseInt(yang_body.categoryId, 10) || 0,
    name: yang_text(yang_body.name, 80),
    difficulty: yang_text(yang_body.difficulty, 20),
    environment: yang_text(yang_body.environment, 80),
    duration: yang_text(yang_body.duration, 40),
    steps: String(yang_body.steps || '').trim(),
    caution: yang_text(yang_body.caution, 300)
  };
}

function yang_checkSkill(yang_data) {
  if (!yang_data.categoryId) return '请选择所属分类';
  if (!yang_data.name) return '请填写技能名称';
  if (!yang_DIFFICULTY.includes(yang_data.difficulty)) return '难度只能是入门、进阶或高阶';
  if (!yang_data.environment) return '请填写适用环境';
  if (!yang_data.duration) return '请填写预计耗时';
  if (!yang_data.steps) return '请填写操作步骤';
  if (!yang_data.caution) return '请填写安全提示';
  return '';
}

async function yang_createSkill(yang_req, yang_res) {
  const yang_data = yang_readSkillBody(yang_req.body || {});
  const yang_error = yang_checkSkill(yang_data);
  if (yang_error) return yang_fail(yang_res, 400, yang_error);

  try {
    const yang_id = await yang_adminModel.yang_createSkill(yang_data);
    const yang_skill = await yang_adminModel.yang_findSkill(yang_id);
    console.log('[后台] 新增技能：', { id: yang_id, name: yang_data.name });
    return yang_success(yang_res, { skill: yang_skill }, '新增成功');
  } catch (yang_dbError) {
    console.error('[后台] 新增技能失败：', yang_dbError);
    return yang_fail(yang_res, 500, '新增失败，请检查分类是否存在');
  }
}

async function yang_updateSkill(yang_req, yang_res) {
  const yang_id = parseInt(yang_req.params.id, 10);
  if (!yang_id) return yang_fail(yang_res, 400, '技能 id 不合法');

  const yang_data = yang_readSkillBody(yang_req.body || {});
  const yang_error = yang_checkSkill(yang_data);
  if (yang_error) return yang_fail(yang_res, 400, yang_error);

  try {
    const yang_exists = await yang_adminModel.yang_findSkill(yang_id);
    if (!yang_exists) return yang_fail(yang_res, 404, '技能不存在');

    await yang_adminModel.yang_updateSkill(yang_id, yang_data);
    const yang_skill = await yang_adminModel.yang_findSkill(yang_id);
    console.log('[后台] 修改技能：', { id: yang_id, name: yang_data.name });
    return yang_success(yang_res, { skill: yang_skill }, '保存成功');
  } catch (yang_dbError) {
    console.error('[后台] 修改技能失败：', yang_dbError);
    return yang_fail(yang_res, 500, '保存失败，请检查分类是否存在');
  }
}

async function yang_deleteSkill(yang_req, yang_res) {
  const yang_id = parseInt(yang_req.params.id, 10);
  if (!yang_id) return yang_fail(yang_res, 400, '技能 id 不合法');

  try {
    const yang_affected = await yang_adminModel.yang_deleteSkill(yang_id);
    if (!yang_affected) return yang_fail(yang_res, 404, '技能不存在');
    console.log('[后台] 删除技能：', { id: yang_id });
    return yang_success(yang_res, { id: yang_id }, '删除成功');
  } catch (yang_dbError) {
    console.error('[后台] 删除技能失败：', yang_dbError);
    return yang_fail(yang_res, 500, '删除失败');
  }
}

/* ---------------- 用户 ---------------- */
async function yang_getUsers(yang_req, yang_res) {
  const yang_pageInfo = yang_paging(yang_req);
  const yang_role = yang_text(yang_req.query.role, 20);
  const yang_result = await yang_adminModel.yang_listUsers({
    ...yang_pageInfo,
    keyword: yang_text(yang_req.query.keyword, 60),
    role: yang_ROLE.includes(yang_role) ? yang_role : ''
  });
  return yang_success(yang_res, { ...yang_result, ...yang_pageInfo });
}

async function yang_createUser(yang_req, yang_res) {
  const yang_username = yang_text(yang_req.body.username, 20);
  const yang_password = String(yang_req.body.password || '');
  const yang_nickname = yang_text(yang_req.body.nickname, 30);
  const yang_role = yang_text(yang_req.body.role, 20) || 'user';

  if (!yang_USERNAME_RULE.test(yang_username)) return yang_fail(yang_res, 400, '用户名需为 4-20 位字母、数字或下划线');
  if (!yang_PASSWORD_RULE.test(yang_password)) return yang_fail(yang_res, 400, '密码需为 6-20 位，且同时包含字母和数字');
  if (!yang_ROLE.includes(yang_role)) return yang_fail(yang_res, 400, '角色只能是 admin 或 user');

  try {
    const yang_exists = await yang_adminModel.yang_findUserByName(yang_username);
    if (yang_exists) return yang_fail(yang_res, 409, '该用户名已存在');

    const yang_hash = await yang_bcrypt.hash(yang_password, 10);
    const yang_id = await yang_adminModel.yang_createUser({
      username: yang_username,
      password: yang_hash,
      nickname: yang_nickname || yang_username,
      role: yang_role
    });
    const yang_user = await yang_adminModel.yang_findUser(yang_id);
    console.log('[后台] 新增用户：', { id: yang_id, username: yang_username, role: yang_role });
    return yang_success(yang_res, { user: yang_user }, '新增成功');
  } catch (yang_dbError) {
    console.error('[后台] 新增用户失败：', yang_dbError);
    return yang_fail(yang_res, 500, '新增失败');
  }
}

async function yang_updateUser(yang_req, yang_res) {
  const yang_id = parseInt(yang_req.params.id, 10);
  if (!yang_id) return yang_fail(yang_res, 400, '用户 id 不合法');

  const yang_nickname = yang_text(yang_req.body.nickname, 30);
  const yang_role = yang_text(yang_req.body.role, 20) || 'user';
  const yang_password = String(yang_req.body.password || '');

  if (!yang_ROLE.includes(yang_role)) return yang_fail(yang_res, 400, '角色只能是 admin 或 user');
  if (yang_password && !yang_PASSWORD_RULE.test(yang_password)) {
    return yang_fail(yang_res, 400, '新密码需为 6-20 位，且同时包含字母和数字');
  }

  try {
    const yang_exists = await yang_adminModel.yang_findUser(yang_id);
    if (!yang_exists) return yang_fail(yang_res, 404, '用户不存在');

    const yang_hash = yang_password ? await yang_bcrypt.hash(yang_password, 10) : '';
    await yang_adminModel.yang_updateUser(yang_id, {
      nickname: yang_nickname || yang_exists.yang_username,
      role: yang_role,
      password: yang_hash
    });
    const yang_user = await yang_adminModel.yang_findUser(yang_id);
    console.log('[后台] 修改用户：', { id: yang_id, role: yang_role });
    return yang_success(yang_res, { user: yang_user }, '保存成功');
  } catch (yang_dbError) {
    console.error('[后台] 修改用户失败：', yang_dbError);
    return yang_fail(yang_res, 500, '保存失败');
  }
}

async function yang_deleteUser(yang_req, yang_res) {
  const yang_id = parseInt(yang_req.params.id, 10);
  if (!yang_id) return yang_fail(yang_res, 400, '用户 id 不合法');
  if (yang_req.yang_auth && Number(yang_req.yang_auth.id) === yang_id) {
    return yang_fail(yang_res, 400, '不能删除当前登录的账号');
  }

  try {
    const yang_affected = await yang_adminModel.yang_deleteUser(yang_id);
    if (!yang_affected) return yang_fail(yang_res, 404, '用户不存在');
    console.log('[后台] 删除用户：', { id: yang_id });
    return yang_success(yang_res, { id: yang_id }, '删除成功');
  } catch (yang_dbError) {
    console.error('[后台] 删除用户失败：', yang_dbError);
    return yang_fail(yang_res, 500, '删除失败');
  }
}

module.exports = {
  yang_getOverview,
  yang_getCategories,
  yang_getArticles,
  yang_getArticleDetail,
  yang_createArticle,
  yang_updateArticle,
  yang_deleteArticle,
  yang_getSkills,
  yang_createSkill,
  yang_updateSkill,
  yang_deleteSkill,
  yang_getUsers,
  yang_createUser,
  yang_updateUser,
  yang_deleteUser
};
