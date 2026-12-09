/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* RAG 知识库：文件上传、列表、删除与基于知识库的问答 */
(function () {
  const yang_S = window.yang_survival;
  const yang_form = document.getElementById('kbUploadForm');
  const yang_fileInput = document.getElementById('kbFile');
  const yang_fileName = document.getElementById('kbFileName');
  const yang_submitBtn = document.getElementById('kbSubmit');
  const yang_refreshBtn = document.getElementById('kbRefresh');
  const yang_status = document.getElementById('kbUploadStatus');
  const yang_progress = document.getElementById('kbProgress');
  const yang_progressBar = document.getElementById('kbProgressBar');
  const yang_progressText = document.getElementById('kbProgressText');
  const yang_fileList = document.getElementById('kbFileList');
  const yang_count = document.getElementById('kbCount');
  const yang_askForm = document.getElementById('kbAskForm');
  const yang_question = document.getElementById('kbQuestion');
  const yang_askBtn = document.getElementById('kbAskBtn');
  const yang_thread = document.getElementById('kbThread');
  const yang_mode = document.getElementById('kbRetrievalMode');

  if (!yang_form || !yang_fileList) return;

  function yang_baseUrl() {
    return window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
  }

  function yang_formatSize(yang_bytes) {
    const yang_size = Number(yang_bytes) || 0;
    if (yang_size >= 1024 * 1024) return `${(yang_size / 1024 / 1024).toFixed(2)} MB`;
    if (yang_size >= 1024) return `${(yang_size / 1024).toFixed(1)} KB`;
    return `${yang_size} B`;
  }

  function yang_statusText(yang_value) {
    return yang_value === 'parsed' ? '已解析' : '解析失败';
  }

  async function yang_loadFiles() {
    try {
      const yang_response = await fetch(`${yang_baseUrl()}/api/kb/files`);
      const yang_payload = await yang_response.json();
      console.log('[知识库] 文件列表：', yang_payload);

      const yang_list = (yang_payload.data && yang_payload.data.list) || [];
      yang_count.textContent = `共 ${yang_list.length} 个文件`;

      if (!yang_list.length) {
        yang_fileList.innerHTML = '<tr><td colspan="7" class="yang_kb-empty">暂无文件，请先上传知识库文件</td></tr>';
        return;
      }

      yang_fileList.innerHTML = yang_list.map(function (yang_file) {
        return `
          <tr>
            <td class="yang_kb-name">${yang_S.escapeHtml(yang_file.yang_name)}</td>
            <td>${yang_S.escapeHtml(yang_file.yang_file_type)}</td>
            <td>${yang_formatSize(yang_file.yang_size)}</td>
            <td>${Number(yang_file.yang_char_count)}</td>
            <td>${Number(yang_file.yang_chunk_count)}</td>
            <td><span class="yang_kb-tag yang_kb-tag-${yang_file.yang_status}">${yang_statusText(yang_file.yang_status)}</span></td>
            <td><button class="yang_kb-del" type="button" data-id="${yang_file.yang_id}" data-name="${yang_S.escapeHtml(yang_file.yang_name)}">删除</button></td>
          </tr>`;
      }).join('');
    } catch (yang_error) {
      console.error('[知识库] 文件列表加载失败：', yang_error);
      yang_fileList.innerHTML = '<tr><td colspan="7" class="yang_kb-empty">文件列表加载失败，请确认后端已启动</td></tr>';
    }
  }

  function yang_uploadFile(yang_file) {
    return new Promise(function (yang_resolve, yang_reject) {
      const yang_data = new FormData();
      yang_data.append('file', yang_file);

      const yang_xhr = new XMLHttpRequest();
      yang_xhr.open('POST', `${yang_baseUrl()}/api/kb/upload`);

      yang_xhr.upload.addEventListener('progress', function (yang_event) {
        if (!yang_event.lengthComputable) return;
        const yang_percent = Math.round((yang_event.loaded / yang_event.total) * 100);
        yang_progress.hidden = false;
        yang_progressBar.style.width = `${yang_percent}%`;
        yang_progressText.textContent = `${yang_percent}%`;
      });

      yang_xhr.addEventListener('load', function () {
        try {
          yang_resolve({ status: yang_xhr.status, payload: JSON.parse(yang_xhr.responseText) });
        } catch (yang_error) {
          yang_reject(new Error('响应解析失败'));
        }
      });
      yang_xhr.addEventListener('error', function () {
        yang_reject(new Error('网络错误，无法连接后端'));
      });

      console.log('[知识库] 上传文件：', { name: yang_file.name, size: yang_file.size, type: yang_file.type });
      yang_xhr.send(yang_data);
    });
  }

  yang_fileInput.addEventListener('change', function () {
    const yang_file = yang_fileInput.files[0];
    yang_fileName.textContent = yang_file ? `${yang_file.name}（${yang_formatSize(yang_file.size)}）` : '尚未选择文件';
  });

  yang_form.addEventListener('submit', async function (yang_event) {
    yang_event.preventDefault();
    const yang_file = yang_fileInput.files[0];
    if (!yang_file) {
      yang_status.textContent = '请先选择要上传的文件';
      yang_status.className = 'yang_kb-status yang_kb-status-error';
      return;
    }

    yang_submitBtn.disabled = true;
    yang_status.textContent = '正在上传并解析，文件较大时可能需要几十秒…';
    yang_status.className = 'yang_kb-status';
    yang_progress.hidden = false;
    yang_progressBar.style.width = '0%';

    try {
      const yang_result = await yang_uploadFile(yang_file);
      console.log('[知识库] 上传响应：', yang_result.payload);

      if (yang_result.payload.code === 0) {
        const yang_data = yang_result.payload.data || {};
        yang_status.textContent = `上传成功：${yang_data.yang_name}，切分 ${yang_data.yang_chunk_count} 个片段，向量化 ${yang_data.yang_embedded_count} 条`;
        yang_status.className = 'yang_kb-status yang_kb-status-ok';
        yang_fileInput.value = '';
        yang_fileName.textContent = '尚未选择文件';
        await yang_loadFiles();
      } else {
        console.error('[知识库] 上传失败：', yang_result.payload.msg);
        yang_status.textContent = `上传失败：${yang_result.payload.msg}`;
        yang_status.className = 'yang_kb-status yang_kb-status-error';
      }
    } catch (yang_error) {
      console.error('[知识库] 上传异常：', yang_error);
      yang_status.textContent = `上传失败：${yang_error.message}`;
      yang_status.className = 'yang_kb-status yang_kb-status-error';
    } finally {
      yang_submitBtn.disabled = false;
      setTimeout(function () {
        yang_progress.hidden = true;
      }, 1200);
    }
  });

  yang_fileList.addEventListener('click', async function (yang_event) {
    const yang_btn = yang_event.target.closest('.yang_kb-del');
    if (!yang_btn) return;

    const yang_id = yang_btn.getAttribute('data-id');
    const yang_name = yang_btn.getAttribute('data-name');
    if (!window.confirm(`确认删除「${yang_name}」及其全部片段？`)) return;

    try {
      const yang_response = await fetch(`${yang_baseUrl()}/api/kb/files/${yang_id}`, { method: 'DELETE' });
      const yang_payload = await yang_response.json();
      console.log('[知识库] 删除响应：', yang_payload);
      if (yang_payload.code === 0) {
        await yang_loadFiles();
      } else {
        alert(yang_payload.msg);
      }
    } catch (yang_error) {
      console.error('[知识库] 删除失败：', yang_error);
      alert('删除失败，请检查后端服务');
    }
  });

  function yang_appendMessage(yang_role, yang_text, yang_sources) {
    const yang_wrap = document.createElement('div');
    yang_wrap.className = `yang_ai-msg yang_ai-${yang_role}`;
    yang_wrap.innerHTML = `<span class="yang_ai-role">${yang_role === 'user' ? '我' : '知识库助手'}</span>
      <div class="yang_ai-bubble"></div>`;
    yang_wrap.querySelector('.yang_ai-bubble').textContent = yang_text;

    if (Array.isArray(yang_sources) && yang_sources.length) {
      const yang_box = document.createElement('div');
      yang_box.className = 'yang_kb-sources';
      yang_box.innerHTML = `<h4>引用来源（Top ${yang_sources.length}）</h4>` + yang_sources.map(function (yang_source) {
        return `<div class="yang_kb-source">
          <span>[资料${yang_source.index}] ${yang_S.escapeHtml(yang_source.file_name)} · 片段 ${Number(yang_source.chunk_index) + 1}</span>
          <em>相似度 ${Number(yang_source.score).toFixed(3)}</em>
          <p>${yang_S.escapeHtml(yang_source.content)}</p>
        </div>`;
      }).join('');
      yang_wrap.appendChild(yang_box);
    }

    yang_thread.appendChild(yang_wrap);
    yang_thread.scrollTop = yang_thread.scrollHeight;
    return yang_wrap;
  }

  yang_askForm.addEventListener('submit', async function (yang_event) {
    yang_event.preventDefault();
    const yang_text = yang_question.value.trim();
    if (!yang_text) {
      console.warn('[知识库] 问题为空，已忽略');
      return;
    }

    yang_appendMessage('user', yang_text);
    yang_question.value = '';
    const yang_pending = yang_appendMessage('assistant', '正在检索知识库并生成回答…');
    yang_pending.classList.add('yang_ai-pending');
    yang_askBtn.disabled = true;

    const yang_requestBody = { question: yang_text, topK: 4 };
    console.log('[知识库] 发送的问答请求：', yang_requestBody);

    try {
      const yang_response = await fetch(`${yang_baseUrl()}/api/kb/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(yang_requestBody)
      });
      const yang_payload = await yang_response.json();
      console.log('[知识库] 问答响应：', yang_payload);
      yang_pending.remove();

      if (yang_payload.code === 0) {
        const yang_data = yang_payload.data || {};
        yang_appendMessage('assistant', yang_data.yang_answer || '（模型未返回内容）', yang_data.yang_sources);
        yang_mode.textContent = `检索方式：${yang_data.yang_mode === 'embedding' ? '向量检索' : '关键词检索'}${yang_data.yang_usage ? ` · ${yang_data.yang_usage.total_tokens} tokens` : ''}`;
      } else {
        console.error('[知识库] 问答失败：', yang_payload.msg);
        yang_appendMessage('assistant', `抱歉，问答失败：${yang_payload.msg}`);
      }
    } catch (yang_error) {
      yang_pending.remove();
      console.error('[知识库] 问答异常：', yang_error);
      yang_appendMessage('assistant', '无法连接后端服务，请先启动 http://localhost:8325 后重试。');
    } finally {
      yang_askBtn.disabled = false;
    }
  });

  yang_question.addEventListener('keydown', function (yang_event) {
    if (yang_event.key === 'Enter' && !yang_event.shiftKey) {
      yang_event.preventDefault();
      yang_askForm.requestSubmit();
    }
  });

  yang_refreshBtn.addEventListener('click', yang_loadFiles);

  yang_loadFiles();
})();
