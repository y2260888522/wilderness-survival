/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash */
/* Supabase AI 聊天：浏览器 → Edge Function → SiliconFlow，收发数据打印到控制台 */
(function () {
  const yang_SUPABASE_URL = 'https://rmyuxqmijhkozmgqzsbj.supabase.co';
  const yang_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJteXV4cW1pamhrb3ptZ3F6c2JqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MjgwNzMsImV4cCI6MjExMTAwNDA3M30.5W7hyfFjEw52flCA3T8TTZhXSfUywBrRzOfl6X8FIN4';
  const yang_FUNCTION_URL = `${yang_SUPABASE_URL}/functions/v1/yuan-ai-chat`;
  const yang_BACKEND_URL = '/api/ai/chat';
  const yang_SESSION_KEY = 'yang_ai_chat_session_id';
  const yang_SYSTEM_PROMPT = '你是荒野求生科普网站的助手，用简洁、可执行的中文回答野外生存问题，并提醒安全风险。';
  const yang_MAX_CONTEXT = 12;

  const yang_thread = document.getElementById('chatThread');
  const yang_form = document.getElementById('chatForm');
  const yang_promptInput = document.getElementById('chatPrompt');
  const yang_submitBtn = document.getElementById('chatSubmit');
  const yang_status = document.getElementById('chatStatus');
  const yang_sessionLabel = document.getElementById('chatSessionId');
  const yang_samples = document.getElementById('chatSamples');
  const yang_newBtn = document.getElementById('chatNew');
  const yang_reloadBtn = document.getElementById('chatReload');

  if (!yang_thread || !yang_form) return;

  let yang_sessionId = '';
  let yang_history = [];

  function yang_headers() {
    return {
      'Content-Type': 'application/json',
      apikey: yang_ANON_KEY,
      Authorization: `Bearer ${yang_ANON_KEY}`
    };
  }

  function yang_newSessionId() {
    return `yuan-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
  }

  function yang_loadSessionId() {
    let yang_id = localStorage.getItem(yang_SESSION_KEY);
    if (!yang_id) {
      yang_id = yang_newSessionId();
      localStorage.setItem(yang_SESSION_KEY, yang_id);
    }
    return yang_id;
  }

  function yang_setStatus(yang_text, yang_type) {
    yang_status.textContent = yang_text;
    yang_status.classList.remove('yang_chat-status-ok', 'yang_chat-status-error');
    if (yang_type) yang_status.classList.add(`yang_chat-status-${yang_type}`);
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

  function yang_renderEmpty() {
    yang_thread.innerHTML = '';
    const yang_wrap = document.createElement('div');
    yang_wrap.className = 'yang_ai-msg yang_ai-assistant';
    yang_wrap.innerHTML = '<span class="yang_ai-role">AI 助手</span><div class="yang_ai-bubble"></div>';
    yang_wrap.querySelector('.yang_ai-bubble').textContent =
      '你好，我是荒野求生科普助手。正常时通过 Supabase Edge Function 调用大模型并保存聊天记录；Edge Function 不可达时会自动改用本站后端模型回答。';
    yang_thread.appendChild(yang_wrap);
  }

  function yang_renderHistory(yang_messages) {
    yang_thread.innerHTML = '';
    if (!yang_messages.length) {
      yang_renderEmpty();
      return;
    }
    yang_messages.forEach((yang_item) => {
      const yang_role = yang_item.yang_role === 'assistant' ? 'assistant' : 'user';
      yang_appendMessage(yang_role, yang_item.yang_content);
    });
  }

  async function yang_fetchHistory() {
    yang_sessionLabel.textContent = yang_sessionId;
    yang_setStatus('正在加载历史…');
    try {
      const yang_response = await fetch(`${yang_FUNCTION_URL}?sessionId=${encodeURIComponent(yang_sessionId)}`, {
        headers: yang_headers()
      });
      const yang_data = await yang_response.json();
      console.log('[Supabase 聊天] 读取历史：', yang_data);

      if (yang_data.code !== 0) {
        throw new Error(yang_data.msg || '读取历史失败');
      }

      const yang_messages = (yang_data.data && yang_data.data.messages) || [];
      yang_history = yang_messages.map((yang_item) => ({
        role: yang_item.yang_role,
        content: yang_item.yang_content
      }));
      yang_renderHistory(yang_messages);
      yang_setStatus(`已加载 ${yang_messages.length} 条历史`, 'ok');
    } catch (yang_error) {
      console.error('[Supabase 聊天] 读取历史失败：', yang_error);
      yang_renderEmpty();
      yang_setStatus('Supabase 不可用，已切换到本地后端模型', 'error');
    }
  }

  async function yang_ask(yang_question) {
    yang_appendMessage('user', yang_question);
    yang_history.push({ role: 'user', content: yang_question });

    const yang_pending = yang_appendMessage('assistant', '正在思考…');
    yang_pending.classList.add('yang_ai-pending');

    const yang_payload = {
      sessionId: yang_sessionId,
      messages: [
        { role: 'system', content: yang_SYSTEM_PROMPT },
        ...yang_history.slice(-yang_MAX_CONTEXT)
      ]
    };

    console.log('[Supabase 聊天] 发送的数据：', yang_payload);
    yang_submitBtn.disabled = true;
    yang_setStatus('正在等待模型回复…');
    const yang_started = Date.now();

    try {
      let yang_info = null;
      try {
        const yang_response = await fetch(yang_FUNCTION_URL, {
          method: 'POST',
          headers: yang_headers(),
          body: JSON.stringify(yang_payload)
        });
        const yang_data = await yang_response.json();
        console.log('[Supabase 聊天] 接收的数据：', yang_data);

        if (yang_data.code !== 0) {
          throw new Error(yang_data.msg || '调用失败');
        }
        yang_info = yang_data.data || {};
      } catch (yang_edgeError) {
        console.warn('[Supabase 聊天] Edge Function 不可用，改用本地后端：', yang_edgeError.message);
        const yang_backendResponse = await fetch(yang_BACKEND_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: yang_payload.messages })
        });
        const yang_backendData = await yang_backendResponse.json();
        console.log('[本地后端] 接收的数据：', yang_backendData);
        if (!yang_backendResponse.ok || yang_backendData.code !== 0) {
          throw new Error(yang_backendData.msg || '本地后端调用失败');
        }
        yang_info = {
          model: `${yang_backendData.data.yang_model}（本地后端）`,
          reply: yang_backendData.data.yang_reply,
          usage: yang_backendData.data.yang_usage
        };
      }

      yang_pending.remove();

      const yang_reply = yang_info.reply || '（模型未返回内容）';
      yang_history.push({ role: 'assistant', content: yang_reply });
      yang_appendMessage('assistant', yang_reply);

      const yang_tokens = (yang_info.usage && yang_info.usage.total_tokens) || '未知';
      const yang_seconds = ((Date.now() - yang_started) / 1000).toFixed(1);
      yang_setStatus(`模型 ${yang_info.model || ''} · ${yang_tokens} tokens · ${yang_seconds}s`, 'ok');
      console.log(`[Supabase 聊天] 模型：${yang_info.model}，tokens：${yang_tokens}，耗时：${yang_seconds}s`);
    } catch (yang_error) {
      yang_pending.remove();
      console.error('[Supabase 聊天] 请求失败：', yang_error);
      yang_appendMessage('assistant', `抱歉，调用失败了：${yang_error.message || '未知错误'}`);
      yang_setStatus('调用失败，请稍后重试', 'error');
    } finally {
      yang_submitBtn.disabled = false;
    }
  }

  yang_form.addEventListener('submit', function (yang_event) {
    yang_event.preventDefault();
    const yang_question = yang_promptInput.value.trim();
    if (!yang_question) return;
    yang_promptInput.value = '';
    yang_ask(yang_question);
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

  if (yang_newBtn) {
    yang_newBtn.addEventListener('click', function () {
      yang_sessionId = yang_newSessionId();
      localStorage.setItem(yang_SESSION_KEY, yang_sessionId);
      yang_history = [];
      yang_sessionLabel.textContent = yang_sessionId;
      yang_renderEmpty();
      yang_setStatus('已创建新会话', 'ok');
      console.log('[Supabase 聊天] 新会话：', yang_sessionId);
    });
  }

  if (yang_reloadBtn) {
    yang_reloadBtn.addEventListener('click', yang_fetchHistory);
  }

  yang_sessionId = yang_loadSessionId();
  yang_fetchHistory();
})();
