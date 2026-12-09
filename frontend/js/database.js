/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 数据库连接测试：提交用户名/密码到 POST /api/db/test 并展示成功或失败提示 */
(function () {
  const yang_form = document.getElementById('dbForm');
  const yang_userInput = document.getElementById('dbUser');
  const yang_passwordInput = document.getElementById('dbPassword');
  const yang_submitBtn = document.getElementById('dbSubmit');
  const yang_resultBox = document.getElementById('dbResult');

  if (!yang_form || !yang_resultBox) return;

  function yang_baseUrl() {
    return window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
  }

  function yang_showResult(yang_isOk, yang_title, yang_lines) {
    yang_resultBox.hidden = false;
    yang_resultBox.className = `yang_db-result ${yang_isOk ? 'yang_db-ok' : 'yang_db-error'}`;
    const yang_items = (yang_lines || [])
      .map((yang_line) => `<li>${window.yang_survival.escapeHtml(yang_line)}</li>`)
      .join('');
    yang_resultBox.innerHTML = `
      <h3>${yang_isOk ? '连接成功' : '连接失败'}</h3>
      <p>${window.yang_survival.escapeHtml(yang_title)}</p>
      ${yang_items ? `<ul>${yang_items}</ul>` : ''}`;
  }

  yang_form.addEventListener('submit', async (yang_event) => {
    yang_event.preventDefault();

    const yang_user = yang_userInput.value.trim();
    const yang_password = yang_passwordInput.value;

    if (!yang_user) {
      const yang_msg = '请输入数据库用户名';
      console.warn('[数据库测试]', yang_msg);
      yang_showResult(false, yang_msg, []);
      return;
    }

    yang_submitBtn.disabled = true;
    yang_submitBtn.textContent = '正在连接…';
    yang_resultBox.hidden = true;

    const yang_url = `${yang_baseUrl()}/api/db/test`;
    try {
      const yang_response = await fetch(yang_url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user: yang_user, password: yang_password })
      });

      const yang_payload = await yang_response.json();
      console.log('[接口] POST /api/db/test →', yang_payload);

      if (yang_payload.code === 0) {
        const yang_data = yang_payload.data || {};
        yang_showResult(true, yang_payload.msg || '数据库连接成功', [
          `用户名：${yang_data.yang_user}`,
          `主机：${yang_data.yang_host}`,
          `数据库：${yang_data.yang_database}`,
          `MySQL 版本：${yang_data.yang_version}`,
          `数据表数量：${yang_data.yang_table_count}（${(yang_data.yang_tables || []).join('、')}）`
        ]);
      } else {
        console.error('[数据库测试] 连接失败', yang_payload.msg);
        yang_showResult(false, yang_payload.msg || '数据库连接失败', [
          '请检查用户名、密码是否正确，以及 MySQL 服务是否已启动。',
          '确认 backend/.env 中的 DB_HOST 与 DB_NAME 配置可用。'
        ]);
      }
    } catch (yang_error) {
      console.error('[数据库测试] 请求异常', yang_error);
      yang_showResult(false, '无法连接后端服务', [
        '请先启动后端：双击项目根目录的 start.bat 或在 backend 目录执行 npm start。',
        `接口地址：${yang_url}`
      ]);
    } finally {
      yang_submitBtn.disabled = false;
      yang_submitBtn.innerHTML = `测试连接 ${window.yang_survival.icon('arrow')}`;
    }
  });

  yang_form.addEventListener('reset', () => {
    setTimeout(() => {
      yang_userInput.value = 'root';
      yang_passwordInput.value = 'root';
      yang_resultBox.hidden = true;
    }, 0);
  });
})();
