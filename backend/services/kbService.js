/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 知识库服务：文档解析、文本切分、向量化与相关性检索 */
const yang_fs = require('fs/promises');
const yang_WordExtractor = require('word-extractor');
const yang_pdfParse = require('pdf-parse');
const { yang_createEmbeddings } = require('./llmService');

const yang_ALLOWED_EXT = ['.doc', '.docx', '.pdf', '.txt'];
const yang_CHUNK_SIZE = 520;
const yang_CHUNK_OVERLAP = 80;
const yang_EMBED_BATCH = 16;

async function yang_parseFile(yang_filePath, yang_ext) {
  if (yang_ext === '.txt') {
    const yang_text = await yang_fs.readFile(yang_filePath, 'utf8');
    return { yang_text, yang_parser: 'txt' };
  }

  if (yang_ext === '.doc' || yang_ext === '.docx') {
    const yang_extractor = new yang_WordExtractor();
    const yang_doc = await yang_extractor.extract(yang_filePath);
    return { yang_text: yang_doc.getBody(), yang_parser: 'word-extractor' };
  }

  if (yang_ext === '.pdf') {
    const yang_buffer = await yang_fs.readFile(yang_filePath);
    const yang_parsed = await yang_pdfParse(yang_buffer);
    return { yang_text: yang_parsed.text, yang_parser: 'pdf-parse' };
  }

  throw new Error(`不支持的文件类型：${yang_ext}`);
}

function yang_splitText(yang_text) {
  const yang_cleanText = String(yang_text || '')
    .replace(/\r/g, '')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  if (!yang_cleanText) return [];

  const yang_paragraphs = yang_cleanText
    .split(/\n+/)
    .map((yang_item) => yang_item.trim())
    .filter(Boolean);

  const yang_chunks = [];
  let yang_buffer = '';

  function yang_pushBuffer() {
    if (yang_buffer.trim()) {
      yang_chunks.push(yang_buffer.trim());
    }
    yang_buffer = '';
  }

  yang_paragraphs.forEach((yang_paragraph) => {
    if (yang_paragraph.length > yang_CHUNK_SIZE) {
      yang_pushBuffer();
      for (let yang_start = 0; yang_start < yang_paragraph.length; yang_start += yang_CHUNK_SIZE - yang_CHUNK_OVERLAP) {
        yang_chunks.push(yang_paragraph.slice(yang_start, yang_start + yang_CHUNK_SIZE));
      }
      return;
    }

    if ((yang_buffer + '\n' + yang_paragraph).length > yang_CHUNK_SIZE) {
      yang_pushBuffer();
    }
    yang_buffer = yang_buffer ? `${yang_buffer}\n${yang_paragraph}` : yang_paragraph;
  });
  yang_pushBuffer();

  return yang_chunks.filter((yang_chunk) => yang_chunk.length >= 20);
}

async function yang_embedTexts(yang_texts) {
  const yang_vectors = [];
  for (let yang_start = 0; yang_start < yang_texts.length; yang_start += yang_EMBED_BATCH) {
    const yang_batch = yang_texts.slice(yang_start, yang_start + yang_EMBED_BATCH);
    const yang_part = await yang_createEmbeddings(yang_batch);
    yang_vectors.push(...yang_part);
  }
  return yang_vectors;
}

function yang_cosine(yang_a, yang_b) {
  if (!Array.isArray(yang_a) || !Array.isArray(yang_b) || yang_a.length !== yang_b.length) return 0;
  let yang_dot = 0;
  let yang_normA = 0;
  let yang_normB = 0;
  for (let yang_i = 0; yang_i < yang_a.length; yang_i += 1) {
    yang_dot += yang_a[yang_i] * yang_b[yang_i];
    yang_normA += yang_a[yang_i] ** 2;
    yang_normB += yang_b[yang_i] ** 2;
  }
  if (!yang_normA || !yang_normB) return 0;
  return yang_dot / (Math.sqrt(yang_normA) * Math.sqrt(yang_normB));
}

function yang_bigrams(yang_text) {
  const yang_clean = String(yang_text || '').replace(/[\s，。、；：！？,.;:!?"'()（）【】\[\]]/g, '');
  const yang_result = new Set();
  for (let yang_i = 0; yang_i < yang_clean.length - 1; yang_i += 1) {
    yang_result.add(yang_clean.slice(yang_i, yang_i + 2));
  }
  return yang_result;
}

function yang_keywordScore(yang_question, yang_content) {
  const yang_questionGrams = yang_bigrams(yang_question);
  if (!yang_questionGrams.size) return 0;
  const yang_contentGrams = yang_bigrams(yang_content);
  let yang_hit = 0;
  yang_questionGrams.forEach((yang_gram) => {
    if (yang_contentGrams.has(yang_gram)) yang_hit += 1;
  });
  return yang_hit / yang_questionGrams.size;
}

async function yang_retrieve(yang_question, yang_chunks, yang_topK) {
  const yang_top = Math.min(8, Math.max(1, yang_topK || 4));
  let yang_questionVector = null;
  let yang_mode = 'keyword';

  try {
    const yang_vectors = await yang_createEmbeddings([yang_question]);
    yang_questionVector = yang_vectors[0] || null;
    if (yang_questionVector) yang_mode = 'embedding';
  } catch (yang_error) {
    console.warn('[知识库] 问题向量化失败，改用关键词检索：', yang_error.message);
  }

  const yang_scored = yang_chunks.map((yang_chunk) => {
    let yang_score = 0;
    if (yang_mode === 'embedding') {
      let yang_embedding = null;
      try {
        yang_embedding = yang_chunk.yang_embedding ? JSON.parse(yang_chunk.yang_embedding) : null;
      } catch (yang_parseError) {
        yang_embedding = null;
      }
      yang_score = yang_embedding ? yang_cosine(yang_questionVector, yang_embedding) : 0;
    }
    if (!yang_score) {
      yang_score = yang_keywordScore(yang_question, yang_chunk.yang_content);
    }
    return { ...yang_chunk, yang_score: Number(yang_score.toFixed(4)) };
  });

  yang_scored.sort((yang_a, yang_b) => yang_b.yang_score - yang_a.yang_score);
  const yang_result = yang_scored.filter((yang_chunk) => yang_chunk.yang_score > 0).slice(0, yang_top);

  console.log(`[知识库] 检索方式：${yang_mode}，命中 ${yang_result.length} 条：`,
    yang_result.map((yang_chunk) => `${yang_chunk.yang_file_name}#${yang_chunk.yang_chunk_index}(${yang_chunk.yang_score})`).join('，') || '无');

  return { yang_list: yang_result, yang_mode };
}

module.exports = { yang_ALLOWED_EXT, yang_parseFile, yang_splitText, yang_embedTexts, yang_retrieve };
