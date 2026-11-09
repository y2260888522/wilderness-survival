/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_categoryModel = require('../models/categoryModel');
const { yuan_success } = require('../utils/response');

async function yuan_getCategories(yuan_req, yuan_res) {
  const yuan_data = await yuan_categoryModel.yuan_findAll();
  yuan_success(yuan_res, yuan_data);
}

module.exports = { yuan_getCategories };
