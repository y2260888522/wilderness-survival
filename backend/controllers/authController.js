/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_bcrypt = require('bcryptjs');
const { yang_success, yang_fail } = require('../utils/response');
const { yang_signToken } = require('../utils/token');
const yang_userModel = require('../models/userModel');

const yang_USERNAME_RULE = /^[a-zA-Z0-9_]{4,20}$/;
const yang_PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d_@.#$%^&*!-]{6,20}$/;

const yang_publicUser = (yang_user) => ({
  yang_id: yang_user.yang_id,
  yang_username: yang_user.yang_username,
  yang_nickname: yang_user.yang_nickname,
  yang_role: yang_user.yang_role,
  yang_created_at: yang_user.yang_created_at
});

const yang_register = async (yang_req, yang_res) => {
  const yang_username = String(yang_req.body.username || '').trim();
  const yang_password = String(yang_req.body.password || '');
  const yang_confirm = String(yang_req.body.confirmPassword || '');
  const yang_nickname = String(yang_req.body.nickname || '').trim();

  if (!yang_username) return yang_fail(yang_res, 400, '请输入用户名');
  if (!yang_USERNAME_RULE.test(yang_username)) {
    return yang_fail(yang_res, 400, '用户名需为 4-20 位字母、数字或下划线');
  }
  if (!yang_password) return yang_fail(yang_res, 400, '请输入密码');
  if (!yang_PASSWORD_RULE.test(yang_password)) {
    return yang_fail(yang_res, 400, '密码需为 6-20 位，且同时包含字母和数字');
  }
  if (yang_confirm && yang_confirm !== yang_password) {
    return yang_fail(yang_res, 400, '两次输入的密码不一致');
  }
  if (yang_nickname && (yang_nickname.length < 2 || yang_nickname.length > 20)) {
    return yang_fail(yang_res, 400, '昵称长度需为 2-20 个字符');
  }

  try {
    const yang_exist = await yang_userModel.yang_findByUsername(yang_username);
    if (yang_exist) {
      return yang_fail(yang_res, 409, '该用户名已被注册');
    }

    const yang_hash = await yang_bcrypt.hash(yang_password, 10);
    const yang_id = await yang_userModel.yang_create({
      username: yang_username,
      password: yang_hash,
      nickname: yang_nickname || yang_username,
      role: 'user'
    });

    const yang_user = await yang_userModel.yang_findById(yang_id);
    const yang_token = yang_signToken({ id: yang_user.yang_id, username: yang_user.yang_username, role: yang_user.yang_role });

    console.log('[认证] 注册成功：', { id: yang_user.yang_id, username: yang_user.yang_username });
    return yang_success(yang_res, { token: yang_token, user: yang_publicUser(yang_user) }, '注册成功');
  } catch (yang_error) {
    console.error('[认证] 注册失败：', yang_error);
    return yang_fail(yang_res, 500, '注册失败，请稍后重试');
  }
};

const yang_login = async (yang_req, yang_res) => {
  const yang_username = String(yang_req.body.username || '').trim();
  const yang_password = String(yang_req.body.password || '');

  if (!yang_username) return yang_fail(yang_res, 400, '请输入用户名');
  if (!yang_password) return yang_fail(yang_res, 400, '请输入密码');

  try {
    const yang_user = await yang_userModel.yang_findByUsername(yang_username);
    if (!yang_user) {
      return yang_fail(yang_res, 401, '账号或密码错误');
    }

    const yang_matched = await yang_bcrypt.compare(yang_password, yang_user.yang_password);
    if (!yang_matched) {
      return yang_fail(yang_res, 401, '账号或密码错误');
    }

    const yang_token = yang_signToken({ id: yang_user.yang_id, username: yang_user.yang_username, role: yang_user.yang_role });
    console.log('[认证] 登录成功：', { id: yang_user.yang_id, username: yang_user.yang_username });

    return yang_success(yang_res, { token: yang_token, user: yang_publicUser(yang_user) }, '登录成功');
  } catch (yang_error) {
    console.error('[认证] 登录失败：', yang_error);
    return yang_fail(yang_res, 500, '登录失败，请稍后重试');
  }
};

const yang_me = async (yang_req, yang_res) => {
  try {
    const yang_user = await yang_userModel.yang_findById(yang_req.yang_auth.id);
    if (!yang_user) {
      return yang_fail(yang_res, 401, '用户不存在或已被删除');
    }
    return yang_success(yang_res, { user: yang_publicUser(yang_user) });
  } catch (yang_error) {
    console.error('[认证] 获取当前用户失败：', yang_error);
    return yang_fail(yang_res, 500, '获取用户信息失败');
  }
};

module.exports = { yang_register, yang_login, yang_me };
