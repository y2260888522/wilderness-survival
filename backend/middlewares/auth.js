/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const { yang_fail } = require('../utils/response');
const { yang_verifyToken } = require('../utils/token');

const yang_getToken = (yang_req) => {
  const yang_header = yang_req.headers.authorization || '';
  if (yang_header.startsWith('Bearer ')) return yang_header.slice(7).trim();
  return '';
};

const yang_requireAuth = (yang_req, yang_res, yang_next) => {
  const yang_payload = yang_verifyToken(yang_getToken(yang_req));
  if (!yang_payload) {
    return yang_fail(yang_res, 401, '未登录或登录已过期，请先登录');
  }
  yang_req.yang_auth = yang_payload;
  yang_next();
};

module.exports = { yang_requireAuth, yang_getToken };
