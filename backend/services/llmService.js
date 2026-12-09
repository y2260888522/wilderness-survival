/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 大模型服务：统一封装对话补全与文本向量化（SiliconFlow） */
const yang_CHAT_URL = process.env.SILICONFLOW_API_URL || 'https://api.siliconflow.cn/v1/chat/completions';
const yang_CHAT_MODEL = process.env.SILICONFLOW_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';
const yang_EMBEDDING_URL = process.env.EMBEDDING_API_URL || 'https://api.siliconflow.cn/v1/embeddings';
const yang_EMBEDDING_MODEL = process.env.EMBEDDING_MODEL || 'BAAI/bge-m3';

function yang_getApiKey() {
  const yang_apiKey = process.env.SILICONFLOW_API_KEY;
  if (!yang_apiKey) {
    const yang_error = new Error('未配置 SILICONFLOW_API_KEY，请在 backend/.env 中填写');
    yang_error.code = 'NO_API_KEY';
    throw yang_error;
  }
  return yang_apiKey;
}

async function yang_chatCompletion(yang_messages, yang_options) {
  const yang_optionsValue = yang_options || {};
  const yang_payload = {
    model: yang_optionsValue.model || yang_CHAT_MODEL,
    messages: yang_messages,
    stream: false,
    temperature: typeof yang_optionsValue.temperature === 'number' ? yang_optionsValue.temperature : 0.3
  };

  const yang_tag = yang_optionsValue.tag || '大模型';
  console.log(`[${yang_tag}] 发送给大模型的数据：`, JSON.stringify(yang_payload, null, 2));

  const yang_response = await fetch(yang_CHAT_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${yang_getApiKey()}`
    },
    body: JSON.stringify(yang_payload),
    signal: AbortSignal.timeout(90000)
  });

  const yang_text = await yang_response.text();
  let yang_data = null;
  try {
    yang_data = JSON.parse(yang_text);
  } catch (yang_parseError) {
    console.error(`[${yang_tag}] 响应不是合法 JSON：`, yang_text.slice(0, 500));
    throw new Error(`大模型返回内容无法解析（HTTP ${yang_response.status}）`);
  }

  console.log(`[${yang_tag}] 从大模型接收到的数据：`, JSON.stringify(yang_data, null, 2));

  if (!yang_response.ok) {
    const yang_reason = yang_data.message || yang_data.error?.message || `HTTP ${yang_response.status}`;
    throw new Error(`大模型接口返回错误：${yang_reason}`);
  }

  return {
    yang_model: yang_data.model || yang_payload.model,
    yang_reply: yang_data.choices?.[0]?.message?.content || '',
    yang_usage: yang_data.usage || null
  };
}

async function yang_createEmbeddings(yang_inputs) {
  const yang_texts = (yang_inputs || []).map((yang_text) => String(yang_text || '').slice(0, 6000));
  if (!yang_texts.length) return [];

  const yang_response = await fetch(yang_EMBEDDING_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${yang_getApiKey()}`
    },
    body: JSON.stringify({ model: yang_EMBEDDING_MODEL, input: yang_texts }),
    signal: AbortSignal.timeout(90000)
  });

  const yang_data = await yang_response.json();
  if (!yang_response.ok) {
    const yang_reason = yang_data.message || yang_data.error?.message || `HTTP ${yang_response.status}`;
    throw new Error(`向量化失败：${yang_reason}`);
  }

  const yang_vectors = (yang_data.data || [])
    .slice()
    .sort((yang_a, yang_b) => yang_a.index - yang_b.index)
    .map((yang_item) => yang_item.embedding);

  console.log(`[向量化] 模型 ${yang_EMBEDDING_MODEL}，文本 ${yang_texts.length} 段，向量 ${yang_vectors.length} 条`);
  return yang_vectors;
}

module.exports = { yang_chatCompletion, yang_createEmbeddings, yang_CHAT_MODEL, yang_EMBEDDING_MODEL };
