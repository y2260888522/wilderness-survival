/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_pool = require('../config/db');

const yuan_findByUsername = async (yuan_username) => {
  const [yuan_rows] = await yuan_pool.query(
    'SELECT yuan_id, yuan_username, yuan_password, yuan_nickname, yuan_role, yuan_created_at FROM yuan_users WHERE yuan_username = ?',
    [yuan_username]
  );
  return yuan_rows[0] || null;
};

const yuan_findById = async (yuan_id) => {
  const [yuan_rows] = await yuan_pool.query(
    'SELECT yuan_id, yuan_username, yuan_nickname, yuan_role, yuan_created_at FROM yuan_users WHERE yuan_id = ?',
    [yuan_id]
  );
  return yuan_rows[0] || null;
};

const yuan_create = async (yuan_user) => {
  const [yuan_result] = await yuan_pool.query(
    'INSERT INTO yuan_users (yuan_username, yuan_password, yuan_nickname, yuan_role) VALUES (?, ?, ?, ?)',
    [yuan_user.username, yuan_user.password, yuan_user.nickname, yuan_user.role || 'user']
  );
  return yuan_result.insertId;
};

module.exports = { yuan_findByUsername, yuan_findById, yuan_create };
