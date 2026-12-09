/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_quizModel = require('../models/quizModel');
const { yang_success } = require('../utils/response');

async function yang_getQuestions(yang_req, yang_res) {
  const yang_category = (yang_req.query.category || '').trim();
  const yang_list = await yang_quizModel.yang_findAll({ category: yang_category });
  const yang_categories = await yang_quizModel.yang_findCategories();
  yang_success(yang_res, { list: yang_list, categories: yang_categories });
}

module.exports = { yang_getQuestions };
