/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 注册：前端校验 + POST /api/auth/register，成功后自动登录并返回首页 */
(function () {
  const yuan_form = document.getElementById('registerForm');
  const yuan_username = document.getElementById('regUsername');
  const yuan_nickname = document.getElementById('regNickname');
  const yuan_password = document.getElementById('regPassword');
  const yuan_confirm = document.getElementById('regConfirm');
  const yuan_error = document.getElementById('registerError');
  const yuan_submit = document.getElementById('registerSubmit');

  if (!yuan_form) return;

  const yuan_baseUrl = () => (window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin);
  const yuan_USERNAME_RULE = /^[a-zA-Z0-9_]{4,20}$/;
  const yuan_PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d_@.#$%^&*!-]{6,20}$/;

  function yuan_showError(yuan_message, yuan_field) {
    yuan_error.textContent = yuan_message;
    yuan_error.hidden = false;
    if (yuan_field) yuan_field.focus();
  }

  function yuan_validate() {
    const yuan_user = yuan_username.value.trim();
    const yuan_nick = yuan_nickname.value.trim();
    const yuan_pass = yuan_password.value;
    const yuan_repeat = yuan_confirm.value;

    if (!yuan_user) return yuan_showError('请输入用户名', yuan_username), false;
    if (!yuan_USERNAME_RULE.test(yuan_user)) {
      return yuan_showError('用户名需为 4-20 位字母、数字或下划线', yuan_username), false;
    }
    if (yuan_nick && (yuan_nick.length < 2 || yuan_nick.length > 20)) {
      return yuan_showError('昵称需为 2-20 个字符', yuan_nickname), false;
    }
    if (!yuan_pass) return yuan_showError('请输入密码', yuan_password), false;
    if (!yuan_PASSWORD_RULE.test(yuan_pass)) {
      return yuan_showError('密码需为 6-20 位，且同时包含字母和数字', yuan_password), false;
    }
    if (!yuan_repeat) return yuan_showError('请再次输入密码', yuan_confirm), false;
    if (yuan_pass !== yuan_repeat) {
      return yuan_showError('两次输入的密码不一致', yuan_confirm), false;
    }

    yuan_error.hidden = true;
    return true;
  }

  yuan_form.addEventListener('submit', async (yuan_event) => {
    yuan_event.preventDefault();
    if (!yuan_validate()) return;

    const yuan_payload = {
      username: yuan_username.value.trim(),
      nickname: yuan_nickname.value.trim(),
      password: yuan_password.value,
      confirmPassword: yuan_confirm.value
    };

    console.log('[注册] 发送的数据：', { ...yuan_payload, password: '******', confirmPassword: '******' });
    yuan_submit.disabled = true;
    yuan_submit.textContent = '注册中…';

    try {
      const yuan_response = await fetch(`${yuan_baseUrl()}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(yuan_payload)
      });
      const yuan_data = await yuan_response.json();
      console.log('[注册] 服务端返回的数据：', yuan_data);

      if (yuan_data.code === 0) {
        localStorage.setItem('yuan_token', yuan_data.data.token);
        localStorage.setItem('yuan_user', JSON.stringify(yuan_data.data.user));
        yuan_submit.textContent = '注册成功，正在跳转…';
        window.location.href = 'index.html';
      } else {
        console.error('[注册] 失败：', yuan_data.msg);
        yuan_showError(yuan_data.msg || '注册失败');
        yuan_submit.disabled = false;
        yuan_submit.textContent = '注册并登录';
      }
    } catch (yuan_errorObject) {
      console.error('[注册] 请求异常：', yuan_errorObject);
      yuan_showError('无法连接后端服务，请确认 http://localhost:8325 已启动');
      yuan_submit.disabled = false;
      yuan_submit.textContent = '注册并登录';
    }
  });
})();
