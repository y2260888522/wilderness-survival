/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yuan_path = require('path');
const yuan_express = require('express');
const yuan_cors = require('cors');

require('./config/db');

const yuan_app = yuan_express();
const yuan_PORT = 8325;

yuan_app.use(yuan_cors({ origin: '*', methods: '*', allowedHeaders: '*' }));
yuan_app.use(yuan_express.json());
yuan_app.use(yuan_express.urlencoded({ extended: true }));

yuan_app.use('/api', require('./routes'));

yuan_app.use(yuan_express.static(yuan_path.join(__dirname, '..', 'frontend')));

yuan_app.use((yuan_req, yuan_res) => {
  yuan_res.status(404).json({ code: 404, msg: '接口或资源不存在', data: null });
});

yuan_app.use((yuan_err, yuan_req, yuan_res, yuan_next) => {
  console.error(yuan_err);
  yuan_res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

yuan_app.listen(yuan_PORT, '0.0.0.0', () => {
  console.log(`荒野求生科普网站已启动: http://localhost:${yuan_PORT}`);
});
