/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* RAG 知识库：文件上传、列表、删除与基于知识库的问答 */
(function () {
  const yuan_S = window.yuan_survival;
  const yuan_form = document.getElementById('kbUploadForm');
  const yuan_fileInput = document.getElementById('kbFile');
  const yuan_fileName = document.getElementById('kbFileName');
  const yuan_submitBtn = document.getElementById('kbSubmit');
  const yuan_refreshBtn = document.getElementById('kbRefresh');
  const yuan_status = document.getElementById('kbUploadStatus');
  const yuan_progress = document.getElementById('kbProgress');
  const yuan_progressBar = document.getElementById('kbProgressBar');
  const yuan_progressText = document.getElementById('kbProgressText');
  const yuan_fileList = document.getElementById('kbFileList');
  const yuan_count = document.getElementById('kbCount');
  const yuan_askForm = document.getElementById('kbAskForm');
  const yuan_question = document.getElementById('kbQuestion');
  const yuan_askBtn = document.getElementById('kbAskBtn');
  const yuan_thread = document.getElementById('kbThread');
  const yuan_mode = document.getElementById('kbRetrievalMode');

  if (!yuan_form || !yuan_fileList) return;

  function yuan_baseUrl() {
    return window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
  }

  function yuan_formatSize(yuan_bytes) {
    const yuan_size = Number(yuan_bytes) || 0;
    if (yuan_size >= 1024 * 1024) return `${(yuan_size / 1024 / 1024).toFixed(2)} MB`;
    if (yuan_size >= 1024) return `${(yuan_size / 1024).toFixed(1)} KB`;
    return `${yuan_size} B`;
  }

  function yuan_statusText(yuan_value) {
    return yuan_value === 'parsed' ? '已解析' : '解析失败';
  }

  async function yuan_loadFiles() {
    try {
      const yuan_response = await fetch(`${yuan_baseUrl()}/api/kb/files`);
      const yuan_payload = await yuan_response.json();
      console.log('[知识库] 文件列表：', yuan_payload);

      const yuan_list = (yuan_payload.data && yuan_payload.data.list) || [];
      yuan_count.textContent = `共 ${yuan_list.length} 个文件`;

      if (!yuan_list.length) {
        yuan_fileList.innerHTML = '<tr><td colspan="7" class="yuan_kb-empty">暂无文件，请先上传知识库文件</td></tr>';
        return;
      }

      yuan_fileList.innerHTML = yuan_list.map(function (yuan_file) {
        return `
          <tr>
            <td class="yuan_kb-name">${yuan_S.escapeHtml(yuan_file.yuan_name)}</td>
            <td>${yuan_S.escapeHtml(yuan_file.yuan_file_type)}</td>
            <td>${yuan_formatSize(yuan_file.yuan_size)}</td>
            <td>${Number(yuan_file.yuan_char_count)}</td>
            <td>${Number(yuan_file.yuan_chunk_count)}</td>
            <td><span class="yuan_kb-tag yuan_kb-tag-${yuan_file.yuan_status}">${yuan_statusText(yuan_file.yuan_status)}</span></td>
            <td><button class="yuan_kb-del" type="button" data-id="${yuan_file.yuan_id}" data-name="${yuan_S.escapeHtml(yuan_file.yuan_name)}">删除</button></td>
          </tr>`;
      }).join('');
    } catch (yuan_error) {
      console.error('[知识库] 文件列表加载失败：', yuan_error);
      yuan_fileList.innerHTML = '<tr><td colspan="7" class="yuan_kb-empty">文件列表加载失败，请确认后端已启动</td></tr>';
    }
  }

  function yuan_uploadFile(yuan_file) {
    return new Promise(function (yuan_resolve, yuan_reject) {
      const yuan_data = new FormData();
      yuan_data.append('file', yuan_file);

      const yuan_xhr = new XMLHttpRequest();
      yuan_xhr.open('POST', `${yuan_baseUrl()}/api/kb/upload`);

      yuan_xhr.upload.addEventListener('progress', function (yuan_event) {
        if (!yuan_event.lengthComputable) return;
        const yuan_percent = Math.round((yuan_event.loaded / yuan_event.total) * 100);
        yuan_progress.hidden = false;
        yuan_progressBar.style.width = `${yuan_percent}%`;
        yuan_progressText.textContent = `${yuan_percent}%`;
      });

      yuan_xhr.addEventListener('load', function () {
        try {
          yuan_resolve({ status: yuan_xhr.status, payload: JSON.parse(yuan_xhr.responseText) });
        } catch (yuan_error) {
          yuan_reject(new Error('响应解析失败'));
        }
      });
      yuan_xhr.addEventListener('error', function () {
        yuan_reject(new Error('网络错误，无法连接后端'));
      });

      console.log('[知识库] 上传文件：', { name: yuan_file.name, size: yuan_file.size, type: yuan_file.type });
      yuan_xhr.send(yuan_data);
    });
  }

  yuan_fileInput.addEventListener('change', function () {
    const yuan_file = yuan_fileInput.files[0];
    yuan_fileName.textContent = yuan_file ? `${yuan_file.name}（${yuan_formatSize(yuan_file.size)}）` : '尚未选择文件';
  });

  yuan_form.addEventListener('submit', async function (yuan_event) {
    yuan_event.preventDefault();
    const yuan_file = yuan_fileInput.files[0];
    if (!yuan_file) {
      yuan_status.textContent = '请先选择要上传的文件';
      yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
      return;
    }

    yuan_submitBtn.disabled = true;
    yuan_status.textContent = '正在上传并解析，文件较大时可能需要几十秒…';
    yuan_status.className = 'yuan_kb-status';
    yuan_progress.hidden = false;
    yuan_progressBar.style.width = '0%';

    try {
      const yuan_result = await yuan_uploadFile(yuan_file);
      console.log('[知识库] 上传响应：', yuan_result.payload);

      if (yuan_result.payload.code === 0) {
        const yuan_data = yuan_result.payload.data || {};
        yuan_status.textContent = `上传成功：${yuan_data.yuan_name}，切分 ${yuan_data.yuan_chunk_count} 个片段，向量化 ${yuan_data.yuan_embedded_count} 条`;
        yuan_status.className = 'yuan_kb-status yuan_kb-status-ok';
        yuan_fileInput.value = '';
        yuan_fileName.textContent = '尚未选择文件';
        await yuan_loadFiles();
      } else {
        console.error('[知识库] 上传失败：', yuan_result.payload.msg);
        yuan_status.textContent = `上传失败：${yuan_result.payload.msg}`;
        yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
      }
    } catch (yuan_error) {
      console.error('[知识库] 上传异常：', yuan_error);
      yuan_status.textContent = `上传失败：${yuan_error.message}`;
      yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
    } finally {
      yuan_submitBtn.disabled = false;
      setTimeout(function () {
        yuan_progress.hidden = true;
      }, 1200);
    }
  });

  yuan_fileList.addEventListener('click', async function (yuan_event) {
    const yuan_btn = yuan_event.target.closest('.yuan_kb-del');
    if (!yuan_btn) return;

    const yuan_id = yuan_btn.getAttribute('data-id');
    const yuan_name = yuan_btn.getAttribute('data-name');
    if (!window.confirm(`确认删除「${yuan_name}」及其全部片段？`)) return;

    try {
      const yuan_response = await fetch(`${yuan_baseUrl()}/api/kb/files/${yuan_id}`, { method: 'DELETE' });
      const yuan_payload = await yuan_response.json();
      console.log('[知识库] 删除响应：', yuan_payload);
      if (yuan_payload.code === 0) {
        await yuan_loadFiles();
      } else {
        alert(yuan_payload.msg);
      }
    } catch (yuan_error) {
      console.error('[知识库] 删除失败：', yuan_error);
      alert('删除失败，请检查后端服务');
    }
  });

  function yuan_appendMessage(yuan_role, yuan_text, yuan_sources) {
    const yuan_wrap = document.createElement('div');
    yuan_wrap.className = `yuan_ai-msg yuan_ai-${yuan_role}`;
    yuan_wrap.innerHTML = `<span class="yuan_ai-role">${yuan_role === 'user' ? '我' : '知识库助手'}</span>
      <div class="yuan_ai-bubble"></div>`;
    yuan_wrap.querySelector('.yuan_ai-bubble').textContent = yuan_text;

    if (Array.isArray(yuan_sources) && yuan_sources.length) {
      const yuan_box = document.createElement('div');
      yuan_box.className = 'yuan_kb-sources';
      yuan_box.innerHTML = `<h4>引用来源（Top ${yuan_sources.length}）</h4>` + yuan_sources.map(function (yuan_source) {
        return `<div class="yuan_kb-source">
          <span>[资料${yuan_source.index}] ${yuan_S.escapeHtml(yuan_source.file_name)} · 片段 ${Number(yuan_source.chunk_index) + 1}</span>
          <em>相似度 ${Number(yuan_source.score).toFixed(3)}</em>
          <p>${yuan_S.escapeHtml(yuan_source.content)}</p>
        </div>`;
      }).join('');
      yuan_wrap.appendChild(yuan_box);
    }

    yuan_thread.appendChild(yuan_wrap);
    yuan_thread.scrollTop = yuan_thread.scrollHeight;
    return yuan_wrap;
  }

  yuan_askForm.addEventListener('submit', async function (yuan_event) {
    yuan_event.preventDefault();
    const yuan_text = yuan_question.value.trim();
    if (!yuan_text) {
      console.warn('[知识库] 问题为空，已忽略');
      return;
    }

    yuan_appendMessage('user', yuan_text);
    yuan_question.value = '';
    const yuan_pending = yuan_appendMessage('assistant', '正在检索知识库并生成回答…');
    yuan_pending.classList.add('yuan_ai-pending');
    yuan_askBtn.disabled = true;

    const yuan_requestBody = { question: yuan_text, topK: 4 };
    console.log('[知识库] 发送的问答请求：', yuan_requestBody);

    try {
      const yuan_response = await fetch(`${yuan_baseUrl()}/api/kb/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(yuan_requestBody)
      });
      const yuan_payload = await yuan_response.json();
      console.log('[知识库] 问答响应：', yuan_payload);
      yuan_pending.remove();

      if (yuan_payload.code === 0) {
        const yuan_data = yuan_payload.data || {};
        yuan_appendMessage('assistant', yuan_data.yuan_answer || '（模型未返回内容）', yuan_data.yuan_sources);
        yuan_mode.textContent = `检索方式：${yuan_data.yuan_mode === 'embedding' ? '向量检索' : '关键词检索'}${yuan_data.yuan_usage ? ` · ${yuan_data.yuan_usage.total_tokens} tokens` : ''}`;
      } else {
        console.error('[知识库] 问答失败：', yuan_payload.msg);
        yuan_appendMessage('assistant', `抱歉，问答失败：${yuan_payload.msg}`);
      }
    } catch (yuan_error) {
      yuan_pending.remove();
      console.error('[知识库] 问答异常：', yuan_error);
      yuan_appendMessage('assistant', '无法连接后端服务，请先启动 http://localhost:8325 后重试。');
    } finally {
      yuan_askBtn.disabled = false;
    }
  });

  yuan_question.addEventListener('keydown', function (yuan_event) {
    if (yuan_event.key === 'Enter' && !yuan_event.shiftKey) {
      yuan_event.preventDefault();
      yuan_askForm.requestSubmit();
    }
  });

  yuan_refreshBtn.addEventListener('click', yuan_loadFiles);

  yuan_loadFiles();
})();
