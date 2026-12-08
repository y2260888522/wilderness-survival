/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash */
/* Supabase AI 聊天：浏览器 → Edge Function → SiliconFlow，收发数据打印到控制台 */
(function () {
  const yuan_SUPABASE_URL = 'https://rmyuxqmijhkozmgqzsbj.supabase.co';
  const yuan_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJteXV4cW1pamhrb3ptZ3F6c2JqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MjgwNzMsImV4cCI6MjExMTAwNDA3M30.5W7hyfFjEw52flCA3T8TTZhXSfUywBrRzOfl6X8FIN4';
  const yuan_FUNCTION_URL = `${yuan_SUPABASE_URL}/functions/v1/yuan-ai-chat`;
  const yuan_SESSION_KEY = 'yuan_ai_chat_session_id';
  const yuan_SYSTEM_PROMPT = '你是荒野求生科普网站的助手，用简洁、可执行的中文回答野外生存问题，并提醒安全风险。';
  const yuan_MAX_CONTEXT = 12;

  const yuan_thread = document.getElementById('chatThread');
  const yuan_form = document.getElementById('chatForm');
  const yuan_promptInput = document.getElementById('chatPrompt');
  const yuan_submitBtn = document.getElementById('chatSubmit');
  const yuan_status = document.getElementById('chatStatus');
  const yuan_sessionLabel = document.getElementById('chatSessionId');
  const yuan_samples = document.getElementById('chatSamples');
  const yuan_newBtn = document.getElementById('chatNew');
  const yuan_reloadBtn = document.getElementById('chatReload');

  if (!yuan_thread || !yuan_form) return;

  let yuan_sessionId = '';
  let yuan_history = [];

  function yuan_headers() {
    return {
      'Content-Type': 'application/json',
      apikey: yuan_ANON_KEY,
      Authorization: `Bearer ${yuan_ANON_KEY}`
    };
  }

  function yuan_newSessionId() {
    return `yuan-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function yuan_loadSessionId() {
    let yuan_id = localStorage.getItem(yuan_SESSION_KEY);
    if (!yuan_id) {
      yuan_id = yuan_newSessionId();
      localStorage.setItem(yuan_SESSION_KEY, yuan_id);
    }
    return yuan_id;
  }

  function yuan_setStatus(yuan_text, yuan_type) {
    yuan_status.textContent = yuan_text;
    yuan_status.classList.remove('yuan_chat-status-ok', 'yuan_chat-status-error');
    if (yuan_type) yuan_status.classList.add(`yuan_chat-status-${yuan_type}`);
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

  function yuan_renderEmpty() {
    yuan_thread.innerHTML = '';
    const yuan_wrap = document.createElement('div');
    yuan_wrap.className = 'yuan_ai-msg yuan_ai-assistant';
    yuan_wrap.innerHTML = '<span class="yuan_ai-role">AI 助手</span><div class="yuan_ai-bubble"></div>';
    yuan_wrap.querySelector('.yuan_ai-bubble').textContent =
      '你好，我是荒野求生科普助手。对话通过 Supabase Edge Function 调用大模型，并保存到 Supabase 数据表。';
    yuan_thread.appendChild(yuan_wrap);
  }

  function yuan_renderHistory(yuan_messages) {
    yuan_thread.innerHTML = '';
    if (!yuan_messages.length) {
      yuan_renderEmpty();
      return;
    }
    yuan_messages.forEach((yuan_item) => {
      const yuan_role = yuan_item.yuan_role === 'assistant' ? 'assistant' : 'user';
      yuan_appendMessage(yuan_role, yuan_item.yuan_content);
    });
  }

  async function yuan_fetchHistory() {
    yuan_sessionLabel.textContent = yuan_sessionId;
    yuan_setStatus('正在加载历史…');
    try {
      const yuan_response = await fetch(`${yuan_FUNCTION_URL}?sessionId=${encodeURIComponent(yuan_sessionId)}`, {
        headers: yuan_headers()
      });
      const yuan_data = await yuan_response.json();
      console.log('[Supabase 聊天] 读取历史：', yuan_data);

      if (yuan_data.code !== 0) {
        throw new Error(yuan_data.msg || '读取历史失败');
      }

      const yuan_messages = (yuan_data.data && yuan_data.data.messages) || [];
      yuan_history = yuan_messages.map((yuan_item) => ({
        role: yuan_item.yuan_role,
        content: yuan_item.yuan_content
      }));
      yuan_renderHistory(yuan_messages);
      yuan_setStatus(`已加载 ${yuan_messages.length} 条历史`, 'ok');
    } catch (yuan_error) {
      console.error('[Supabase 聊天] 读取历史失败：', yuan_error);
      yuan_renderEmpty();
      yuan_setStatus('历史加载失败，可直接提问', 'error');
    }
  }

  async function yuan_ask(yuan_question) {
    yuan_appendMessage('user', yuan_question);
    yuan_history.push({ role: 'user', content: yuan_question });

    const yuan_pending = yuan_appendMessage('assistant', '正在思考…');
    yuan_pending.classList.add('yuan_ai-pending');

    const yuan_payload = {
      sessionId: yuan_sessionId,
      messages: [
        { role: 'system', content: yuan_SYSTEM_PROMPT },
        ...yuan_history.slice(-yuan_MAX_CONTEXT)
      ]
    };

    console.log('[Supabase 聊天] 发送的数据：', yuan_payload);
    yuan_submitBtn.disabled = true;
    yuan_setStatus('正在等待模型回复…');
    const yuan_started = Date.now();

    try {
      const yuan_response = await fetch(yuan_FUNCTION_URL, {
        method: 'POST',
        headers: yuan_headers(),
        body: JSON.stringify(yuan_payload)
      });
      const yuan_data = await yuan_response.json();
      console.log('[Supabase 聊天] 接收的数据：', yuan_data);

      yuan_pending.remove();

      if (yuan_data.code !== 0) {
        throw new Error(yuan_data.msg || '调用失败');
      }

      const yuan_info = yuan_data.data || {};
      const yuan_reply = yuan_info.reply || '（模型未返回内容）';
      yuan_history.push({ role: 'assistant', content: yuan_reply });
      yuan_appendMessage('assistant', yuan_reply);

      const yuan_tokens = (yuan_info.usage && yuan_info.usage.total_tokens) || '未知';
      const yuan_seconds = ((Date.now() - yuan_started) / 1000).toFixed(1);
      yuan_setStatus(`模型 ${yuan_info.model || ''} · ${yuan_tokens} tokens · ${yuan_seconds}s`, 'ok');
      console.log(`[Supabase 聊天] 模型：${yuan_info.model}，tokens：${yuan_tokens}，耗时：${yuan_seconds}s`);
    } catch (yuan_error) {
      yuan_pending.remove();
      console.error('[Supabase 聊天] 请求失败：', yuan_error);
      yuan_appendMessage('assistant', `抱歉，调用失败了：${yuan_error.message || '未知错误'}`);
      yuan_setStatus('调用失败，请稍后重试', 'error');
    } finally {
      yuan_submitBtn.disabled = false;
    }
  }

  yuan_form.addEventListener('submit', function (yuan_event) {
    yuan_event.preventDefault();
    const yuan_question = yuan_promptInput.value.trim();
    if (!yuan_question) return;
    yuan_promptInput.value = '';
    yuan_ask(yuan_question);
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

  if (yuan_newBtn) {
    yuan_newBtn.addEventListener('click', function () {
      yuan_sessionId = yuan_newSessionId();
      localStorage.setItem(yuan_SESSION_KEY, yuan_sessionId);
      yuan_history = [];
      yuan_sessionLabel.textContent = yuan_sessionId;
      yuan_renderEmpty();
      yuan_setStatus('已创建新会话', 'ok');
      console.log('[Supabase 聊天] 新会话：', yuan_sessionId);
    });
  }

  if (yuan_reloadBtn) {
    yuan_reloadBtn.addEventListener('click', yuan_fetchHistory);
  }

  yuan_sessionId = yuan_loadSessionId();
  yuan_fetchHistory();
})();
