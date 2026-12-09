/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_skillModel = require('../models/skillModel');
const { yang_success } = require('../utils/response');

async function yang_getSkills(yang_req, yang_res) {
  const yang_difficulty = (yang_req.query.difficulty || '').trim();
  const yang_categoryId = parseInt(yang_req.query.categoryId, 10) || 0;

  const yang_data = await yang_skillModel.yang_findAll({
    difficulty: yang_difficulty,
    categoryId: yang_categoryId
  });
  yang_success(yang_res, yang_data);
}

module.exports = { yang_getSkills };
