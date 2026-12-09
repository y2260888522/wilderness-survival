/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_express = require('express');
const yang_categoryController = require('../controllers/categoryController');
const yang_articleController = require('../controllers/articleController');
const yang_skillController = require('../controllers/skillController');
const yang_gearController = require('../controllers/gearController');
const yang_quizController = require('../controllers/quizController');
const yang_tipController = require('../controllers/tipController');
const yang_statsController = require('../controllers/statsController');
const yang_dbController = require('../controllers/dbController');
const yang_aiController = require('../controllers/aiController');
const yang_kbController = require('../controllers/kbController');
const yang_reviewController = require('../controllers/reviewController');
const yang_visionController = require('../controllers/visionController');
const yang_audioController = require('../controllers/audioController');
const yang_authController = require('../controllers/authController');
const yang_adminController = require('../controllers/adminController');
const { yang_requireAuth } = require('../middlewares/auth');

const yang_router = yang_express.Router();

yang_router.get('/health', (yang_req, yang_res) => {
  yang_res.json({ code: 0, msg: 'success', data: { status: 'ok' } });
});

yang_router.get('/stats', yang_statsController.yang_getStats);
yang_router.get('/categories', yang_categoryController.yang_getCategories);
yang_router.get('/articles', yang_articleController.yang_getArticles);
yang_router.get('/articles/:id', yang_articleController.yang_getArticleDetail);
yang_router.get('/skills', yang_skillController.yang_getSkills);
yang_router.get('/gear', yang_gearController.yang_getGearList);
yang_router.get('/quiz', yang_quizController.yang_getQuestions);
yang_router.get('/tips', yang_tipController.yang_getTips);
yang_router.post('/db/test', yang_dbController.yang_testConnection);
yang_router.post('/ai/chat', yang_aiController.yang_chat);

yang_router.get('/kb/files', yang_kbController.yang_getFiles);
yang_router.post('/kb/upload', yang_kbController.yang_uploadMiddleware, yang_kbController.yang_uploadFile);
yang_router.delete('/kb/files/:id', yang_kbController.yang_deleteFile);
yang_router.post('/kb/ask', yang_kbController.yang_ask);
yang_router.post('/review/analyze', yang_reviewController.yang_reviewMiddleware, yang_reviewController.yang_analyze);
yang_router.post('/vision/analyze', yang_visionController.yang_visionMiddleware, yang_visionController.yang_analyzeImage);
yang_router.post('/audio/transcribe', yang_audioController.yang_audioMiddleware, yang_audioController.yang_transcribe);

yang_router.post('/auth/register', yang_authController.yang_register);
yang_router.post('/auth/login', yang_authController.yang_login);
yang_router.get('/auth/me', yang_requireAuth, yang_authController.yang_me);

/* 后台管理：全部接口经 yang_requireAuth 校验，未登录返回 401 */
yang_router.get('/admin/overview', yang_requireAuth, yang_adminController.yang_getOverview);
yang_router.get('/admin/categories', yang_requireAuth, yang_adminController.yang_getCategories);

yang_router.get('/admin/articles', yang_requireAuth, yang_adminController.yang_getArticles);
yang_router.get('/admin/articles/:id', yang_requireAuth, yang_adminController.yang_getArticleDetail);
yang_router.post('/admin/articles', yang_requireAuth, yang_adminController.yang_createArticle);
yang_router.put('/admin/articles/:id', yang_requireAuth, yang_adminController.yang_updateArticle);
yang_router.delete('/admin/articles/:id', yang_requireAuth, yang_adminController.yang_deleteArticle);

yang_router.get('/admin/skills', yang_requireAuth, yang_adminController.yang_getSkills);
yang_router.post('/admin/skills', yang_requireAuth, yang_adminController.yang_createSkill);
yang_router.put('/admin/skills/:id', yang_requireAuth, yang_adminController.yang_updateSkill);
yang_router.delete('/admin/skills/:id', yang_requireAuth, yang_adminController.yang_deleteSkill);

yang_router.get('/admin/users', yang_requireAuth, yang_adminController.yang_getUsers);
yang_router.post('/admin/users', yang_requireAuth, yang_adminController.yang_createUser);
yang_router.put('/admin/users/:id', yang_requireAuth, yang_adminController.yang_updateUser);
yang_router.delete('/admin/users/:id', yang_requireAuth, yang_adminController.yang_deleteUser);

module.exports = yang_router;
