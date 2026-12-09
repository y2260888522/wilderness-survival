/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 注册：前端校验 + POST /api/auth/register，成功后自动登录并返回首页 */
(function () {
  const yang_form = document.getElementById('registerForm');
  const yang_username = document.getElementById('regUsername');
  const yang_nickname = document.getElementById('regNickname');
  const yang_password = document.getElementById('regPassword');
  const yang_confirm = document.getElementById('regConfirm');
  const yang_error = document.getElementById('registerError');
  const yang_submit = document.getElementById('registerSubmit');

  if (!yang_form) return;

  const yang_baseUrl = () => (window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin);
  const yang_USERNAME_RULE = /^[a-zA-Z0-9_]{4,20}$/;
  const yang_PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d_@.#$%^&*!-]{6,20}$/;

  function yang_showError(yang_message, yang_field) {
    yang_error.textContent = yang_message;
    yang_error.hidden = false;
    if (yang_field) yang_field.focus();
  }

  function yang_validate() {
    const yang_user = yang_username.value.trim();
    const yang_nick = yang_nickname.value.trim();
    const yang_pass = yang_password.value;
    const yang_repeat = yang_confirm.value;

    if (!yang_user) return yang_showError('请输入用户名', yang_username), false;
    if (!yang_USERNAME_RULE.test(yang_user)) {
      return yang_showError('用户名需为 4-20 位字母、数字或下划线', yang_username), false;
    }
    if (yang_nick && (yang_nick.length < 2 || yang_nick.length > 20)) {
      return yang_showError('昵称需为 2-20 个字符', yang_nickname), false;
    }
    if (!yang_pass) return yang_showError('请输入密码', yang_password), false;
    if (!yang_PASSWORD_RULE.test(yang_pass)) {
      return yang_showError('密码需为 6-20 位，且同时包含字母和数字', yang_password), false;
    }
    if (!yang_repeat) return yang_showError('请再次输入密码', yang_confirm), false;
    if (yang_pass !== yang_repeat) {
      return yang_showError('两次输入的密码不一致', yang_confirm), false;
    }

    yang_error.hidden = true;
    return true;
  }

  yang_form.addEventListener('submit', async (yang_event) => {
    yang_event.preventDefault();
    if (!yang_validate()) return;

    const yang_payload = {
      username: yang_username.value.trim(),
      nickname: yang_nickname.value.trim(),
      password: yang_password.value,
      confirmPassword: yang_confirm.value
    };

    console.log('[注册] 发送的数据：', { ...yang_payload, password: '******', confirmPassword: '******' });
    yang_submit.disabled = true;
    yang_submit.textContent = '注册中…';

    try {
      const yang_response = await fetch(`${yang_baseUrl()}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(yang_payload)
      });
      const yang_data = await yang_response.json();
      console.log('[注册] 服务端返回的数据：', yang_data);

      if (yang_data.code === 0) {
        localStorage.setItem('yang_token', yang_data.data.token);
        localStorage.setItem('yang_user', JSON.stringify(yang_data.data.user));
        yang_submit.textContent = '注册成功，正在跳转…';
        window.location.href = 'index.html';
      } else {
        console.error('[注册] 失败：', yang_data.msg);
        yang_showError(yang_data.msg || '注册失败');
        yang_submit.disabled = false;
        yang_submit.textContent = '注册并登录';
      }
    } catch (yang_errorObject) {
      console.error('[注册] 请求异常：', yang_errorObject);
      yang_showError('无法连接后端服务，请确认 http://localhost:8325 已启动');
      yang_submit.disabled = false;
      yang_submit.textContent = '注册并登录';
    }
  });
})();
