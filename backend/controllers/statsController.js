/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_articleModel = require('../models/articleModel');
const yuan_categoryModel = require('../models/categoryModel');
const yuan_skillModel = require('../models/skillModel');
const yuan_gearModel = require('../models/gearModel');
const yuan_quizModel = require('../models/quizModel');
const yuan_tipModel = require('../models/tipModel');
const { yuan_success } = require('../utils/response');

async function yuan_getStats(yuan_req, yuan_res) {
  const [yuan_categories, yuan_articles, yuan_skills, yuan_gear, yuan_quiz, yuan_tips, yuan_readers] = await Promise.all([
    yuan_categoryModel.yuan_findAll(),
    yuan_articleModel.yuan_countAll(),
    yuan_skillModel.yuan_countAll(),
    yuan_gearModel.yuan_countAll(),
    yuan_quizModel.yuan_countAll(),
    yuan_tipModel.yuan_countAll(),
    yuan_articleModel.yuan_sumReadCount()
  ]);

  yuan_success(yuan_res, {
    yuan_categories: yuan_categories.length,
    yuan_articles,
    yuan_skills,
    yuan_gear,
    yuan_quiz,
    yuan_tips,
    yuan_readers
  });
}

module.exports = { yuan_getStats };
