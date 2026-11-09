/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_skillModel = require('../models/skillModel');
const { yuan_success } = require('../utils/response');

async function yuan_getSkills(yuan_req, yuan_res) {
  const yuan_difficulty = (yuan_req.query.difficulty || '').trim();
  const yuan_categoryId = parseInt(yuan_req.query.categoryId, 10) || 0;

  const yuan_data = await yuan_skillModel.yuan_findAll({
    difficulty: yuan_difficulty,
    categoryId: yuan_categoryId
  });
  yuan_success(yuan_res, yuan_data);
}

module.exports = { yuan_getSkills };
