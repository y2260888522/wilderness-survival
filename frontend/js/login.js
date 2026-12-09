/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 登录：前端校验 + POST /api/auth/login，成功后保存 token 并返回首页 */
(function () {
  const yang_form = document.getElementById('loginForm');
  const yang_username = document.getElementById('loginUsername');
  const yang_password = document.getElementById('loginPassword');
  const yang_error = document.getElementById('loginError');
  const yang_submit = document.getElementById('loginSubmit');

  if (!yang_form) return;

  const yang_baseUrl = () => (window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin);
  const yang_USERNAME_RULE = /^[a-zA-Z0-9_]{4,20}$/;

  function yang_showError(yang_message) {
    yang_error.textContent = yang_message;
    yang_error.hidden = false;
  }

  function yang_validate() {
    const yang_user = yang_username.value.trim();
    const yang_pass = yang_password.value;

    if (!yang_user) {
      yang_showError('请输入用户名');
      yang_username.focus();
      return false;
    }
    if (!yang_USERNAME_RULE.test(yang_user)) {
      yang_showError('用户名格式不正确：4-20 位字母、数字或下划线');
      yang_username.focus();
      return false;
    }
    if (!yang_pass) {
      yang_showError('请输入密码');
      yang_password.focus();
      return false;
    }
    if (yang_pass.length < 6) {
      yang_showError('密码至少 6 位');
      yang_password.focus();
      return false;
    }

    yang_error.hidden = true;
    return true;
  }

  yang_form.addEventListener('submit', async (yang_event) => {
    yang_event.preventDefault();
    if (!yang_validate()) return;

    const yang_payload = {
      username: yang_username.value.trim(),
      password: yang_password.value
    };

    console.log('[登录] 发送的数据：', { ...yang_payload, password: '******' });
    yang_submit.disabled = true;
    yang_submit.textContent = '登录中…';

    try {
      const yang_response = await fetch(`${yang_baseUrl()}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(yang_payload)
      });
      const yang_data = await yang_response.json();
      console.log('[登录] 服务端返回的数据：', yang_data);

      if (yang_data.code === 0) {
        localStorage.setItem('yang_token', yang_data.data.token);
        localStorage.setItem('yang_user', JSON.stringify(yang_data.data.user));
        yang_submit.textContent = '登录成功，正在跳转…';
        const yang_redirect = new URLSearchParams(window.location.search).get('redirect') || '';
        const yang_allowed = /^[a-z0-9_-]+\.html$/i.test(yang_redirect);
        window.location.href = yang_allowed ? yang_redirect : 'index.html';
      } else {
        console.error('[登录] 失败：', yang_data.msg);
        yang_showError(yang_data.msg || '登录失败');
        yang_submit.disabled = false;
        yang_submit.textContent = '登录';
      }
    } catch (yang_errorObject) {
      console.error('[登录] 请求异常：', yang_errorObject);
      yang_showError('无法连接后端服务，请确认 http://localhost:8325 已启动');
      yang_submit.disabled = false;
      yang_submit.textContent = '登录';
    }
  });
})();
