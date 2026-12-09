/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_fs = require('fs');
const yang_fsp = require('fs/promises');
const yang_path = require('path');
const yang_multer = require('multer');
const { yang_success, yang_fail } = require('../utils/response');

const yang_UPLOAD_DIR = yang_path.join(__dirname, '..', 'uploads', 'audio');
const yang_MAX_SIZE = 10 * 1024 * 1024;
const yang_AUDIO_URL = process.env.AUDIO_API_URL || 'https://api.siliconflow.cn/v1/audio/transcriptions';
const yang_AUDIO_MODEL = process.env.AUDIO_MODEL || 'FunAudioLLM/SenseVoiceSmall';
yang_fs.mkdirSync(yang_UPLOAD_DIR, { recursive: true });

const yang_storage = yang_multer.diskStorage({
  destination(yang_req, yang_file, yang_cb) {
    yang_cb(null, yang_UPLOAD_DIR);
  },
  filename(yang_req, yang_file, yang_cb) {
    const yang_ext = yang_path.extname(yang_file.originalname).toLowerCase() || '.wav';
    yang_cb(null, `${Date.now()}-${Math.random().toString(16).slice(2, 10)}${yang_ext}`);
  }
});

const yang_upload = yang_multer({
  storage: yang_storage,
  limits: { fileSize: yang_MAX_SIZE },
  fileFilter(yang_req, yang_file, yang_cb) {
    const yang_ext = yang_path.extname(yang_file.originalname).toLowerCase();
    if (!['.wav', '.mp3', '.m4a', '.webm', '.ogg', '.flac'].includes(yang_ext)) {
      return yang_cb(new Error('仅支持 wav、mp3、m4a、webm、ogg、flac 格式的音频'));
    }
    yang_cb(null, true);
  }
}).single('audio');

function yang_decodeName(yang_name) {
  if (!yang_name) return '';
  const yang_utf8 = Buffer.from(yang_name, 'latin1').toString('utf8');
  return yang_utf8.includes('\uFFFD') ? yang_name : yang_utf8;
}

function yang_audioMiddleware(yang_req, yang_res, yang_next) {
  yang_upload(yang_req, yang_res, (yang_error) => {
    if (yang_error) {
      const yang_msg = yang_error.code === 'LIMIT_FILE_SIZE' ? '音频不能超过 10MB' : yang_error.message;
      return yang_fail(yang_res, 400, yang_msg);
    }
    yang_next();
  });
}

function yang_mimeOf(yang_ext) {
  const yang_map = {
    '.wav': 'audio/wav',
    '.mp3': 'audio/mpeg',
    '.m4a': 'audio/mp4',
    '.webm': 'audio/webm',
    '.ogg': 'audio/ogg',
    '.flac': 'audio/flac'
  };
  return yang_map[yang_ext] || 'application/octet-stream';
}

async function yang_transcribe(yang_req, yang_res) {
  if (!yang_req.file) {
    return yang_fail(yang_res, 400, '请选择要识别的音频（表单字段名 audio）');
  }

  const yang_apiKey = process.env.SILICONFLOW_API_KEY;
  if (!yang_apiKey) {
    await yang_fsp.unlink(yang_req.file.path).catch(() => {});
    return yang_fail(yang_res, 500, '未配置 SILICONFLOW_API_KEY，请在 backend/.env 中填写');
  }

  const yang_ext = yang_path.extname(yang_req.file.filename).toLowerCase();
  const yang_name = yang_decodeName(yang_req.file.originalname);

  try {
    const yang_buffer = await yang_fsp.readFile(yang_req.file.path);
    const yang_form = new FormData();
    yang_form.append('model', yang_AUDIO_MODEL);
    yang_form.append('file', new Blob([yang_buffer], { type: yang_mimeOf(yang_ext) }), yang_name || `audio${yang_ext}`);

    console.log('[语音识别] 发送给大模型的数据：', JSON.stringify({
      url: yang_AUDIO_URL,
      model: yang_AUDIO_MODEL,
      fileName: yang_name,
      fileSize: yang_req.file.size,
      mimeType: yang_mimeOf(yang_ext)
    }, null, 2));

    const yang_response = await fetch(yang_AUDIO_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${yang_apiKey}` },
      body: yang_form,
      signal: AbortSignal.timeout(120000)
    });

    const yang_text = await yang_response.text();
    let yang_data = null;
    try {
      yang_data = JSON.parse(yang_text);
    } catch (yang_error) {
      console.error('[语音识别] 响应不是合法 JSON：', yang_text.slice(0, 300));
      return yang_fail(yang_res, 502, `语音识别失败：返回内容无法解析（HTTP ${yang_response.status}）`);
    }

    console.log('[语音识别] 从大模型接收到的数据：', JSON.stringify(yang_data, null, 2));

    if (!yang_response.ok) {
      const yang_reason = yang_data.message || yang_data.error?.message || `HTTP ${yang_response.status}`;
      return yang_fail(yang_res, 502, `语音识别失败：${yang_reason}`);
    }

    yang_success(yang_res, {
      yang_file_name: yang_name,
      yang_text: yang_data.text || '',
      yang_language: yang_data.language || '',
      yang_seconds: yang_data.usage?.seconds || null,
      yang_model: yang_AUDIO_MODEL
    }, yang_data.text ? '语音识别完成' : '未识别到语音内容');
  } catch (yang_error) {
    console.error('[语音识别] 处理失败：', yang_error);
    return yang_fail(yang_res, 502, `语音识别失败：${yang_error.message}`);
  } finally {
    await yang_fsp.unlink(yang_req.file.path).catch(() => {});
  }
}

module.exports = { yang_audioMiddleware, yang_transcribe };
