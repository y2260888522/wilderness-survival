/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 登录：前端校验 + POST /api/auth/login，成功后保存 token 并返回首页 */
(function () {
  const yuan_form = document.getElementById('loginForm');
  const yuan_username = document.getElementById('loginUsername');
  const yuan_password = document.getElementById('loginPassword');
  const yuan_error = document.getElementById('loginError');
  const yuan_submit = document.getElementById('loginSubmit');

  if (!yuan_form) return;

  const yuan_baseUrl = () => (window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin);
  const yuan_USERNAME_RULE = /^[a-zA-Z0-9_]{4,20}$/;

  function yuan_showError(yuan_message) {
    yuan_error.textContent = yuan_message;
    yuan_error.hidden = false;
  }

  function yuan_validate() {
    const yuan_user = yuan_username.value.trim();
    const yuan_pass = yuan_password.value;

    if (!yuan_user) {
      yuan_showError('请输入用户名');
      yuan_username.focus();
      return false;
    }
    if (!yuan_USERNAME_RULE.test(yuan_user)) {
      yuan_showError('用户名格式不正确：4-20 位字母、数字或下划线');
      yuan_username.focus();
      return false;
    }
    if (!yuan_pass) {
      yuan_showError('请输入密码');
      yuan_password.focus();
      return false;
    }
    if (yuan_pass.length < 6) {
      yuan_showError('密码至少 6 位');
      yuan_password.focus();
      return false;
    }

    yuan_error.hidden = true;
    return true;
  }

  yuan_form.addEventListener('submit', async (yuan_event) => {
    yuan_event.preventDefault();
    if (!yuan_validate()) return;

    const yuan_payload = {
      username: yuan_username.value.trim(),
      password: yuan_password.value
    };

    console.log('[登录] 发送的数据：', { ...yuan_payload, password: '******' });
    yuan_submit.disabled = true;
    yuan_submit.textContent = '登录中…';

    try {
      const yuan_response = await fetch(`${yuan_baseUrl()}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(yuan_payload)
      });
      const yuan_data = await yuan_response.json();
      console.log('[登录] 服务端返回的数据：', yuan_data);

      if (yuan_data.code === 0) {
        localStorage.setItem('yuan_token', yuan_data.data.token);
        localStorage.setItem('yuan_user', JSON.stringify(yuan_data.data.user));
        yuan_submit.textContent = '登录成功，正在跳转…';
        const yuan_redirect = new URLSearchParams(window.location.search).get('redirect') || '';
        const yuan_allowed = /^[a-z0-9_-]+\.html$/i.test(yuan_redirect);
        window.location.href = yuan_allowed ? yuan_redirect : 'index.html';
      } else {
        console.error('[登录] 失败：', yuan_data.msg);
        yuan_showError(yuan_data.msg || '登录失败');
        yuan_submit.disabled = false;
        yuan_submit.textContent = '登录';
      }
    } catch (yuan_errorObject) {
      console.error('[登录] 请求异常：', yuan_errorObject);
      yuan_showError('无法连接后端服务，请确认 http://localhost:8325 已启动');
      yuan_submit.disabled = false;
      yuan_submit.textContent = '登录';
    }
  });
})();
