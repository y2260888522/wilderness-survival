/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_pool = require('../config/db');

async function yang_createFile(yang_data) {
  const [yang_result] = await yang_pool.query(
    `INSERT INTO yang_kb_files
      (yang_name, yang_file_type, yang_size, yang_stored_name, yang_char_count, yang_chunk_count, yang_status, yang_parser)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      yang_data.name,
      yang_data.fileType,
      yang_data.size,
      yang_data.storedName,
      yang_data.charCount,
      yang_data.chunkCount,
      yang_data.status || 'parsed',
      yang_data.parser || ''
    ]
  );
  return yang_result.insertId;
}

async function yang_createChunks(yang_fileId, yang_chunks) {
  if (!yang_chunks.length) return 0;

  const yang_values = yang_chunks.map((yang_chunk, yang_index) => [
    yang_fileId,
    yang_index,
    yang_chunk.content,
    yang_chunk.embedding ? JSON.stringify(yang_chunk.embedding) : null
  ]);

  await yang_pool.query(
    'INSERT INTO yang_kb_chunks (yang_file_id, yang_chunk_index, yang_content, yang_embedding) VALUES ?',
    [yang_values]
  );
  return yang_values.length;
}

async function yang_findFiles() {
  const [yang_rows] = await yang_pool.query(
    `SELECT yang_id, yang_name, yang_file_type, yang_size, yang_char_count, yang_chunk_count,
            yang_status, yang_parser, yang_created_at
     FROM yang_kb_files
     ORDER BY yang_id DESC`
  );
  return yang_rows;
}

async function yang_findFileById(yang_id) {
  const [yang_rows] = await yang_pool.query(
    'SELECT yang_id, yang_name, yang_stored_name FROM yang_kb_files WHERE yang_id = ?',
    [yang_id]
  );
  return yang_rows[0] || null;
}

async function yang_deleteFile(yang_id) {
  await yang_pool.query('DELETE FROM yang_kb_chunks WHERE yang_file_id = ?', [yang_id]);
  await yang_pool.query('DELETE FROM yang_kb_files WHERE yang_id = ?', [yang_id]);
}

async function yang_findAllChunks() {
  const [yang_rows] = await yang_pool.query(
    `SELECT c.yang_id, c.yang_file_id, c.yang_chunk_index, c.yang_content, c.yang_embedding,
            f.yang_name AS yang_file_name
     FROM yang_kb_chunks c
     JOIN yang_kb_files f ON f.yang_id = c.yang_file_id
     ORDER BY c.yang_file_id DESC, c.yang_chunk_index ASC`
  );
  return yang_rows;
}

module.exports = {
  yang_createFile,
  yang_createChunks,
  yang_findFiles,
  yang_findFileById,
  yang_deleteFile,
  yang_findAllChunks
};
