/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 轻量令牌工具：使用 Node 内置 crypto 生成 HMAC-SHA256 签名的无状态 token */
const yang_crypto = require('crypto');

const yang_SECRET = process.env.JWT_SECRET || 'yang_survival_dev_secret';
const yang_TTL_SECONDS = 7 * 24 * 60 * 60;

const yang_encode = (yang_payload) => Buffer.from(JSON.stringify(yang_payload), 'utf8').toString('base64url');

const yang_signPart = (yang_body) => yang_crypto.createHmac('sha256', yang_SECRET).update(yang_body).digest('base64url');

const yang_signToken = (yang_payload) => {
  const yang_body = yang_encode({ ...yang_payload, exp: Math.floor(Date.now() / 1000) + yang_TTL_SECONDS });
  return `${yang_body}.${yang_signPart(yang_body)}`;
};

const yang_verifyToken = (yang_token) => {
  if (!yang_token || typeof yang_token !== 'string') return null;
  const [yang_body, yang_signature] = yang_token.split('.');
  if (!yang_body || !yang_signature) return null;

  const yang_expected = yang_signPart(yang_body);
  const yang_a = Buffer.from(yang_signature);
  const yang_b = Buffer.from(yang_expected);
  if (yang_a.length !== yang_b.length || !yang_crypto.timingSafeEqual(yang_a, yang_b)) return null;

  try {
    const yang_payload = JSON.parse(Buffer.from(yang_body, 'base64url').toString('utf8'));
    if (!yang_payload.exp || yang_payload.exp < Math.floor(Date.now() / 1000)) return null;
    return yang_payload;
  } catch (yang_error) {
    return null;
  }
};

module.exports = { yang_signToken, yang_verifyToken };
