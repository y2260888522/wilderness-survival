/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_fs = require('fs');
const yang_fsp = require('fs/promises');
const yang_path = require('path');
const yang_multer = require('multer');
const yang_XLSX = require('xlsx');
const { yang_success, yang_fail } = require('../utils/response');
const { yang_chatCompletion } = require('../services/llmService');

const yang_UPLOAD_DIR = yang_path.join(__dirname, '..', 'uploads', 'review');
const yang_MAX_SIZE = 10 * 1024 * 1024;
const yang_MAX_ROWS = 100;
yang_fs.mkdirSync(yang_UPLOAD_DIR, { recursive: true });

const yang_SYSTEM_PROMPT = [
  '你是商业评论情感分类器。',
  '请把每条评论分为三类之一：好评、中评、差评。',
  '判定标准：好评=明确认可或推荐；中评=褒贬混合、体验一般或仅提出问题；差评=明显不满、投诉或要求退货。',
  '只输出 JSON，不要输出解释文字或代码块，格式为：',
  '{"results":[{"index":1,"sentiment":"好评","reason":"一句话理由"}]}',
  'index 必须与输入的评论编号一致，results 条数必须与评论条数相同。'
].join('\n');

const yang_storage = yang_multer.diskStorage({
  destination(yang_req, yang_file, yang_cb) {
    yang_cb(null, yang_UPLOAD_DIR);
  },
  filename(yang_req, yang_file, yang_cb) {
    yang_cb(null, `${Date.now()}-${Math.random().toString(16).slice(2, 10)}.xlsx`);
  }
});

const yang_upload = yang_multer({
  storage: yang_storage,
  limits: { fileSize: yang_MAX_SIZE },
  fileFilter(yang_req, yang_file, yang_cb) {
    const yang_ext = yang_path.extname(yang_file.originalname).toLowerCase();
    if (!['.xlsx', '.xls'].includes(yang_ext)) {
      return yang_cb(new Error('仅支持 xlsx、xls 格式的 Excel 文件'));
    }
    yang_cb(null, true);
  }
}).single('file');

function yang_decodeName(yang_name) {
  if (!yang_name) return '';
  const yang_utf8 = Buffer.from(yang_name, 'latin1').toString('utf8');
  return yang_utf8.includes('\uFFFD') ? yang_name : yang_utf8;
}

function yang_reviewMiddleware(yang_req, yang_res, yang_next) {
  yang_upload(yang_req, yang_res, (yang_error) => {
    if (yang_error) {
      const yang_msg = yang_error.code === 'LIMIT_FILE_SIZE' ? '文件不能超过 10MB' : yang_error.message;
      return yang_fail(yang_res, 400, yang_msg);
    }
    yang_next();
  });
}

function yang_extractReviews(yang_filePath) {
  const yang_book = yang_XLSX.readFile(yang_filePath);
  const yang_sheetName = yang_book.SheetNames[0];
  if (!yang_sheetName) throw new Error('Excel 中没有工作表');

  const yang_rows = yang_XLSX.utils.sheet_to_json(yang_book.Sheets[yang_sheetName], { header: 1, blankrows: false });
  if (!yang_rows.length) throw new Error('Excel 中没有数据');

  const yang_header = (yang_rows[0] || []).map((yang_cell) => String(yang_cell || '').trim());
  let yang_column = yang_header.findIndex((yang_cell) => /评论|评价|内容|意见/.test(yang_cell));
  if (yang_column === -1) yang_column = yang_header.length > 1 ? 1 : 0;

  const yang_hasHeader = /评论|评价|内容|意见|序号/.test(yang_header.join(''));
  const yang_body = yang_hasHeader ? yang_rows.slice(1) : yang_rows;

  const yang_reviews = [];
  yang_body.forEach((yang_row) => {
    const yang_text = String((yang_row || [])[yang_column] || '').trim();
    if (!yang_text) return;
    yang_reviews.push(yang_text);
  });

  return {
    yang_sheetName,
    yang_total: yang_reviews.length,
    yang_reviews: yang_reviews.slice(0, yang_MAX_ROWS)
  };
}

function yang_parseModelJson(yang_text) {
  const yang_clean = String(yang_text || '').replace(/```json|```/g, '').trim();
  const yang_start = yang_clean.indexOf('{');
  const yang_end = yang_clean.lastIndexOf('}');
  const yang_json = yang_start !== -1 && yang_end > yang_start ? yang_clean.slice(yang_start, yang_end + 1) : yang_clean;
  const yang_parsed = JSON.parse(yang_json);
  const yang_list = Array.isArray(yang_parsed) ? yang_parsed : yang_parsed.results;
  if (!Array.isArray(yang_list)) throw new Error('模型返回的 JSON 缺少 results 数组');
  return yang_list;
}

function yang_normalizeSentiment(yang_value) {
  const yang_text = String(yang_value || '').trim();
  if (/好评|正面|积极|优/.test(yang_text)) return '好评';
  if (/差评|负面|消极|投诉/.test(yang_text)) return '差评';
  if (/中评|中性|一般|混合/.test(yang_text)) return '中评';
  return '中评';
}

async function yang_analyze(yang_req, yang_res) {
  if (!yang_req.file) {
    return yang_fail(yang_res, 400, '请选择要上传的 Excel 文件（表单字段名 file）');
  }

  const yang_fileName = yang_decodeName(yang_req.file.originalname);
  let yang_reviews = [];

  try {
    const yang_extracted = yang_extractReviews(yang_req.file.path);
    yang_reviews = yang_extracted.yang_reviews;

    if (!yang_reviews.length) {
      return yang_fail(yang_res, 400, '未在 Excel 中识别到评论内容，请确认存在“评论内容”列');
    }

    const yang_lines = yang_reviews.map((yang_text, yang_index) => `${yang_index + 1}. ${yang_text}`).join('\n');
    const yang_userPrompt = `请对以下 ${yang_reviews.length} 条商业评论逐条分类：\n${yang_lines}`;

    const yang_result = await yang_chatCompletion([
      { role: 'system', content: yang_SYSTEM_PROMPT },
      { role: 'user', content: yang_userPrompt }
    ], { tag: '评论分析', temperature: 0.1 });

    const yang_modelList = yang_parseModelJson(yang_result.yang_reply);
    const yang_map = new Map();
    yang_modelList.forEach((yang_item) => {
      const yang_index = Number(yang_item.index);
      if (!Number.isFinite(yang_index)) return;
      yang_map.set(yang_index, {
        sentiment: yang_normalizeSentiment(yang_item.sentiment),
        reason: String(yang_item.reason || '模型未给出理由')
      });
    });

    const yang_results = yang_reviews.map((yang_text, yang_index) => {
      const yang_item = yang_map.get(yang_index + 1);
      return {
        index: yang_index + 1,
        content: yang_text,
        sentiment: yang_item ? yang_item.sentiment : '中评',
        reason: yang_item ? yang_item.reason : '模型未返回该条结果，按中评处理'
      };
    });

    const yang_counts = { 好评: 0, 中评: 0, 差评: 0 };
    yang_results.forEach((yang_item) => {
      yang_counts[yang_item.sentiment] += 1;
    });

    const yang_highlights = [];
    ['好评', '差评', '中评'].forEach((yang_sentiment) => {
      yang_results
        .filter((yang_item) => yang_item.sentiment === yang_sentiment)
        .slice(0, 2)
        .forEach((yang_item) => {
          yang_highlights.push({ ...yang_item, tag: yang_sentiment });
        });
    });

    console.log('[评论分析] 分类统计：', yang_counts, '精选评论：', yang_highlights.length, '条');

    yang_success(yang_res, {
      yang_file_name: yang_fileName,
      yang_sheet_name: yang_extracted.yang_sheetName,
      yang_total: yang_results.length,
      yang_counts,
      yang_results,
      yang_highlights,
      yang_model: yang_result.yang_model,
      yang_usage: yang_result.yang_usage
    }, '评论分析完成');
  } catch (yang_error) {
    console.error('[评论分析] 处理失败：', yang_error);
    return yang_fail(yang_res, 500, `评论分析失败：${yang_error.message}`);
  } finally {
    await yang_fsp.unlink(yang_req.file.path).catch(() => {});
  }
}

module.exports = { yang_reviewMiddleware, yang_analyze };
