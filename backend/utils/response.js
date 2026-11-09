/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
function yuan_success(yuan_res, yuan_data, yuan_msg = 'success') {
  yuan_res.json({ code: 0, msg: yuan_msg, data: yuan_data });
}

function yuan_fail(yuan_res, yuan_status, yuan_msg) {
  yuan_res.status(yuan_status).json({ code: yuan_status, msg: yuan_msg, data: null });
}

module.exports = { yuan_success, yuan_fail };
