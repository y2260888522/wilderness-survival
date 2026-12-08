/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 图像识别：选择户外图片 → POST /api/vision/analyze → 展示场景、对象、风险与建议 */
(function () {
  const yuan_S = window.yuan_survival;
  const yuan_form = document.getElementById('visionForm');
  const yuan_fileInput = document.getElementById('visionFile');
  const yuan_fileName = document.getElementById('visionFileName');
  const yuan_preview = document.getElementById('visionPreview');
  const yuan_submitBtn = document.getElementById('visionSubmit');
  const yuan_resetBtn = document.getElementById('visionReset');
  const yuan_status = document.getElementById('visionStatus');
  const yuan_empty = document.getElementById('visionEmpty');
  const yuan_result = document.getElementById('visionResult');
  const yuan_scene = document.getElementById('visionScene');
  const yuan_tags = document.getElementById('visionTags');
  const yuan_risks = document.getElementById('visionRisks');
  const yuan_advice = document.getElementById('visionAdvice');
  const yuan_meta = document.getElementById('visionMeta');

  if (!yuan_form || !yuan_preview) return;

  function yuan_baseUrl() {
    return window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
  }

  function yuan_formatSize(yuan_bytes) {
    const yuan_size = Number(yuan_bytes) || 0;
    if (yuan_size >= 1024 * 1024) return `${(yuan_size / 1024 / 1024).toFixed(2)} MB`;
    return `${(yuan_size / 1024).toFixed(1)} KB`;
  }

  yuan_fileInput.addEventListener('change', function () {
    const yuan_file = yuan_fileInput.files[0];
    if (!yuan_file) {
      yuan_preview.hidden = true;
      yuan_fileName.textContent = '支持 jpg / png / webp，不超过 5MB';
      return;
    }
    yuan_fileName.textContent = `${yuan_file.name}（${yuan_formatSize(yuan_file.size)}）`;
    yuan_preview.src = URL.createObjectURL(yuan_file);
    yuan_preview.hidden = false;
    console.log('[图像识别] 已选择图片：', { name: yuan_file.name, size: yuan_file.size, type: yuan_file.type });
  });

  function yuan_upload(yuan_file) {
    return new Promise(function (yuan_resolve, yuan_reject) {
      const yuan_data = new FormData();
      yuan_data.append('image', yuan_file);

      const yuan_xhr = new XMLHttpRequest();
      yuan_xhr.open('POST', `${yuan_baseUrl()}/api/vision/analyze`);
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
      yuan_xhr.send(yuan_data);
    });
  }

  yuan_form.addEventListener('submit', async function (yuan_event) {
    yuan_event.preventDefault();
    const yuan_file = yuan_fileInput.files[0];
    if (!yuan_file) {
      yuan_status.textContent = '请先选择一张图片';
      yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
      return;
    }

    yuan_submitBtn.disabled = true;
    yuan_status.textContent = '正在识别，请稍候…';
    yuan_status.className = 'yuan_kb-status';

    console.log('[图像识别] 发送的请求：', { url: '/api/vision/analyze', fileName: yuan_file.name, fileSize: yuan_file.size });

    try {
      const yuan_response = await yuan_upload(yuan_file);
      console.log('[图像识别] 大模型返回的数据：', yuan_response.payload);

      if (yuan_response.payload.code === 0) {
        const yuan_data = yuan_response.payload.data || {};
        yuan_empty.hidden = true;
        yuan_result.hidden = false;
        yuan_scene.textContent = yuan_data.yuan_scene || '—';
        yuan_tags.innerHTML = (yuan_data.yuan_tags || []).length
          ? yuan_data.yuan_tags.map(function (yuan_tag) {
            return `<span class="yuan_chip">${yuan_S.escapeHtml(yuan_tag)}</span>`;
          }).join('')
          : '<span class="yuan_mm-none">未识别到明显物体</span>';
        yuan_risks.innerHTML = (yuan_data.yuan_risks || []).length
          ? yuan_data.yuan_risks.map(function (yuan_risk) {
            return `<li>${yuan_S.escapeHtml(yuan_risk)}</li>`;
          }).join('')
          : '<li>未发现明显风险</li>';
        yuan_advice.textContent = yuan_data.yuan_advice || '暂无建议';
        yuan_meta.textContent = `模型：${yuan_data.yuan_model}${yuan_data.yuan_usage ? ` · ${yuan_data.yuan_usage.total_tokens} tokens` : ''}`;
        yuan_status.textContent = '识别完成';
        yuan_status.className = 'yuan_kb-status yuan_kb-status-ok';
      } else {
        console.error('[图像识别] 识别失败：', yuan_response.payload.msg);
        yuan_status.textContent = `识别失败：${yuan_response.payload.msg}`;
        yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
      }
    } catch (yuan_error) {
      console.error('[图像识别] 请求异常：', yuan_error);
      yuan_status.textContent = `识别失败：${yuan_error.message}`;
      yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
    } finally {
      yuan_submitBtn.disabled = false;
    }
  });

  yuan_resetBtn.addEventListener('click', function () {
    yuan_fileInput.value = '';
    yuan_preview.hidden = true;
    yuan_preview.removeAttribute('src');
    yuan_fileName.textContent = '支持 jpg / png / webp，不超过 5MB';
    yuan_result.hidden = true;
    yuan_empty.hidden = false;
    yuan_status.textContent = '';
  });
})();
