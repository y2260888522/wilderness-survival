/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_articleModel = require('../models/articleModel');
const yang_categoryModel = require('../models/categoryModel');
const yang_skillModel = require('../models/skillModel');
const yang_gearModel = require('../models/gearModel');
const yang_quizModel = require('../models/quizModel');
const yang_tipModel = require('../models/tipModel');
const { yang_success } = require('../utils/response');

async function yang_getStats(yang_req, yang_res) {
  const [yang_categories, yang_articles, yang_skills, yang_gear, yang_quiz, yang_tips, yang_readers] = await Promise.all([
    yang_categoryModel.yang_findAll(),
    yang_articleModel.yang_countAll(),
    yang_skillModel.yang_countAll(),
    yang_gearModel.yang_countAll(),
    yang_quizModel.yang_countAll(),
    yang_tipModel.yang_countAll(),
    yang_articleModel.yang_sumReadCount()
  ]);

  yang_success(yang_res, {
    yang_categories: yang_categories.length,
    yang_articles,
    yang_skills,
    yang_gear,
    yang_quiz,
    yang_tips,
    yang_readers
  });
}

module.exports = { yang_getStats };
