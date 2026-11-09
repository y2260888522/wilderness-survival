/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_quizModel = require('../models/quizModel');
const { yuan_success } = require('../utils/response');

async function yuan_getQuestions(yuan_req, yuan_res) {
  const yuan_category = (yuan_req.query.category || '').trim();
  const yuan_list = await yuan_quizModel.yuan_findAll({ category: yuan_category });
  const yuan_categories = await yuan_quizModel.yuan_findCategories();
  yuan_success(yuan_res, { list: yuan_list, categories: yuan_categories });
}

module.exports = { yuan_getQuestions };
