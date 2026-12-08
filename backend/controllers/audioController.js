/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_fs = require('fs');
const yuan_fsp = require('fs/promises');
const yuan_path = require('path');
const yuan_multer = require('multer');
const { yuan_success, yuan_fail } = require('../utils/response');

const yuan_UPLOAD_DIR = yuan_path.join(__dirname, '..', 'uploads', 'audio');
const yuan_MAX_SIZE = 10 * 1024 * 1024;
const yuan_AUDIO_URL = process.env.AUDIO_API_URL || 'https://api.siliconflow.cn/v1/audio/transcriptions';
const yuan_AUDIO_MODEL = process.env.AUDIO_MODEL || 'FunAudioLLM/SenseVoiceSmall';
yuan_fs.mkdirSync(yuan_UPLOAD_DIR, { recursive: true });

const yuan_storage = yuan_multer.diskStorage({
  destination(yuan_req, yuan_file, yuan_cb) {
    yuan_cb(null, yuan_UPLOAD_DIR);
  },
  filename(yuan_req, yuan_file, yuan_cb) {
    const yuan_ext = yuan_path.extname(yuan_file.originalname).toLowerCase() || '.wav';
    yuan_cb(null, `${Date.now()}-${Math.random().toString(16).slice(2, 10)}${yuan_ext}`);
  }
});

const yuan_upload = yuan_multer({
  storage: yuan_storage,
  limits: { fileSize: yuan_MAX_SIZE },
  fileFilter(yuan_req, yuan_file, yuan_cb) {
    const yuan_ext = yuan_path.extname(yuan_file.originalname).toLowerCase();
    if (!['.wav', '.mp3', '.m4a', '.webm', '.ogg', '.flac'].includes(yuan_ext)) {
      return yuan_cb(new Error('仅支持 wav、mp3、m4a、webm、ogg、flac 格式的音频'));
    }
    yuan_cb(null, true);
  }
}).single('audio');

function yuan_decodeName(yuan_name) {
  if (!yuan_name) return '';
  const yuan_utf8 = Buffer.from(yuan_name, 'latin1').toString('utf8');
  return yuan_utf8.includes('\uFFFD') ? yuan_name : yuan_utf8;
}

function yuan_audioMiddleware(yuan_req, yuan_res, yuan_next) {
  yuan_upload(yuan_req, yuan_res, (yuan_error) => {
    if (yuan_error) {
      const yuan_msg = yuan_error.code === 'LIMIT_FILE_SIZE' ? '音频不能超过 10MB' : yuan_error.message;
      return yuan_fail(yuan_res, 400, yuan_msg);
    }
    yuan_next();
  });
}

function yuan_mimeOf(yuan_ext) {
  const yuan_map = {
    '.wav': 'audio/wav',
    '.mp3': 'audio/mpeg',
    '.m4a': 'audio/mp4',
    '.webm': 'audio/webm',
    '.ogg': 'audio/ogg',
    '.flac': 'audio/flac'
  };
  return yuan_map[yuan_ext] || 'application/octet-stream';
}

async function yuan_transcribe(yuan_req, yuan_res) {
  if (!yuan_req.file) {
    return yuan_fail(yuan_res, 400, '请选择要识别的音频（表单字段名 audio）');
  }

  const yuan_apiKey = process.env.SILICONFLOW_API_KEY;
  if (!yuan_apiKey) {
    await yuan_fsp.unlink(yuan_req.file.path).catch(() => {});
    return yuan_fail(yuan_res, 500, '未配置 SILICONFLOW_API_KEY，请在 backend/.env 中填写');
  }

  const yuan_ext = yuan_path.extname(yuan_req.file.filename).toLowerCase();
  const yuan_name = yuan_decodeName(yuan_req.file.originalname);

  try {
    const yuan_buffer = await yuan_fsp.readFile(yuan_req.file.path);
    const yuan_form = new FormData();
    yuan_form.append('model', yuan_AUDIO_MODEL);
    yuan_form.append('file', new Blob([yuan_buffer], { type: yuan_mimeOf(yuan_ext) }), yuan_name || `audio${yuan_ext}`);

    console.log('[语音识别] 发送给大模型的数据：', JSON.stringify({
      url: yuan_AUDIO_URL,
      model: yuan_AUDIO_MODEL,
      fileName: yuan_name,
      fileSize: yuan_req.file.size,
      mimeType: yuan_mimeOf(yuan_ext)
    }, null, 2));

    const yuan_response = await fetch(yuan_AUDIO_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${yuan_apiKey}` },
      body: yuan_form,
      signal: AbortSignal.timeout(120000)
    });

    const yuan_text = await yuan_response.text();
    let yuan_data = null;
    try {
      yuan_data = JSON.parse(yuan_text);
    } catch (yuan_error) {
      console.error('[语音识别] 响应不是合法 JSON：', yuan_text.slice(0, 300));
      return yuan_fail(yuan_res, 502, `语音识别失败：返回内容无法解析（HTTP ${yuan_response.status}）`);
    }

    console.log('[语音识别] 从大模型接收到的数据：', JSON.stringify(yuan_data, null, 2));

    if (!yuan_response.ok) {
      const yuan_reason = yuan_data.message || yuan_data.error?.message || `HTTP ${yuan_response.status}`;
      return yuan_fail(yuan_res, 502, `语音识别失败：${yuan_reason}`);
    }

    yuan_success(yuan_res, {
      yuan_file_name: yuan_name,
      yuan_text: yuan_data.text || '',
      yuan_language: yuan_data.language || '',
      yuan_seconds: yuan_data.usage?.seconds || null,
      yuan_model: yuan_AUDIO_MODEL
    }, yuan_data.text ? '语音识别完成' : '未识别到语音内容');
  } catch (yuan_error) {
    console.error('[语音识别] 处理失败：', yuan_error);
    return yuan_fail(yuan_res, 502, `语音识别失败：${yuan_error.message}`);
  } finally {
    await yuan_fsp.unlink(yuan_req.file.path).catch(() => {});
  }
}

module.exports = { yuan_audioMiddleware, yuan_transcribe };
