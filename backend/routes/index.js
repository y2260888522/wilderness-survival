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
const yuan_aiController = require('../controllers/aiController');
const yuan_kbController = require('../controllers/kbController');
const yuan_reviewController = require('../controllers/reviewController');
const yuan_visionController = require('../controllers/visionController');
const yuan_audioController = require('../controllers/audioController');
const yuan_authController = require('../controllers/authController');
const yuan_adminController = require('../controllers/adminController');
const { yuan_requireAuth } = require('../middlewares/auth');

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
yuan_router.post('/ai/chat', yuan_aiController.yuan_chat);

yuan_router.get('/kb/files', yuan_kbController.yuan_getFiles);
yuan_router.post('/kb/upload', yuan_kbController.yuan_uploadMiddleware, yuan_kbController.yuan_uploadFile);
yuan_router.delete('/kb/files/:id', yuan_kbController.yuan_deleteFile);
yuan_router.post('/kb/ask', yuan_kbController.yuan_ask);
yuan_router.post('/review/analyze', yuan_reviewController.yuan_reviewMiddleware, yuan_reviewController.yuan_analyze);
yuan_router.post('/vision/analyze', yuan_visionController.yuan_visionMiddleware, yuan_visionController.yuan_analyzeImage);
yuan_router.post('/audio/transcribe', yuan_audioController.yuan_audioMiddleware, yuan_audioController.yuan_transcribe);

yuan_router.post('/auth/register', yuan_authController.yuan_register);
yuan_router.post('/auth/login', yuan_authController.yuan_login);
yuan_router.get('/auth/me', yuan_requireAuth, yuan_authController.yuan_me);

/* 后台管理：全部接口经 yuan_requireAuth 校验，未登录返回 401 */
yuan_router.get('/admin/overview', yuan_requireAuth, yuan_adminController.yuan_getOverview);
yuan_router.get('/admin/categories', yuan_requireAuth, yuan_adminController.yuan_getCategories);

yuan_router.get('/admin/articles', yuan_requireAuth, yuan_adminController.yuan_getArticles);
yuan_router.get('/admin/articles/:id', yuan_requireAuth, yuan_adminController.yuan_getArticleDetail);
yuan_router.post('/admin/articles', yuan_requireAuth, yuan_adminController.yuan_createArticle);
yuan_router.put('/admin/articles/:id', yuan_requireAuth, yuan_adminController.yuan_updateArticle);
yuan_router.delete('/admin/articles/:id', yuan_requireAuth, yuan_adminController.yuan_deleteArticle);

yuan_router.get('/admin/skills', yuan_requireAuth, yuan_adminController.yuan_getSkills);
yuan_router.post('/admin/skills', yuan_requireAuth, yuan_adminController.yuan_createSkill);
yuan_router.put('/admin/skills/:id', yuan_requireAuth, yuan_adminController.yuan_updateSkill);
yuan_router.delete('/admin/skills/:id', yuan_requireAuth, yuan_adminController.yuan_deleteSkill);

yuan_router.get('/admin/users', yuan_requireAuth, yuan_adminController.yuan_getUsers);
yuan_router.post('/admin/users', yuan_requireAuth, yuan_adminController.yuan_createUser);
yuan_router.put('/admin/users/:id', yuan_requireAuth, yuan_adminController.yuan_updateUser);
yuan_router.delete('/admin/users/:id', yuan_requireAuth, yuan_adminController.yuan_deleteUser);

module.exports = yuan_router;
