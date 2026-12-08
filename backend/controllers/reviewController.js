/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_fs = require('fs');
const yuan_fsp = require('fs/promises');
const yuan_path = require('path');
const yuan_multer = require('multer');
const yuan_XLSX = require('xlsx');
const { yuan_success, yuan_fail } = require('../utils/response');
const { yuan_chatCompletion } = require('../services/llmService');

const yuan_UPLOAD_DIR = yuan_path.join(__dirname, '..', 'uploads', 'review');
const yuan_MAX_SIZE = 10 * 1024 * 1024;
const yuan_MAX_ROWS = 100;
yuan_fs.mkdirSync(yuan_UPLOAD_DIR, { recursive: true });

const yuan_SYSTEM_PROMPT = [
  '你是商业评论情感分类器。',
  '请把每条评论分为三类之一：好评、中评、差评。',
  '判定标准：好评=明确认可或推荐；中评=褒贬混合、体验一般或仅提出问题；差评=明显不满、投诉或要求退货。',
  '只输出 JSON，不要输出解释文字或代码块，格式为：',
  '{"results":[{"index":1,"sentiment":"好评","reason":"一句话理由"}]}',
  'index 必须与输入的评论编号一致，results 条数必须与评论条数相同。'
].join('\n');

const yuan_storage = yuan_multer.diskStorage({
  destination(yuan_req, yuan_file, yuan_cb) {
    yuan_cb(null, yuan_UPLOAD_DIR);
  },
  filename(yuan_req, yuan_file, yuan_cb) {
    yuan_cb(null, `${Date.now()}-${Math.random().toString(16).slice(2, 10)}.xlsx`);
  }
});

const yuan_upload = yuan_multer({
  storage: yuan_storage,
  limits: { fileSize: yuan_MAX_SIZE },
  fileFilter(yuan_req, yuan_file, yuan_cb) {
    const yuan_ext = yuan_path.extname(yuan_file.originalname).toLowerCase();
    if (!['.xlsx', '.xls'].includes(yuan_ext)) {
      return yuan_cb(new Error('仅支持 xlsx、xls 格式的 Excel 文件'));
    }
    yuan_cb(null, true);
  }
}).single('file');

function yuan_decodeName(yuan_name) {
  if (!yuan_name) return '';
  const yuan_utf8 = Buffer.from(yuan_name, 'latin1').toString('utf8');
  return yuan_utf8.includes('\uFFFD') ? yuan_name : yuan_utf8;
}

function yuan_reviewMiddleware(yuan_req, yuan_res, yuan_next) {
  yuan_upload(yuan_req, yuan_res, (yuan_error) => {
    if (yuan_error) {
      const yuan_msg = yuan_error.code === 'LIMIT_FILE_SIZE' ? '文件不能超过 10MB' : yuan_error.message;
      return yuan_fail(yuan_res, 400, yuan_msg);
    }
    yuan_next();
  });
}

function yuan_extractReviews(yuan_filePath) {
  const yuan_book = yuan_XLSX.readFile(yuan_filePath);
  const yuan_sheetName = yuan_book.SheetNames[0];
  if (!yuan_sheetName) throw new Error('Excel 中没有工作表');

  const yuan_rows = yuan_XLSX.utils.sheet_to_json(yuan_book.Sheets[yuan_sheetName], { header: 1, blankrows: false });
  if (!yuan_rows.length) throw new Error('Excel 中没有数据');

  const yuan_header = (yuan_rows[0] || []).map((yuan_cell) => String(yuan_cell || '').trim());
  let yuan_column = yuan_header.findIndex((yuan_cell) => /评论|评价|内容|意见/.test(yuan_cell));
  if (yuan_column === -1) yuan_column = yuan_header.length > 1 ? 1 : 0;

  const yuan_hasHeader = /评论|评价|内容|意见|序号/.test(yuan_header.join(''));
  const yuan_body = yuan_hasHeader ? yuan_rows.slice(1) : yuan_rows;

  const yuan_reviews = [];
  yuan_body.forEach((yuan_row) => {
    const yuan_text = String((yuan_row || [])[yuan_column] || '').trim();
    if (!yuan_text) return;
    yuan_reviews.push(yuan_text);
  });

  return {
    yuan_sheetName,
    yuan_total: yuan_reviews.length,
    yuan_reviews: yuan_reviews.slice(0, yuan_MAX_ROWS)
  };
}

function yuan_parseModelJson(yuan_text) {
  const yuan_clean = String(yuan_text || '').replace(/```json|```/g, '').trim();
  const yuan_start = yuan_clean.indexOf('{');
  const yuan_end = yuan_clean.lastIndexOf('}');
  const yuan_json = yuan_start !== -1 && yuan_end > yuan_start ? yuan_clean.slice(yuan_start, yuan_end + 1) : yuan_clean;
  const yuan_parsed = JSON.parse(yuan_json);
  const yuan_list = Array.isArray(yuan_parsed) ? yuan_parsed : yuan_parsed.results;
  if (!Array.isArray(yuan_list)) throw new Error('模型返回的 JSON 缺少 results 数组');
  return yuan_list;
}

function yuan_normalizeSentiment(yuan_value) {
  const yuan_text = String(yuan_value || '').trim();
  if (/好评|正面|积极|优/.test(yuan_text)) return '好评';
  if (/差评|负面|消极|投诉/.test(yuan_text)) return '差评';
  if (/中评|中性|一般|混合/.test(yuan_text)) return '中评';
  return '中评';
}

async function yuan_analyze(yuan_req, yuan_res) {
  if (!yuan_req.file) {
    return yuan_fail(yuan_res, 400, '请选择要上传的 Excel 文件（表单字段名 file）');
  }

  const yuan_fileName = yuan_decodeName(yuan_req.file.originalname);
  let yuan_reviews = [];

  try {
    const yuan_extracted = yuan_extractReviews(yuan_req.file.path);
    yuan_reviews = yuan_extracted.yuan_reviews;

    if (!yuan_reviews.length) {
      return yuan_fail(yuan_res, 400, '未在 Excel 中识别到评论内容，请确认存在“评论内容”列');
    }

    const yuan_lines = yuan_reviews.map((yuan_text, yuan_index) => `${yuan_index + 1}. ${yuan_text}`).join('\n');
    const yuan_userPrompt = `请对以下 ${yuan_reviews.length} 条商业评论逐条分类：\n${yuan_lines}`;

    const yuan_result = await yuan_chatCompletion([
      { role: 'system', content: yuan_SYSTEM_PROMPT },
      { role: 'user', content: yuan_userPrompt }
    ], { tag: '评论分析', temperature: 0.1 });

    const yuan_modelList = yuan_parseModelJson(yuan_result.yuan_reply);
    const yuan_map = new Map();
    yuan_modelList.forEach((yuan_item) => {
      const yuan_index = Number(yuan_item.index);
      if (!Number.isFinite(yuan_index)) return;
      yuan_map.set(yuan_index, {
        sentiment: yuan_normalizeSentiment(yuan_item.sentiment),
        reason: String(yuan_item.reason || '模型未给出理由')
      });
    });

    const yuan_results = yuan_reviews.map((yuan_text, yuan_index) => {
      const yuan_item = yuan_map.get(yuan_index + 1);
      return {
        index: yuan_index + 1,
        content: yuan_text,
        sentiment: yuan_item ? yuan_item.sentiment : '中评',
        reason: yuan_item ? yuan_item.reason : '模型未返回该条结果，按中评处理'
      };
    });

    const yuan_counts = { 好评: 0, 中评: 0, 差评: 0 };
    yuan_results.forEach((yuan_item) => {
      yuan_counts[yuan_item.sentiment] += 1;
    });

    const yuan_highlights = [];
    ['好评', '差评', '中评'].forEach((yuan_sentiment) => {
      yuan_results
        .filter((yuan_item) => yuan_item.sentiment === yuan_sentiment)
        .slice(0, 2)
        .forEach((yuan_item) => {
          yuan_highlights.push({ ...yuan_item, tag: yuan_sentiment });
        });
    });

    console.log('[评论分析] 分类统计：', yuan_counts, '精选评论：', yuan_highlights.length, '条');

    yuan_success(yuan_res, {
      yuan_file_name: yuan_fileName,
      yuan_sheet_name: yuan_extracted.yuan_sheetName,
      yuan_total: yuan_results.length,
      yuan_counts,
      yuan_results,
      yuan_highlights,
      yuan_model: yuan_result.yuan_model,
      yuan_usage: yuan_result.yuan_usage
    }, '评论分析完成');
  } catch (yuan_error) {
    console.error('[评论分析] 处理失败：', yuan_error);
    return yuan_fail(yuan_res, 500, `评论分析失败：${yuan_error.message}`);
  } finally {
    await yuan_fsp.unlink(yuan_req.file.path).catch(() => {});
  }
}

module.exports = { yuan_reviewMiddleware, yuan_analyze };
