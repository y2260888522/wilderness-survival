/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_bcrypt = require('bcryptjs');
const { yuan_success, yuan_fail } = require('../utils/response');
const { yuan_signToken } = require('../utils/token');
const yuan_userModel = require('../models/userModel');

const yuan_USERNAME_RULE = /^[a-zA-Z0-9_]{4,20}$/;
const yuan_PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d_@.#$%^&*!-]{6,20}$/;

const yuan_publicUser = (yuan_user) => ({
  yuan_id: yuan_user.yuan_id,
  yuan_username: yuan_user.yuan_username,
  yuan_nickname: yuan_user.yuan_nickname,
  yuan_role: yuan_user.yuan_role,
  yuan_created_at: yuan_user.yuan_created_at
});

const yuan_register = async (yuan_req, yuan_res) => {
  const yuan_username = String(yuan_req.body.username || '').trim();
  const yuan_password = String(yuan_req.body.password || '');
  const yuan_confirm = String(yuan_req.body.confirmPassword || '');
  const yuan_nickname = String(yuan_req.body.nickname || '').trim();

  if (!yuan_username) return yuan_fail(yuan_res, 400, '请输入用户名');
  if (!yuan_USERNAME_RULE.test(yuan_username)) {
    return yuan_fail(yuan_res, 400, '用户名需为 4-20 位字母、数字或下划线');
  }
  if (!yuan_password) return yuan_fail(yuan_res, 400, '请输入密码');
  if (!yuan_PASSWORD_RULE.test(yuan_password)) {
    return yuan_fail(yuan_res, 400, '密码需为 6-20 位，且同时包含字母和数字');
  }
  if (yuan_confirm && yuan_confirm !== yuan_password) {
    return yuan_fail(yuan_res, 400, '两次输入的密码不一致');
  }
  if (yuan_nickname && (yuan_nickname.length < 2 || yuan_nickname.length > 20)) {
    return yuan_fail(yuan_res, 400, '昵称长度需为 2-20 个字符');
  }

  try {
    const yuan_exist = await yuan_userModel.yuan_findByUsername(yuan_username);
    if (yuan_exist) {
      return yuan_fail(yuan_res, 409, '该用户名已被注册');
    }

    const yuan_hash = await yuan_bcrypt.hash(yuan_password, 10);
    const yuan_id = await yuan_userModel.yuan_create({
      username: yuan_username,
      password: yuan_hash,
      nickname: yuan_nickname || yuan_username,
      role: 'user'
    });

    const yuan_user = await yuan_userModel.yuan_findById(yuan_id);
    const yuan_token = yuan_signToken({ id: yuan_user.yuan_id, username: yuan_user.yuan_username, role: yuan_user.yuan_role });

    console.log('[认证] 注册成功：', { id: yuan_user.yuan_id, username: yuan_user.yuan_username });
    return yuan_success(yuan_res, { token: yuan_token, user: yuan_publicUser(yuan_user) }, '注册成功');
  } catch (yuan_error) {
    console.error('[认证] 注册失败：', yuan_error);
    return yuan_fail(yuan_res, 500, '注册失败，请稍后重试');
  }
};

const yuan_login = async (yuan_req, yuan_res) => {
  const yuan_username = String(yuan_req.body.username || '').trim();
  const yuan_password = String(yuan_req.body.password || '');

  if (!yuan_username) return yuan_fail(yuan_res, 400, '请输入用户名');
  if (!yuan_password) return yuan_fail(yuan_res, 400, '请输入密码');

  try {
    const yuan_user = await yuan_userModel.yuan_findByUsername(yuan_username);
    if (!yuan_user) {
      return yuan_fail(yuan_res, 401, '账号或密码错误');
    }

    const yuan_matched = await yuan_bcrypt.compare(yuan_password, yuan_user.yuan_password);
    if (!yuan_matched) {
      return yuan_fail(yuan_res, 401, '账号或密码错误');
    }

    const yuan_token = yuan_signToken({ id: yuan_user.yuan_id, username: yuan_user.yuan_username, role: yuan_user.yuan_role });
    console.log('[认证] 登录成功：', { id: yuan_user.yuan_id, username: yuan_user.yuan_username });

    return yuan_success(yuan_res, { token: yuan_token, user: yuan_publicUser(yuan_user) }, '登录成功');
  } catch (yuan_error) {
    console.error('[认证] 登录失败：', yuan_error);
    return yuan_fail(yuan_res, 500, '登录失败，请稍后重试');
  }
};

const yuan_me = async (yuan_req, yuan_res) => {
  try {
    const yuan_user = await yuan_userModel.yuan_findById(yuan_req.yuan_auth.id);
    if (!yuan_user) {
      return yuan_fail(yuan_res, 401, '用户不存在或已被删除');
    }
    return yuan_success(yuan_res, { user: yuan_publicUser(yuan_user) });
  } catch (yuan_error) {
    console.error('[认证] 获取当前用户失败：', yuan_error);
    return yuan_fail(yuan_res, 500, '获取用户信息失败');
  }
};

module.exports = { yuan_register, yuan_login, yuan_me };
