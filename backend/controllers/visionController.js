/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_fs = require('fs');
const yuan_fsp = require('fs/promises');
const yuan_path = require('path');
const yuan_multer = require('multer');
const { yuan_success, yuan_fail } = require('../utils/response');

const yuan_UPLOAD_DIR = yuan_path.join(__dirname, '..', 'uploads', 'vision');
const yuan_MAX_SIZE = 5 * 1024 * 1024;
const yuan_VISION_URL = process.env.SILICONFLOW_API_URL || 'https://api.siliconflow.cn/v1/chat/completions';
const yuan_VISION_MODEL = process.env.VISION_MODEL || 'Qwen/Qwen3-VL-30B-A3B-Instruct';
yuan_fs.mkdirSync(yuan_UPLOAD_DIR, { recursive: true });

const yuan_SYSTEM_PROMPT = [
  '你是「荒野求生科普站」的户外图像识别助手。',
  '请识别图片中的环境场景、户外或求生装备，以及潜在安全风险。',
  '只输出 JSON，不要输出解释文字或代码块，格式为：',
  '{"scene":"场景描述，30字以内","tags":["识别到的装备或物体"],"risks":["潜在风险"],"advice":"安全建议，60字以内"}',
  '如果图片与户外无关，也要如实描述并在 advice 中说明。'
].join('\n');

const yuan_storage = yuan_multer.diskStorage({
  destination(yuan_req, yuan_file, yuan_cb) {
    yuan_cb(null, yuan_UPLOAD_DIR);
  },
  filename(yuan_req, yuan_file, yuan_cb) {
    const yuan_ext = yuan_path.extname(yuan_file.originalname).toLowerCase() || '.jpg';
    yuan_cb(null, `${Date.now()}-${Math.random().toString(16).slice(2, 10)}${yuan_ext}`);
  }
});

const yuan_upload = yuan_multer({
  storage: yuan_storage,
  limits: { fileSize: yuan_MAX_SIZE },
  fileFilter(yuan_req, yuan_file, yuan_cb) {
    const yuan_ext = yuan_path.extname(yuan_file.originalname).toLowerCase();
    if (!['.jpg', '.jpeg', '.png', '.webp'].includes(yuan_ext)) {
      return yuan_cb(new Error('仅支持 jpg、jpeg、png、webp 格式的图片'));
    }
    yuan_cb(null, true);
  }
}).single('image');

function yuan_decodeName(yuan_name) {
  if (!yuan_name) return '';
  const yuan_utf8 = Buffer.from(yuan_name, 'latin1').toString('utf8');
  return yuan_utf8.includes('\uFFFD') ? yuan_name : yuan_utf8;
}

function yuan_visionMiddleware(yuan_req, yuan_res, yuan_next) {
  yuan_upload(yuan_req, yuan_res, (yuan_error) => {
    if (yuan_error) {
      const yuan_msg = yuan_error.code === 'LIMIT_FILE_SIZE' ? '图片不能超过 5MB' : yuan_error.message;
      return yuan_fail(yuan_res, 400, yuan_msg);
    }
    yuan_next();
  });
}

function yuan_mimeOf(yuan_ext) {
  if (yuan_ext === '.png') return 'image/png';
  if (yuan_ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

function yuan_parseJson(yuan_text) {
  const yuan_clean = String(yuan_text || '').replace(/```json|```/g, '').trim();
  const yuan_start = yuan_clean.indexOf('{');
  const yuan_end = yuan_clean.lastIndexOf('}');
  const yuan_json = yuan_start !== -1 && yuan_end > yuan_start ? yuan_clean.slice(yuan_start, yuan_end + 1) : yuan_clean;
  return JSON.parse(yuan_json);
}

async function yuan_analyzeImage(yuan_req, yuan_res) {
  if (!yuan_req.file) {
    return yuan_fail(yuan_res, 400, '请选择要识别的图片（表单字段名 image）');
  }

  const yuan_apiKey = process.env.SILICONFLOW_API_KEY;
  if (!yuan_apiKey) {
    await yuan_fsp.unlink(yuan_req.file.path).catch(() => {});
    return yuan_fail(yuan_res, 500, '未配置 SILICONFLOW_API_KEY，请在 backend/.env 中填写');
  }

  const yuan_ext = yuan_path.extname(yuan_req.file.filename).toLowerCase();
  const yuan_name = yuan_decodeName(yuan_req.file.originalname);

  try {
    const yuan_base64 = (await yuan_fsp.readFile(yuan_req.file.path)).toString('base64');
    const yuan_payload = {
      model: yuan_VISION_MODEL,
      messages: [
        { role: 'system', content: yuan_SYSTEM_PROMPT },
        {
          role: 'user',
          content: [
            { type: 'image_url', image_url: { url: `data:${yuan_mimeOf(yuan_ext)};base64,${yuan_base64}` } },
            { type: 'text', text: '请按系统要求识别这张图片。' }
          ]
        }
      ],
      stream: false,
      temperature: 0.1,
      max_tokens: 600
    };

    console.log('[图像识别] 发送给大模型的数据：', JSON.stringify({
      model: yuan_payload.model,
      fileName: yuan_name,
      fileSize: yuan_req.file.size,
      imageBase64Length: yuan_base64.length,
      imagePreview: `data:${yuan_mimeOf(yuan_ext)};base64,${yuan_base64.slice(0, 60)}...(已省略)`,
      messages: [{ role: 'system', content: yuan_SYSTEM_PROMPT }, { role: 'user', content: '[图片 + 识别指令]' }]
    }, null, 2));

    const yuan_response = await fetch(yuan_VISION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${yuan_apiKey}`
      },
      body: JSON.stringify(yuan_payload),
      signal: AbortSignal.timeout(90000)
    });

    const yuan_data = await yuan_response.json();
    console.log('[图像识别] 从大模型接收到的数据：', JSON.stringify(yuan_data, null, 2));

    if (!yuan_response.ok) {
      const yuan_reason = yuan_data.message || yuan_data.error?.message || `HTTP ${yuan_response.status}`;
      return yuan_fail(yuan_res, 502, `图像识别失败：${yuan_reason}`);
    }

    const yuan_reply = yuan_data.choices?.[0]?.message?.content || '';
    let yuan_parsed = null;
    try {
      yuan_parsed = yuan_parseJson(yuan_reply);
    } catch (yuan_error) {
      console.warn('[图像识别] 模型返回不是合法 JSON，按纯文本返回');
    }

    yuan_success(yuan_res, {
      yuan_file_name: yuan_name,
      yuan_scene: yuan_parsed ? String(yuan_parsed.scene || '') : yuan_reply,
      yuan_tags: yuan_parsed && Array.isArray(yuan_parsed.tags) ? yuan_parsed.tags.slice(0, 10) : [],
      yuan_risks: yuan_parsed && Array.isArray(yuan_parsed.risks) ? yuan_parsed.risks.slice(0, 6) : [],
      yuan_advice: yuan_parsed ? String(yuan_parsed.advice || '') : '',
      yuan_reply,
      yuan_model: yuan_data.model || yuan_VISION_MODEL,
      yuan_usage: yuan_data.usage || null
    }, '图像识别完成');
  } catch (yuan_error) {
    console.error('[图像识别] 处理失败：', yuan_error);
    return yuan_fail(yuan_res, 502, `图像识别失败：${yuan_error.message}`);
  } finally {
    await yuan_fsp.unlink(yuan_req.file.path).catch(() => {});
  }
}

module.exports = { yuan_visionMiddleware, yuan_analyzeImage };
