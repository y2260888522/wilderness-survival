/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 轻量令牌工具：使用 Node 内置 crypto 生成 HMAC-SHA256 签名的无状态 token */
const yuan_crypto = require('crypto');

const yuan_SECRET = process.env.JWT_SECRET || 'yuan_survival_dev_secret';
const yuan_TTL_SECONDS = 7 * 24 * 60 * 60;

const yuan_encode = (yuan_payload) => Buffer.from(JSON.stringify(yuan_payload), 'utf8').toString('base64url');

const yuan_signPart = (yuan_body) => yuan_crypto.createHmac('sha256', yuan_SECRET).update(yuan_body).digest('base64url');

const yuan_signToken = (yuan_payload) => {
  const yuan_body = yuan_encode({ ...yuan_payload, exp: Math.floor(Date.now() / 1000) + yuan_TTL_SECONDS });
  return `${yuan_body}.${yuan_signPart(yuan_body)}`;
};

const yuan_verifyToken = (yuan_token) => {
  if (!yuan_token || typeof yuan_token !== 'string') return null;
  const [yuan_body, yuan_signature] = yuan_token.split('.');
  if (!yuan_body || !yuan_signature) return null;

  const yuan_expected = yuan_signPart(yuan_body);
  const yuan_a = Buffer.from(yuan_signature);
  const yuan_b = Buffer.from(yuan_expected);
  if (yuan_a.length !== yuan_b.length || !yuan_crypto.timingSafeEqual(yuan_a, yuan_b)) return null;

  try {
    const yuan_payload = JSON.parse(Buffer.from(yuan_body, 'base64url').toString('utf8'));
    if (!yuan_payload.exp || yuan_payload.exp < Math.floor(Date.now() / 1000)) return null;
    return yuan_payload;
  } catch (yuan_error) {
    return null;
  }
};

module.exports = { yuan_signToken, yuan_verifyToken };
