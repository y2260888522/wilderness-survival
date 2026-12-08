/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const { yuan_fail } = require('../utils/response');
const { yuan_verifyToken } = require('../utils/token');

const yuan_getToken = (yuan_req) => {
  const yuan_header = yuan_req.headers.authorization || '';
  if (yuan_header.startsWith('Bearer ')) return yuan_header.slice(7).trim();
  return '';
};

const yuan_requireAuth = (yuan_req, yuan_res, yuan_next) => {
  const yuan_payload = yuan_verifyToken(yuan_getToken(yuan_req));
  if (!yuan_payload) {
    return yuan_fail(yuan_res, 401, '未登录或登录已过期，请先登录');
  }
  yuan_req.yuan_auth = yuan_payload;
  yuan_next();
};

module.exports = { yuan_requireAuth, yuan_getToken };
