/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
function yang_success(yang_res, yang_data, yang_msg = 'success') {
  yang_res.json({ code: 0, msg: yang_msg, data: yang_data });
}

function yang_fail(yang_res, yang_status, yang_msg) {
  yang_res.status(yang_status).json({ code: yang_status, msg: yang_msg, data: null });
}

module.exports = { yang_success, yang_fail };
