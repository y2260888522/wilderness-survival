/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_pool = require('../config/db');

async function yuan_createFile(yuan_data) {
  const [yuan_result] = await yuan_pool.query(
    `INSERT INTO yuan_kb_files
      (yuan_name, yuan_file_type, yuan_size, yuan_stored_name, yuan_char_count, yuan_chunk_count, yuan_status, yuan_parser)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      yuan_data.name,
      yuan_data.fileType,
      yuan_data.size,
      yuan_data.storedName,
      yuan_data.charCount,
      yuan_data.chunkCount,
      yuan_data.status || 'parsed',
      yuan_data.parser || ''
    ]
  );
  return yuan_result.insertId;
}

async function yuan_createChunks(yuan_fileId, yuan_chunks) {
  if (!yuan_chunks.length) return 0;

  const yuan_values = yuan_chunks.map((yuan_chunk, yuan_index) => [
    yuan_fileId,
    yuan_index,
    yuan_chunk.content,
    yuan_chunk.embedding ? JSON.stringify(yuan_chunk.embedding) : null
  ]);

  await yuan_pool.query(
    'INSERT INTO yuan_kb_chunks (yuan_file_id, yuan_chunk_index, yuan_content, yuan_embedding) VALUES ?',
    [yuan_values]
  );
  return yuan_values.length;
}

async function yuan_findFiles() {
  const [yuan_rows] = await yuan_pool.query(
    `SELECT yuan_id, yuan_name, yuan_file_type, yuan_size, yuan_char_count, yuan_chunk_count,
            yuan_status, yuan_parser, yuan_created_at
     FROM yuan_kb_files
     ORDER BY yuan_id DESC`
  );
  return yuan_rows;
}

async function yuan_findFileById(yuan_id) {
  const [yuan_rows] = await yuan_pool.query(
    'SELECT yuan_id, yuan_name, yuan_stored_name FROM yuan_kb_files WHERE yuan_id = ?',
    [yuan_id]
  );
  return yuan_rows[0] || null;
}

async function yuan_deleteFile(yuan_id) {
  await yuan_pool.query('DELETE FROM yuan_kb_chunks WHERE yuan_file_id = ?', [yuan_id]);
  await yuan_pool.query('DELETE FROM yuan_kb_files WHERE yuan_id = ?', [yuan_id]);
}

async function yuan_findAllChunks() {
  const [yuan_rows] = await yuan_pool.query(
    `SELECT c.yuan_id, c.yuan_file_id, c.yuan_chunk_index, c.yuan_content, c.yuan_embedding,
            f.yuan_name AS yuan_file_name
     FROM yuan_kb_chunks c
     JOIN yuan_kb_files f ON f.yuan_id = c.yuan_file_id
     ORDER BY c.yuan_file_id DESC, c.yuan_chunk_index ASC`
  );
  return yuan_rows;
}

module.exports = {
  yuan_createFile,
  yuan_createChunks,
  yuan_findFiles,
  yuan_findFileById,
  yuan_deleteFile,
  yuan_findAllChunks
};
