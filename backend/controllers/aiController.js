/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const { yang_success, yang_fail } = require('../utils/response');
const { yang_chatCompletion } = require('../services/llmService');

const yang_SYSTEM_PROMPT = '你是一个有用的助手';

function yang_buildMessages(yang_body) {
  if (Array.isArray(yang_body.messages) && yang_body.messages.length) {
    return yang_body.messages
      .filter((yang_item) => yang_item && yang_item.role && typeof yang_item.content === 'string')
      .map((yang_item) => ({ role: yang_item.role, content: yang_item.content }));
  }

  const yang_prompt = String(yang_body.prompt || '').trim();
  if (!yang_prompt) return [];

  return [
    { role: 'system', content: yang_body.system || yang_SYSTEM_PROMPT },
    { role: 'user', content: yang_prompt }
  ];
}

async function yang_chat(yang_req, yang_res) {
  const yang_messages = yang_buildMessages(yang_req.body || {});
  if (!yang_messages.length) {
    return yang_fail(yang_res, 400, '请输入 prompt（字符串）或 messages（数组）');
  }

  try {
    const yang_result = await yang_chatCompletion(yang_messages, { model: yang_req.body.model });
    yang_success(yang_res, yang_result);
  } catch (yang_error) {
    if (yang_error.code === 'NO_API_KEY') {
      return yang_fail(yang_res, 500, yang_error.message);
    }
    console.error('[大模型] 调用失败：', yang_error);
    return yang_fail(yang_res, 502, yang_error.message);
  }
}

module.exports = { yang_chat };
