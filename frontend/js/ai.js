/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* AI 求生问答：调用 POST /api/ai/chat，并在浏览器控制台打印发送与接收的数据 */
(function () {
  const yang_form = document.getElementById('aiForm');
  const yang_promptInput = document.getElementById('aiPrompt');
  const yang_thread = document.getElementById('aiThread');
  const yang_submitBtn = document.getElementById('aiSubmit');
  const yang_samples = document.getElementById('aiSamples');

  if (!yang_form || !yang_thread) return;

  const yang_SYSTEM_PROMPT = '你是荒野求生科普网站的助手，用简洁、可执行的中文回答野外生存问题，并提醒安全风险。';

  function yang_baseUrl() {
    return window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
  }

  function yang_appendMessage(yang_role, yang_text) {
    const yang_wrap = document.createElement('div');
    yang_wrap.className = `yang_ai-msg yang_ai-${yang_role}`;
    yang_wrap.innerHTML = `<span class="yang_ai-role">${yang_role === 'user' ? '我' : 'AI 助手'}</span>
      <div class="yang_ai-bubble"></div>`;
    yang_wrap.querySelector('.yang_ai-bubble').textContent = yang_text;
    yang_thread.appendChild(yang_wrap);
    yang_thread.scrollTop = yang_thread.scrollHeight;
    return yang_wrap;
  }

  async function yang_ask(yang_question) {
    yang_appendMessage('user', yang_question);

    const yang_pending = yang_appendMessage('assistant', '正在思考…');
    yang_pending.classList.add('yang_ai-pending');

    const yang_payload = {
      messages: [
        { role: 'system', content: yang_SYSTEM_PROMPT },
        { role: 'user', content: yang_question }
      ]
    };

    console.log('[大模型] 发送的数据：', yang_payload);
    yang_submitBtn.disabled = true;

    try {
      const yang_response = await fetch(`${yang_baseUrl()}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(yang_payload)
      });

      const yang_data = await yang_response.json();
      console.log('[大模型] 接收的数据：', yang_data);

      yang_pending.remove();

      if (yang_data.code === 0) {
        const yang_info = yang_data.data || {};
        const yang_reply = yang_info.yang_reply || '（模型未返回内容）';
        const yang_usage = yang_info.yang_usage || {};
        yang_appendMessage('assistant', yang_reply);
        console.log(`[大模型] 模型：${yang_info.yang_model}，tokens：${yang_usage.total_tokens || '未知'}`);
      } else {
        console.error('[大模型] 问答失败：', yang_data.msg);
        yang_appendMessage('assistant', `抱歉，调用失败了：${yang_data.msg || '未知错误'}`);
      }
    } catch (yang_error) {
      yang_pending.remove();
      console.error('[大模型] 请求异常：', yang_error);
      yang_appendMessage('assistant', '无法连接后端服务，请先启动 http://localhost:8325 后重试。');
    } finally {
      yang_submitBtn.disabled = false;
    }
  }

  yang_form.addEventListener('submit', function (yang_event) {
    yang_event.preventDefault();
    const yang_question = yang_promptInput.value.trim();
    if (!yang_question) {
      console.warn('[大模型] 问题为空，已忽略');
      return;
    }
    yang_ask(yang_question);
    yang_promptInput.value = '';
  });

  yang_promptInput.addEventListener('keydown', function (yang_event) {
    if (yang_event.key === 'Enter' && !yang_event.shiftKey) {
      yang_event.preventDefault();
      yang_form.requestSubmit();
    }
  });

  if (yang_samples) {
    yang_samples.addEventListener('click', function (yang_event) {
      const yang_btn = yang_event.target.closest('[data-prompt]');
      if (!yang_btn) return;
      yang_promptInput.value = yang_btn.getAttribute('data-prompt');
      yang_promptInput.focus();
    });
  }
})();
