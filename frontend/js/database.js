/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 数据库连接测试：提交用户名/密码到 POST /api/db/test 并展示成功或失败提示 */
(function () {
  const yuan_form = document.getElementById('dbForm');
  const yuan_userInput = document.getElementById('dbUser');
  const yuan_passwordInput = document.getElementById('dbPassword');
  const yuan_submitBtn = document.getElementById('dbSubmit');
  const yuan_resultBox = document.getElementById('dbResult');

  if (!yuan_form || !yuan_resultBox) return;

  function yuan_baseUrl() {
    return window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
  }

  function yuan_showResult(yuan_isOk, yuan_title, yuan_lines) {
    yuan_resultBox.hidden = false;
    yuan_resultBox.className = `yuan_db-result ${yuan_isOk ? 'yuan_db-ok' : 'yuan_db-error'}`;
    const yuan_items = (yuan_lines || [])
      .map((yuan_line) => `<li>${window.yuan_survival.escapeHtml(yuan_line)}</li>`)
      .join('');
    yuan_resultBox.innerHTML = `
      <h3>${yuan_isOk ? '连接成功' : '连接失败'}</h3>
      <p>${window.yuan_survival.escapeHtml(yuan_title)}</p>
      ${yuan_items ? `<ul>${yuan_items}</ul>` : ''}`;
  }

  yuan_form.addEventListener('submit', async (yuan_event) => {
    yuan_event.preventDefault();

    const yuan_user = yuan_userInput.value.trim();
    const yuan_password = yuan_passwordInput.value;

    if (!yuan_user) {
      const yuan_msg = '请输入数据库用户名';
      console.warn('[数据库测试]', yuan_msg);
      yuan_showResult(false, yuan_msg, []);
      return;
    }

    yuan_submitBtn.disabled = true;
    yuan_submitBtn.textContent = '正在连接…';
    yuan_resultBox.hidden = true;

    const yuan_url = `${yuan_baseUrl()}/api/db/test`;
    try {
      const yuan_response = await fetch(yuan_url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: yuan_user, password: yuan_password })
      });

      const yuan_payload = await yuan_response.json();
      console.log('[接口] POST /api/db/test →', yuan_payload);

      if (yuan_payload.code === 0) {
        const yuan_data = yuan_payload.data || {};
        yuan_showResult(true, yuan_payload.msg || '数据库连接成功', [
          `用户名：${yuan_data.yuan_user}`,
          `主机：${yuan_data.yuan_host}`,
          `数据库：${yuan_data.yuan_database}`,
          `MySQL 版本：${yuan_data.yuan_version}`,
          `数据表数量：${yuan_data.yuan_table_count}（${(yuan_data.yuan_tables || []).join('、')}）`
        ]);
      } else {
        console.error('[数据库测试] 连接失败', yuan_payload.msg);
        yuan_showResult(false, yuan_payload.msg || '数据库连接失败', [
          '请检查用户名、密码是否正确，以及 MySQL 服务是否已启动。',
          '确认 backend/.env 中的 DB_HOST 与 DB_NAME 配置可用。'
        ]);
      }
    } catch (yuan_error) {
      console.error('[数据库测试] 请求异常', yuan_error);
      yuan_showResult(false, '无法连接后端服务', [
        '请先启动后端：双击项目根目录的 start.bat 或在 backend 目录执行 npm start。',
        `接口地址：${yuan_url}`
      ]);
    } finally {
      yuan_submitBtn.disabled = false;
      yuan_submitBtn.innerHTML = `测试连接 ${window.yuan_survival.icon('arrow')}`;
    }
  });

  yuan_form.addEventListener('reset', () => {
    setTimeout(() => {
      yuan_userInput.value = 'root';
      yuan_passwordInput.value = 'root';
      yuan_resultBox.hidden = true;
    }, 0);
  });
})();
