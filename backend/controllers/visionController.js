/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_fs = require('fs');
const yang_fsp = require('fs/promises');
const yang_path = require('path');
const yang_multer = require('multer');
const { yang_success, yang_fail } = require('../utils/response');

const yang_UPLOAD_DIR = yang_path.join(__dirname, '..', 'uploads', 'vision');
const yang_MAX_SIZE = 5 * 1024 * 1024;
const yang_VISION_URL = process.env.SILICONFLOW_API_URL || 'https://api.siliconflow.cn/v1/chat/completions';
const yang_VISION_MODEL = process.env.VISION_MODEL || 'Qwen/Qwen3-VL-30B-A3B-Instruct';
yang_fs.mkdirSync(yang_UPLOAD_DIR, { recursive: true });

const yang_SYSTEM_PROMPT = [
  '你是「荒野求生科普站」的户外图像识别助手。',
  '请识别图片中的环境场景、户外或求生装备，以及潜在安全风险。',
  '只输出 JSON，不要输出解释文字或代码块，格式为：',
  '{"scene":"场景描述，30字以内","tags":["识别到的装备或物体"],"risks":["潜在风险"],"advice":"安全建议，60字以内"}',
  '如果图片与户外无关，也要如实描述并在 advice 中说明。'
].join('\n');

const yang_storage = yang_multer.diskStorage({
  destination(yang_req, yang_file, yang_cb) {
    yang_cb(null, yang_UPLOAD_DIR);
  },
  filename(yang_req, yang_file, yang_cb) {
    const yang_ext = yang_path.extname(yang_file.originalname).toLowerCase() || '.jpg';
    yang_cb(null, `${Date.now()}-${Math.random().toString(16).slice(2, 10)}${yang_ext}`);
  }
});

const yang_upload = yang_multer({
  storage: yang_storage,
  limits: { fileSize: yang_MAX_SIZE },
  fileFilter(yang_req, yang_file, yang_cb) {
    const yang_ext = yang_path.extname(yang_file.originalname).toLowerCase();
    if (!['.jpg', '.jpeg', '.png', '.webp'].includes(yang_ext)) {
      return yang_cb(new Error('仅支持 jpg、jpeg、png、webp 格式的图片'));
    }
    yang_cb(null, true);
  }
}).single('image');

function yang_decodeName(yang_name) {
  if (!yang_name) return '';
  const yang_utf8 = Buffer.from(yang_name, 'latin1').toString('utf8');
  return yang_utf8.includes('\uFFFD') ? yang_name : yang_utf8;
}

function yang_visionMiddleware(yang_req, yang_res, yang_next) {
  yang_upload(yang_req, yang_res, (yang_error) => {
    if (yang_error) {
      const yang_msg = yang_error.code === 'LIMIT_FILE_SIZE' ? '图片不能超过 5MB' : yang_error.message;
      return yang_fail(yang_res, 400, yang_msg);
    }
    yang_next();
  });
}

function yang_mimeOf(yang_ext) {
  if (yang_ext === '.png') return 'image/png';
  if (yang_ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

function yang_parseJson(yang_text) {
  const yang_clean = String(yang_text || '').replace(/```json|```/g, '').trim();
  const yang_start = yang_clean.indexOf('{');
  const yang_end = yang_clean.lastIndexOf('}');
  const yang_json = yang_start !== -1 && yang_end > yang_start ? yang_clean.slice(yang_start, yang_end + 1) : yang_clean;
  return JSON.parse(yang_json);
}

async function yang_analyzeImage(yang_req, yang_res) {
  if (!yang_req.file) {
    return yang_fail(yang_res, 400, '请选择要识别的图片（表单字段名 image）');
  }

  const yang_apiKey = process.env.SILICONFLOW_API_KEY;
  if (!yang_apiKey) {
    await yang_fsp.unlink(yang_req.file.path).catch(() => {});
    return yang_fail(yang_res, 500, '未配置 SILICONFLOW_API_KEY，请在 backend/.env 中填写');
  }

  const yang_ext = yang_path.extname(yang_req.file.filename).toLowerCase();
  const yang_name = yang_decodeName(yang_req.file.originalname);

  try {
    const yang_base64 = (await yang_fsp.readFile(yang_req.file.path)).toString('base64');
    const yang_payload = {
      model: yang_VISION_MODEL,
      messages: [
        { role: 'system', content: yang_SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: `data:${yang_mimeOf(yang_ext)};base64,${yang_base64}` } },
            { type: 'text', text: '请按系统要求识别这张图片。' }
          ]
        }
      ],
      stream: false,
      temperature: 0.1,
      max_tokens: 600
    };

    console.log('[图像识别] 发送给大模型的数据：', JSON.stringify({
      model: yang_payload.model,
      fileName: yang_name,
      fileSize: yang_req.file.size,
      imageBase64Length: yang_base64.length,
      imagePreview: `data:${yang_mimeOf(yang_ext)};base64,${yang_base64.slice(0, 60)}...(已省略)`,
      messages: [{ role: 'system', content: yang_SYSTEM_PROMPT }, { role: 'user', content: '[图片 + 识别指令]' }]
    }, null, 2));

    const yang_response = await fetch(yang_VISION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${yang_apiKey}`
      },
      body: JSON.stringify(yang_payload),
      signal: AbortSignal.timeout(90000)
    });

    const yang_data = await yang_response.json();
    console.log('[图像识别] 从大模型接收到的数据：', JSON.stringify(yang_data, null, 2));

    if (!yang_response.ok) {
      const yang_reason = yang_data.message || yang_data.error?.message || `HTTP ${yang_response.status}`;
      return yang_fail(yang_res, 502, `图像识别失败：${yang_reason}`);
    }

    const yang_reply = yang_data.choices?.[0]?.message?.content || '';
    let yang_parsed = null;
    try {
      yang_parsed = yang_parseJson(yang_reply);
    } catch (yang_error) {
      console.warn('[图像识别] 模型返回不是合法 JSON，按纯文本返回');
    }

    yang_success(yang_res, {
      yang_file_name: yang_name,
      yang_scene: yang_parsed ? String(yang_parsed.scene || '') : yang_reply,
      yang_tags: yang_parsed && Array.isArray(yang_parsed.tags) ? yang_parsed.tags.slice(0, 10) : [],
      yang_risks: yang_parsed && Array.isArray(yang_parsed.risks) ? yang_parsed.risks.slice(0, 6) : [],
      yang_advice: yang_parsed ? String(yang_parsed.advice || '') : '',
      yang_reply,
      yang_model: yang_data.model || yang_VISION_MODEL,
      yang_usage: yang_data.usage || null
    }, '图像识别完成');
  } catch (yang_error) {
    console.error('[图像识别] 处理失败：', yang_error);
    return yang_fail(yang_res, 502, `图像识别失败：${yang_error.message}`);
  } finally {
    await yang_fsp.unlink(yang_req.file.path).catch(() => {});
  }
}

module.exports = { yang_visionMiddleware, yang_analyzeImage };
