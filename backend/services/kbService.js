/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 知识库服务：文档解析、文本切分、向量化与相关性检索 */
const yuan_fs = require('fs/promises');
const yuan_WordExtractor = require('word-extractor');
const yuan_pdfParse = require('pdf-parse');
const { yuan_createEmbeddings } = require('./llmService');

const yuan_ALLOWED_EXT = ['.doc', '.docx', '.pdf', '.txt'];
const yuan_CHUNK_SIZE = 520;
const yuan_CHUNK_OVERLAP = 80;
const yuan_EMBED_BATCH = 16;

async function yuan_parseFile(yuan_filePath, yuan_ext) {
  if (yuan_ext === '.txt') {
    const yuan_text = await yuan_fs.readFile(yuan_filePath, 'utf8');
    return { yuan_text, yuan_parser: 'txt' };
  }

  if (yuan_ext === '.doc' || yuan_ext === '.docx') {
    const yuan_extractor = new yuan_WordExtractor();
    const yuan_doc = await yuan_extractor.extract(yuan_filePath);
    return { yuan_text: yuan_doc.getBody(), yuan_parser: 'word-extractor' };
  }

  if (yuan_ext === '.pdf') {
    const yuan_buffer = await yuan_fs.readFile(yuan_filePath);
    const yuan_parsed = await yuan_pdfParse(yuan_buffer);
    return { yuan_text: yuan_parsed.text, yuan_parser: 'pdf-parse' };
  }

  throw new Error(`不支持的文件类型：${yuan_ext}`);
}

function yuan_splitText(yuan_text) {
  const yuan_cleanText = String(yuan_text || '')
    .replace(/\r/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!yuan_cleanText) return [];

  const yuan_paragraphs = yuan_cleanText
    .split(/\n+/)
    .map((yuan_item) => yuan_item.trim())
    .filter(Boolean);

  const yuan_chunks = [];
  let yuan_buffer = '';

  function yuan_pushBuffer() {
    if (yuan_buffer.trim()) {
      yuan_chunks.push(yuan_buffer.trim());
    }
    yuan_buffer = '';
  }

  yuan_paragraphs.forEach((yuan_paragraph) => {
    if (yuan_paragraph.length > yuan_CHUNK_SIZE) {
      yuan_pushBuffer();
      for (let yuan_start = 0; yuan_start < yuan_paragraph.length; yuan_start += yuan_CHUNK_SIZE - yuan_CHUNK_OVERLAP) {
        yuan_chunks.push(yuan_paragraph.slice(yuan_start, yuan_start + yuan_CHUNK_SIZE));
      }
      return;
    }

    if ((yuan_buffer + '\n' + yuan_paragraph).length > yuan_CHUNK_SIZE) {
      yuan_pushBuffer();
    }
    yuan_buffer = yuan_buffer ? `${yuan_buffer}\n${yuan_paragraph}` : yuan_paragraph;
  });
  yuan_pushBuffer();

  return yuan_chunks.filter((yuan_chunk) => yuan_chunk.length >= 20);
}

async function yuan_embedTexts(yuan_texts) {
  const yuan_vectors = [];
  for (let yuan_start = 0; yuan_start < yuan_texts.length; yuan_start += yuan_EMBED_BATCH) {
    const yuan_batch = yuan_texts.slice(yuan_start, yuan_start + yuan_EMBED_BATCH);
    const yuan_part = await yuan_createEmbeddings(yuan_batch);
    yuan_vectors.push(...yuan_part);
  }
  return yuan_vectors;
}

function yuan_cosine(yuan_a, yuan_b) {
  if (!Array.isArray(yuan_a) || !Array.isArray(yuan_b) || yuan_a.length !== yuan_b.length) return 0;
  let yuan_dot = 0;
  let yuan_normA = 0;
  let yuan_normB = 0;
  for (let yuan_i = 0; yuan_i < yuan_a.length; yuan_i += 1) {
    yuan_dot += yuan_a[yuan_i] * yuan_b[yuan_i];
    yuan_normA += yuan_a[yuan_i] ** 2;
    yuan_normB += yuan_b[yuan_i] ** 2;
  }
  if (!yuan_normA || !yuan_normB) return 0;
  return yuan_dot / (Math.sqrt(yuan_normA) * Math.sqrt(yuan_normB));
}

function yuan_bigrams(yuan_text) {
  const yuan_clean = String(yuan_text || '').replace(/[\s，。、；：！？,.;:!?"'()（）【】\[\]]/g, '');
  const yuan_result = new Set();
  for (let yuan_i = 0; yuan_i < yuan_clean.length - 1; yuan_i += 1) {
    yuan_result.add(yuan_clean.slice(yuan_i, yuan_i + 2));
  }
  return yuan_result;
}

function yuan_keywordScore(yuan_question, yuan_content) {
  const yuan_questionGrams = yuan_bigrams(yuan_question);
  if (!yuan_questionGrams.size) return 0;
  const yuan_contentGrams = yuan_bigrams(yuan_content);
  let yuan_hit = 0;
  yuan_questionGrams.forEach((yuan_gram) => {
    if (yuan_contentGrams.has(yuan_gram)) yuan_hit += 1;
  });
  return yuan_hit / yuan_questionGrams.size;
}

async function yuan_retrieve(yuan_question, yuan_chunks, yuan_topK) {
  const yuan_top = Math.min(8, Math.max(1, yuan_topK || 4));
  let yuan_questionVector = null;
  let yuan_mode = 'keyword';

  try {
    const yuan_vectors = await yuan_createEmbeddings([yuan_question]);
    yuan_questionVector = yuan_vectors[0] || null;
    if (yuan_questionVector) yuan_mode = 'embedding';
  } catch (yuan_error) {
    console.warn('[知识库] 问题向量化失败，改用关键词检索：', yuan_error.message);
  }

  const yuan_scored = yuan_chunks.map((yuan_chunk) => {
    let yuan_score = 0;
    if (yuan_mode === 'embedding') {
      let yuan_embedding = null;
      try {
        yuan_embedding = yuan_chunk.yuan_embedding ? JSON.parse(yuan_chunk.yuan_embedding) : null;
      } catch (yuan_parseError) {
        yuan_embedding = null;
      }
      yuan_score = yuan_embedding ? yuan_cosine(yuan_questionVector, yuan_embedding) : 0;
    }
    if (!yuan_score) {
      yuan_score = yuan_keywordScore(yuan_question, yuan_chunk.yuan_content);
    }
    return { ...yuan_chunk, yuan_score: Number(yuan_score.toFixed(4)) };
  });

  yuan_scored.sort((yuan_a, yuan_b) => yuan_b.yuan_score - yuan_a.yuan_score);
  const yuan_result = yuan_scored.filter((yuan_chunk) => yuan_chunk.yuan_score > 0).slice(0, yuan_top);

  console.log(`[知识库] 检索方式：${yuan_mode}，命中 ${yuan_result.length} 条：`,
    yuan_result.map((yuan_chunk) => `${yuan_chunk.yuan_file_name}#${yuan_chunk.yuan_chunk_index}(${yuan_chunk.yuan_score})`).join('，') || '无');

  return { yuan_list: yuan_result, yuan_mode };
}

module.exports = { yuan_ALLOWED_EXT, yuan_parseFile, yuan_splitText, yuan_embedTexts, yuan_retrieve };
