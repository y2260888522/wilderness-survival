/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_fs = require('fs');
const yang_fsp = require('fs/promises');
const yang_path = require('path');
const yang_multer = require('multer');
const { yang_success, yang_fail } = require('../utils/response');
const { yang_chatCompletion } = require('../services/llmService');
const { yang_ALLOWED_EXT, yang_parseFile, yang_splitText, yang_embedTexts, yang_retrieve } = require('../services/kbService');
const yang_kbModel = require('../models/kbModel');

const yang_UPLOAD_DIR = yang_path.join(__dirname, '..', 'uploads', 'kb');
const yang_MAX_SIZE = 10 * 1024 * 1024;
yang_fs.mkdirSync(yang_UPLOAD_DIR, { recursive: true });

const yang_SYSTEM_PROMPT = [
  '你是「荒野求生科普站」的知识库客服助手。',
  '规则：',
  '1. 只能依据用户消息中提供的【资料】回答，不得使用资料以外的知识，也不得编造。',
  '2. 资料不足以回答时，直接说明“知识库中暂无相关内容”，并建议上传相关资料。',
  '3. 用简洁、可执行的中文分点回答，引用资料时在句末标注 [资料1]、[资料2]。'
].join('\n');

const yang_storage = yang_multer.diskStorage({
  destination(yang_req, yang_file, yang_cb) {
    yang_cb(null, yang_UPLOAD_DIR);
  },
  filename(yang_req, yang_file, yang_cb) {
    const yang_ext = yang_path.extname(yang_file.originalname).toLowerCase();
    yang_cb(null, `${Date.now()}-${Math.random().toString(16).slice(2, 10)}${yang_ext}`);
  }
});

const yang_upload = yang_multer({
  storage: yang_storage,
  limits: { fileSize: yang_MAX_SIZE },
  fileFilter(yang_req, yang_file, yang_cb) {
    const yang_ext = yang_path.extname(yang_file.originalname).toLowerCase();
    if (!yang_ALLOWED_EXT.includes(yang_ext)) {
      return yang_cb(new Error('仅支持 doc、docx、pdf、txt 格式的文件'));
    }
    yang_cb(null, true);
  }
}).single('file');

function yang_decodeName(yang_name) {
  if (!yang_name) return '';
  const yang_utf8 = Buffer.from(yang_name, 'latin1').toString('utf8');
  return yang_utf8.includes('\uFFFD') ? yang_name : yang_utf8;
}

function yang_uploadMiddleware(yang_req, yang_res, yang_next) {
  yang_upload(yang_req, yang_res, (yang_error) => {
    if (yang_error) {
      const yang_msg = yang_error.code === 'LIMIT_FILE_SIZE' ? '文件不能超过 10MB' : yang_error.message;
      return yang_fail(yang_res, 400, yang_msg);
    }
    yang_next();
  });
}

async function yang_uploadFile(yang_req, yang_res) {
  if (!yang_req.file) {
    return yang_fail(yang_res, 400, '请选择要上传的文件（表单字段名 file）');
  }

  const yang_originalName = yang_decodeName(yang_req.file.originalname);
  const yang_ext = yang_path.extname(yang_originalName).toLowerCase() || yang_path.extname(yang_req.file.filename);

  try {
    const yang_parsed = await yang_parseFile(yang_req.file.path, yang_ext);
    const yang_chunks = yang_splitText(yang_parsed.yang_text);
    if (!yang_chunks.length) {
      await yang_fsp.unlink(yang_req.file.path).catch(() => {});
      return yang_fail(yang_res, 400, '文件中没有解析出可用文本，请检查文件内容');
    }

    let yang_vectors = [];
    try {
      yang_vectors = await yang_embedTexts(yang_chunks);
    } catch (yang_embedError) {
      console.warn('[知识库] 向量化失败，仅保存文本并降级为关键词检索：', yang_embedError.message);
    }

    const yang_fileId = await yang_kbModel.yang_createFile({
      name: yang_originalName,
      fileType: yang_ext.replace('.', ''),
      size: yang_req.file.size,
      storedName: yang_req.file.filename,
      charCount: yang_parsed.yang_text.replace(/\s/g, '').length,
      chunkCount: yang_chunks.length,
      status: 'parsed',
      parser: yang_parsed.yang_parser
    });

    await yang_kbModel.yang_createChunks(
      yang_fileId,
      yang_chunks.map((yang_content, yang_index) => ({
        content: yang_content,
        embedding: yang_vectors[yang_index] || null
      }))
    );

    const yang_result = {
      yang_id: yang_fileId,
      yang_name: yang_originalName,
      yang_file_type: yang_ext.replace('.', ''),
      yang_size: yang_req.file.size,
      yang_char_count: yang_parsed.yang_text.replace(/\s/g, '').length,
      yang_chunk_count: yang_chunks.length,
      yang_embedded_count: yang_vectors.length,
      yang_parser: yang_parsed.yang_parser
    };

    console.log('[知识库] 文件解析完成：', yang_result);
    yang_success(yang_res, yang_result, '上传并解析成功');
  } catch (yang_error) {
    console.error('[知识库] 文件解析失败：', yang_error);
    await yang_fsp.unlink(yang_req.file.path).catch(() => {});
    return yang_fail(yang_res, 500, `文件解析失败：${yang_error.message}`);
  }
}

async function yang_getFiles(yang_req, yang_res) {
  const yang_list = await yang_kbModel.yang_findFiles();
  yang_success(yang_res, { list: yang_list, total: yang_list.length });
}

async function yang_deleteFile(yang_req, yang_res) {
  const yang_id = parseInt(yang_req.params.id, 10);
  if (!yang_id) {
    return yang_fail(yang_res, 400, '文件 id 不合法');
  }

  const yang_file = await yang_kbModel.yang_findFileById(yang_id);
  if (!yang_file) {
    return yang_fail(yang_res, 404, '知识库文件不存在');
  }

  await yang_kbModel.yang_deleteFile(yang_id);
  const yang_target = yang_path.join(yang_UPLOAD_DIR, yang_file.yang_stored_name);
  await yang_fsp.unlink(yang_target).catch((yang_error) => {
    console.warn('[知识库] 物理文件删除失败：', yang_error.message);
  });

  console.log(`[知识库] 已删除文件 #${yang_id} ${yang_file.yang_name}`);
  yang_success(yang_res, { yang_id, yang_name: yang_file.yang_name }, '文件已删除');
}

async function yang_ask(yang_req, yang_res) {
  const yang_question = String(yang_req.body.question || '').trim();
  if (!yang_question) {
    return yang_fail(yang_res, 400, '请输入问题');
  }
  if (yang_question.length > 500) {
    return yang_fail(yang_res, 400, '问题不能超过 500 字');
  }

  const yang_chunks = await yang_kbModel.yang_findAllChunks();
  if (!yang_chunks.length) {
    return yang_fail(yang_res, 400, '知识库为空，请先上传知识库文件');
  }

  try {
    const yang_retrieved = await yang_retrieve(yang_question, yang_chunks, yang_req.body.topK);
    const yang_sources = yang_retrieved.yang_list.map((yang_chunk, yang_index) => ({
      index: yang_index + 1,
      file_id: yang_chunk.yang_file_id,
      file_name: yang_chunk.yang_file_name,
      chunk_index: yang_chunk.yang_chunk_index,
      score: yang_chunk.yang_score,
      content: yang_chunk.yang_content
    }));

    if (!yang_sources.length) {
      return yang_success(yang_res, {
        yang_answer: '知识库中暂无与该问题相关的内容，请换一种问法或先上传相关资料。',
        yang_sources: [],
        yang_mode: yang_retrieved.yang_mode,
        yang_model: '',
        yang_usage: null
      });
    }

    const yang_context = yang_sources
      .map((yang_source) => `【资料${yang_source.index}】来源：${yang_source.file_name}（第 ${yang_source.chunk_index + 1} 片段）\n${yang_source.content}`)
      .join('\n\n');

    const yang_result = await yang_chatCompletion([
      { role: 'system', content: yang_SYSTEM_PROMPT },
      { role: 'user', content: `以下是知识库检索到的资料：\n\n${yang_context}\n\n用户问题：${yang_question}\n\n请依据资料回答，并标注引用来源。` }
    ], { tag: '知识库问答', temperature: 0.2 });

    yang_success(yang_res, {
      yang_answer: yang_result.yang_reply,
      yang_sources: yang_sources.map((yang_source) => ({
        ...yang_source,
        content: yang_source.content.slice(0, 200)
      })),
      yang_mode: yang_retrieved.yang_mode,
      yang_model: yang_result.yang_model,
      yang_usage: yang_result.yang_usage
    });
  } catch (yang_error) {
    console.error('[知识库] 问答失败：', yang_error);
    return yang_fail(yang_res, 502, `知识库问答失败：${yang_error.message}`);
  }
}

module.exports = { yang_uploadMiddleware, yang_uploadFile, yang_getFiles, yang_deleteFile, yang_ask };
