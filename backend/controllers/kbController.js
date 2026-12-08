/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_fs = require('fs');
const yuan_fsp = require('fs/promises');
const yuan_path = require('path');
const yuan_multer = require('multer');
const { yuan_success, yuan_fail } = require('../utils/response');
const { yuan_chatCompletion } = require('../services/llmService');
const { yuan_ALLOWED_EXT, yuan_parseFile, yuan_splitText, yuan_embedTexts, yuan_retrieve } = require('../services/kbService');
const yuan_kbModel = require('../models/kbModel');

const yuan_UPLOAD_DIR = yuan_path.join(__dirname, '..', 'uploads', 'kb');
const yuan_MAX_SIZE = 10 * 1024 * 1024;
yuan_fs.mkdirSync(yuan_UPLOAD_DIR, { recursive: true });

const yuan_SYSTEM_PROMPT = [
  '你是「荒野求生科普站」的知识库客服助手。',
  '规则：',
  '1. 只能依据用户消息中提供的【资料】回答，不得使用资料以外的知识，也不得编造。',
  '2. 资料不足以回答时，直接说明“知识库中暂无相关内容”，并建议上传相关资料。',
  '3. 用简洁、可执行的中文分点回答，引用资料时在句末标注 [资料1]、[资料2]。'
].join('\n');

const yuan_storage = yuan_multer.diskStorage({
  destination(yuan_req, yuan_file, yuan_cb) {
    yuan_cb(null, yuan_UPLOAD_DIR);
  },
  filename(yuan_req, yuan_file, yuan_cb) {
    const yuan_ext = yuan_path.extname(yuan_file.originalname).toLowerCase();
    yuan_cb(null, `${Date.now()}-${Math.random().toString(16).slice(2, 10)}${yuan_ext}`);
  }
});

const yuan_upload = yuan_multer({
  storage: yuan_storage,
  limits: { fileSize: yuan_MAX_SIZE },
  fileFilter(yuan_req, yuan_file, yuan_cb) {
    const yuan_ext = yuan_path.extname(yuan_file.originalname).toLowerCase();
    if (!yuan_ALLOWED_EXT.includes(yuan_ext)) {
      return yuan_cb(new Error('仅支持 doc、docx、pdf、txt 格式的文件'));
    }
    yuan_cb(null, true);
  }
}).single('file');

function yuan_decodeName(yuan_name) {
  if (!yuan_name) return '';
  const yuan_utf8 = Buffer.from(yuan_name, 'latin1').toString('utf8');
  return yuan_utf8.includes('\uFFFD') ? yuan_name : yuan_utf8;
}

function yuan_uploadMiddleware(yuan_req, yuan_res, yuan_next) {
  yuan_upload(yuan_req, yuan_res, (yuan_error) => {
    if (yuan_error) {
      const yuan_msg = yuan_error.code === 'LIMIT_FILE_SIZE' ? '文件不能超过 10MB' : yuan_error.message;
      return yuan_fail(yuan_res, 400, yuan_msg);
    }
    yuan_next();
  });
}

async function yuan_uploadFile(yuan_req, yuan_res) {
  if (!yuan_req.file) {
    return yuan_fail(yuan_res, 400, '请选择要上传的文件（表单字段名 file）');
  }

  const yuan_originalName = yuan_decodeName(yuan_req.file.originalname);
  const yuan_ext = yuan_path.extname(yuan_originalName).toLowerCase() || yuan_path.extname(yuan_req.file.filename);

  try {
    const yuan_parsed = await yuan_parseFile(yuan_req.file.path, yuan_ext);
    const yuan_chunks = yuan_splitText(yuan_parsed.yuan_text);
    if (!yuan_chunks.length) {
      await yuan_fsp.unlink(yuan_req.file.path).catch(() => {});
      return yuan_fail(yuan_res, 400, '文件中没有解析出可用文本，请检查文件内容');
    }

    let yuan_vectors = [];
    try {
      yuan_vectors = await yuan_embedTexts(yuan_chunks);
    } catch (yuan_embedError) {
      console.warn('[知识库] 向量化失败，仅保存文本并降级为关键词检索：', yuan_embedError.message);
    }

    const yuan_fileId = await yuan_kbModel.yuan_createFile({
      name: yuan_originalName,
      fileType: yuan_ext.replace('.', ''),
      size: yuan_req.file.size,
      storedName: yuan_req.file.filename,
      charCount: yuan_parsed.yuan_text.replace(/\s/g, '').length,
      chunkCount: yuan_chunks.length,
      status: 'parsed',
      parser: yuan_parsed.yuan_parser
    });

    await yuan_kbModel.yuan_createChunks(
      yuan_fileId,
      yuan_chunks.map((yuan_content, yuan_index) => ({
        content: yuan_content,
        embedding: yuan_vectors[yuan_index] || null
      }))
    );

    const yuan_result = {
      yuan_id: yuan_fileId,
      yuan_name: yuan_originalName,
      yuan_file_type: yuan_ext.replace('.', ''),
      yuan_size: yuan_req.file.size,
      yuan_char_count: yuan_parsed.yuan_text.replace(/\s/g, '').length,
      yuan_chunk_count: yuan_chunks.length,
      yuan_embedded_count: yuan_vectors.length,
      yuan_parser: yuan_parsed.yuan_parser
    };

    console.log('[知识库] 文件解析完成：', yuan_result);
    yuan_success(yuan_res, yuan_result, '上传并解析成功');
  } catch (yuan_error) {
    console.error('[知识库] 文件解析失败：', yuan_error);
    await yuan_fsp.unlink(yuan_req.file.path).catch(() => {});
    return yuan_fail(yuan_res, 500, `文件解析失败：${yuan_error.message}`);
  }
}

async function yuan_getFiles(yuan_req, yuan_res) {
  const yuan_list = await yuan_kbModel.yuan_findFiles();
  yuan_success(yuan_res, { list: yuan_list, total: yuan_list.length });
}

async function yuan_deleteFile(yuan_req, yuan_res) {
  const yuan_id = parseInt(yuan_req.params.id, 10);
  if (!yuan_id) {
    return yuan_fail(yuan_res, 400, '文件 id 不合法');
  }

  const yuan_file = await yuan_kbModel.yuan_findFileById(yuan_id);
  if (!yuan_file) {
    return yuan_fail(yuan_res, 404, '知识库文件不存在');
  }

  await yuan_kbModel.yuan_deleteFile(yuan_id);
  const yuan_target = yuan_path.join(yuan_UPLOAD_DIR, yuan_file.yuan_stored_name);
  await yuan_fsp.unlink(yuan_target).catch((yuan_error) => {
    console.warn('[知识库] 物理文件删除失败：', yuan_error.message);
  });

  console.log(`[知识库] 已删除文件 #${yuan_id} ${yuan_file.yuan_name}`);
  yuan_success(yuan_res, { yuan_id, yuan_name: yuan_file.yuan_name }, '文件已删除');
}

async function yuan_ask(yuan_req, yuan_res) {
  const yuan_question = String(yuan_req.body.question || '').trim();
  if (!yuan_question) {
    return yuan_fail(yuan_res, 400, '请输入问题');
  }
  if (yuan_question.length > 500) {
    return yuan_fail(yuan_res, 400, '问题不能超过 500 字');
  }

  const yuan_chunks = await yuan_kbModel.yuan_findAllChunks();
  if (!yuan_chunks.length) {
    return yuan_fail(yuan_res, 400, '知识库为空，请先上传知识库文件');
  }

  try {
    const yuan_retrieved = await yuan_retrieve(yuan_question, yuan_chunks, yuan_req.body.topK);
    const yuan_sources = yuan_retrieved.yuan_list.map((yuan_chunk, yuan_index) => ({
      index: yuan_index + 1,
      file_id: yuan_chunk.yuan_file_id,
      file_name: yuan_chunk.yuan_file_name,
      chunk_index: yuan_chunk.yuan_chunk_index,
      score: yuan_chunk.yuan_score,
      content: yuan_chunk.yuan_content
    }));

    if (!yuan_sources.length) {
      return yuan_success(yuan_res, {
        yuan_answer: '知识库中暂无与该问题相关的内容，请换一种问法或先上传相关资料。',
        yuan_sources: [],
        yuan_mode: yuan_retrieved.yuan_mode,
        yuan_model: '',
        yuan_usage: null
      });
    }

    const yuan_context = yuan_sources
      .map((yuan_source) => `【资料${yuan_source.index}】来源：${yuan_source.file_name}（第 ${yuan_source.chunk_index + 1} 片段）\n${yuan_source.content}`)
      .join('\n\n');

    const yuan_result = await yuan_chatCompletion([
      { role: 'system', content: yuan_SYSTEM_PROMPT },
      { role: 'user', content: `以下是知识库检索到的资料：\n\n${yuan_context}\n\n用户问题：${yuan_question}\n\n请依据资料回答，并标注引用来源。` }
    ], { tag: '知识库问答', temperature: 0.2 });

    yuan_success(yuan_res, {
      yuan_answer: yuan_result.yuan_reply,
      yuan_sources: yuan_sources.map((yuan_source) => ({
        ...yuan_source,
        content: yuan_source.content.slice(0, 200)
      })),
      yuan_mode: yuan_retrieved.yuan_mode,
      yuan_model: yuan_result.yuan_model,
      yuan_usage: yuan_result.yuan_usage
    });
  } catch (yuan_error) {
    console.error('[知识库] 问答失败：', yuan_error);
    return yuan_fail(yuan_res, 502, `知识库问答失败：${yuan_error.message}`);
  }
}

module.exports = { yuan_uploadMiddleware, yuan_uploadFile, yuan_getFiles, yuan_deleteFile, yuan_ask };
