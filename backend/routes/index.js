/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_express = require('express');
const yuan_categoryController = require('../controllers/categoryController');
const yuan_articleController = require('../controllers/articleController');
const yuan_skillController = require('../controllers/skillController');
const yuan_gearController = require('../controllers/gearController');
const yuan_quizController = require('../controllers/quizController');
const yuan_tipController = require('../controllers/tipController');
const yuan_statsController = require('../controllers/statsController');
const yuan_dbController = require('../controllers/dbController');

const yuan_router = yuan_express.Router();

yuan_router.get('/health', (yuan_req, yuan_res) => {
  yuan_res.json({ code: 0, msg: 'success', data: { status: 'ok' } });
});

yuan_router.get('/stats', yuan_statsController.yuan_getStats);
yuan_router.get('/categories', yuan_categoryController.yuan_getCategories);
yuan_router.get('/articles', yuan_articleController.yuan_getArticles);
yuan_router.get('/articles/:id', yuan_articleController.yuan_getArticleDetail);
yuan_router.get('/skills', yuan_skillController.yuan_getSkills);
yuan_router.get('/gear', yuan_gearController.yuan_getGearList);
yuan_router.get('/quiz', yuan_quizController.yuan_getQuestions);
yuan_router.get('/tips', yuan_tipController.yuan_getTips);
yuan_router.post('/db/test', yuan_dbController.yuan_testConnection);

module.exports = yuan_router;
