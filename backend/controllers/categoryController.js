/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_categoryModel = require('../models/categoryModel');
const { yang_success } = require('../utils/response');

async function yang_getCategories(yang_req, yang_res) {
  const yang_data = await yang_categoryModel.yang_findAll();
  yang_success(yang_res, yang_data);
}

module.exports = { yang_getCategories };
