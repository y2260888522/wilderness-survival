/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_pool = require('../config/db');

const yang_findByUsername = async (yang_username) => {
  const [yang_rows] = await yang_pool.query(
    'SELECT yang_id, yang_username, yang_password, yang_nickname, yang_role, yang_created_at FROM yang_users WHERE yang_username = ?',
    [yang_username]
  );
  return yang_rows[0] || null;
};

const yang_findById = async (yang_id) => {
  const [yang_rows] = await yang_pool.query(
    'SELECT yang_id, yang_username, yang_nickname, yang_role, yang_created_at FROM yang_users WHERE yang_id = ?',
    [yang_id]
  );
  return yang_rows[0] || null;
};

const yang_create = async (yang_user) => {
  const [yang_result] = await yang_pool.query(
    'INSERT INTO yang_users (yang_username, yang_password, yang_nickname, yang_role) VALUES (?, ?, ?, ?)',
    [yang_user.username, yang_user.password, yang_user.nickname, yang_user.role || 'user']
  );
  return yang_result.insertId;
};

module.exports = { yang_findByUsername, yang_findById, yang_create };
