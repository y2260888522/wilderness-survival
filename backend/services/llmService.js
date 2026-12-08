/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 大模型服务：统一封装对话补全与文本向量化（SiliconFlow） */
const yuan_CHAT_URL = process.env.SILICONFLOW_API_URL || 'https://api.siliconflow.cn/v1/chat/completions';
const yuan_CHAT_MODEL = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';
const yuan_EMBEDDING_URL = process.env.EMBEDDING_API_URL || 'https://api.siliconflow.cn/v1/embeddings';
const yuan_EMBEDDING_MODEL = process.env.EMBEDDING_MODEL || 'BAAI/bge-m3';

function yuan_getApiKey() {
  const yuan_apiKey = process.env.SILICONFLOW_API_KEY;
  if (!yuan_apiKey) {
    const yuan_error = new Error('未配置 SILICONFLOW_API_KEY，请在 backend/.env 中填写');
    yuan_error.code = 'NO_API_KEY';
    throw yuan_error;
  }
  return yuan_apiKey;
}

async function yuan_chatCompletion(yuan_messages, yuan_options) {
  const yuan_optionsValue = yuan_options || {};
  const yuan_payload = {
    model: yuan_optionsValue.model || yuan_CHAT_MODEL,
    messages: yuan_messages,
    stream: false,
    temperature: typeof yuan_optionsValue.temperature === 'number' ? yuan_optionsValue.temperature : 0.3
  };

  const yuan_tag = yuan_optionsValue.tag || '大模型';
  console.log(`[${yuan_tag}] 发送给大模型的数据：`, JSON.stringify(yuan_payload, null, 2));

  const yuan_response = await fetch(yuan_CHAT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${yuan_getApiKey()}`
    },
    body: JSON.stringify(yuan_payload),
    signal: AbortSignal.timeout(90000)
  });

  const yuan_text = await yuan_response.text();
  let yuan_data = null;
  try {
    yuan_data = JSON.parse(yuan_text);
  } catch (yuan_parseError) {
    console.error(`[${yuan_tag}] 响应不是合法 JSON：`, yuan_text.slice(0, 500));
    throw new Error(`大模型返回内容无法解析（HTTP ${yuan_response.status}）`);
  }

  console.log(`[${yuan_tag}] 从大模型接收到的数据：`, JSON.stringify(yuan_data, null, 2));

  if (!yuan_response.ok) {
    const yuan_reason = yuan_data.message || yuan_data.error?.message || `HTTP ${yuan_response.status}`;
    throw new Error(`大模型接口返回错误：${yuan_reason}`);
  }

  return {
    yuan_model: yuan_data.model || yuan_payload.model,
    yuan_reply: yuan_data.choices?.[0]?.message?.content || '',
    yuan_usage: yuan_data.usage || null
  };
}

async function yuan_createEmbeddings(yuan_inputs) {
  const yuan_texts = (yuan_inputs || []).map((yuan_text) => String(yuan_text || '').slice(0, 6000));
  if (!yuan_texts.length) return [];

  const yuan_response = await fetch(yuan_EMBEDDING_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${yuan_getApiKey()}`
    },
    body: JSON.stringify({ model: yuan_EMBEDDING_MODEL, input: yuan_texts }),
    signal: AbortSignal.timeout(90000)
  });

  const yuan_data = await yuan_response.json();
  if (!yuan_response.ok) {
    const yuan_reason = yuan_data.message || yuan_data.error?.message || `HTTP ${yuan_response.status}`;
    throw new Error(`向量化失败：${yuan_reason}`);
  }

  const yuan_vectors = (yuan_data.data || [])
    .slice()
    .sort((yuan_a, yuan_b) => yuan_a.index - yuan_b.index)
    .map((yuan_item) => yuan_item.embedding);

  console.log(`[向量化] 模型 ${yuan_EMBEDDING_MODEL}，文本 ${yuan_texts.length} 段，向量 ${yuan_vectors.length} 条`);
  return yuan_vectors;
}

module.exports = { yuan_chatCompletion, yuan_createEmbeddings, yuan_CHAT_MODEL, yuan_EMBEDDING_MODEL };
