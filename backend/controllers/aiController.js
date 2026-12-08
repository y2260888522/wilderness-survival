/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const { yuan_success, yuan_fail } = require('../utils/response');
const { yuan_chatCompletion } = require('../services/llmService');

const yuan_SYSTEM_PROMPT = '你是一个有用的助手';

function yuan_buildMessages(yuan_body) {
  if (Array.isArray(yuan_body.messages) && yuan_body.messages.length) {
    return yuan_body.messages
      .filter((yuan_item) => yuan_item && yuan_item.role && typeof yuan_item.content === 'string')
      .map((yuan_item) => ({ role: yuan_item.role, content: yuan_item.content }));
  }

  const yuan_prompt = String(yuan_body.prompt || '').trim();
  if (!yuan_prompt) return [];

  return [
    { role: 'system', content: yuan_body.system || yuan_SYSTEM_PROMPT },
    { role: 'user', content: yuan_prompt }
  ];
}

async function yuan_chat(yuan_req, yuan_res) {
  const yuan_messages = yuan_buildMessages(yuan_req.body || {});
  if (!yuan_messages.length) {
    return yuan_fail(yuan_res, 400, '请输入 prompt（字符串）或 messages（数组）');
  }

  try {
    const yuan_result = await yuan_chatCompletion(yuan_messages, { model: yuan_req.body.model });
    yuan_success(yuan_res, yuan_result);
  } catch (yuan_error) {
    if (yuan_error.code === 'NO_API_KEY') {
      return yuan_fail(yuan_res, 500, yuan_error.message);
    }
    console.error('[大模型] 调用失败：', yuan_error);
    return yuan_fail(yuan_res, 502, yuan_error.message);
  }
}

module.exports = { yuan_chat };
