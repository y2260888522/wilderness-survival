/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
const yang_path = require('path');
const yang_express = require('express');
const yang_cors = require('cors');

require('./config/db');

const yang_app = yang_express();
const yang_PORT = 8325;

yang_app.use(yang_cors({ origin: '*', methods: '*', allowedHeaders: '*' }));
yang_app.use(yang_express.json());
yang_app.use(yang_express.urlencoded({ extended: true }));

yang_app.use('/api', require('./routes'));

yang_app.use(yang_express.static(yang_path.join(__dirname, '..', 'frontend')));

yang_app.use((yang_req, yang_res) => {
  yang_res.status(404).json({ code: 404, msg: '接口或资源不存在', data: null });
});

yang_app.use((yang_err, yang_req, yang_res, yang_next) => {
  console.error(yang_err);
  yang_res.status(500).json({ code: 500, msg: '服务器内部错误', data: null });
});

yang_app.listen(yang_PORT, '0.0.0.0', () => {
  console.log(`荒野求生科普网站已启动: http://localhost:${yang_PORT}`);
});
