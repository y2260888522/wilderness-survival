/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* AI 求生问答：调用 POST /api/ai/chat，并在浏览器控制台打印发送与接收的数据 */
(function () {
  const yuan_form = document.getElementById('aiForm');
  const yuan_promptInput = document.getElementById('aiPrompt');
  const yuan_thread = document.getElementById('aiThread');
  const yuan_submitBtn = document.getElementById('aiSubmit');
  const yuan_samples = document.getElementById('aiSamples');

  if (!yuan_form || !yuan_thread) return;

  const yuan_SYSTEM_PROMPT = '你是荒野求生科普网站的助手，用简洁、可执行的中文回答野外生存问题，并提醒安全风险。';

  function yuan_baseUrl() {
    return window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
  }

  function yuan_appendMessage(yuan_role, yuan_text) {
    const yuan_wrap = document.createElement('div');
    yuan_wrap.className = `yuan_ai-msg yuan_ai-${yuan_role}`;
    yuan_wrap.innerHTML = `<span class="yuan_ai-role">${yuan_role === 'user' ? '我' : 'AI 助手'}</span>
      <div class="yuan_ai-bubble"></div>`;
    yuan_wrap.querySelector('.yuan_ai-bubble').textContent = yuan_text;
    yuan_thread.appendChild(yuan_wrap);
    yuan_thread.scrollTop = yuan_thread.scrollHeight;
    return yuan_wrap;
  }

  async function yuan_ask(yuan_question) {
    yuan_appendMessage('user', yuan_question);

    const yuan_pending = yuan_appendMessage('assistant', '正在思考…');
    yuan_pending.classList.add('yuan_ai-pending');

    const yuan_payload = {
      messages: [
        { role: 'system', content: yuan_SYSTEM_PROMPT },
        { role: 'user', content: yuan_question }
      ]
    };

    console.log('[大模型] 发送的数据：', yuan_payload);
    yuan_submitBtn.disabled = true;

    try {
      const yuan_response = await fetch(`${yuan_baseUrl()}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(yuan_payload)
      });

      const yuan_data = await yuan_response.json();
      console.log('[大模型] 接收的数据：', yuan_data);

      yuan_pending.remove();

      if (yuan_data.code === 0) {
        const yuan_info = yuan_data.data || {};
        const yuan_reply = yuan_info.yuan_reply || '（模型未返回内容）';
        const yuan_usage = yuan_info.yuan_usage || {};
        yuan_appendMessage('assistant', yuan_reply);
        console.log(`[大模型] 模型：${yuan_info.yuan_model}，tokens：${yuan_usage.total_tokens || '未知'}`);
      } else {
        console.error('[大模型] 问答失败：', yuan_data.msg);
        yuan_appendMessage('assistant', `抱歉，调用失败了：${yuan_data.msg || '未知错误'}`);
      }
    } catch (yuan_error) {
      yuan_pending.remove();
      console.error('[大模型] 请求异常：', yuan_error);
      yuan_appendMessage('assistant', '无法连接后端服务，请先启动 http://localhost:8325 后重试。');
    } finally {
      yuan_submitBtn.disabled = false;
    }
  }

  yuan_form.addEventListener('submit', function (yuan_event) {
    yuan_event.preventDefault();
    const yuan_question = yuan_promptInput.value.trim();
    if (!yuan_question) {
      console.warn('[大模型] 问题为空，已忽略');
      return;
    }
    yuan_ask(yuan_question);
    yuan_promptInput.value = '';
  });

  yuan_promptInput.addEventListener('keydown', function (yuan_event) {
    if (yuan_event.key === 'Enter' && !yuan_event.shiftKey) {
      yuan_event.preventDefault();
      yuan_form.requestSubmit();
    }
  });

  if (yuan_samples) {
    yuan_samples.addEventListener('click', function (yuan_event) {
      const yuan_btn = yuan_event.target.closest('[data-prompt]');
      if (!yuan_btn) return;
      yuan_promptInput.value = yuan_btn.getAttribute('data-prompt');
      yuan_promptInput.focus();
    });
  }
})();
