/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 图像识别：选择户外图片 → POST /api/vision/analyze → 展示场景、对象、风险与建议 */
(function () {
  const yang_S = window.yang_survival;
  const yang_form = document.getElementById('visionForm');
  const yang_fileInput = document.getElementById('visionFile');
  const yang_fileName = document.getElementById('visionFileName');
  const yang_preview = document.getElementById('visionPreview');
  const yang_submitBtn = document.getElementById('visionSubmit');
  const yang_resetBtn = document.getElementById('visionReset');
  const yang_status = document.getElementById('visionStatus');
  const yang_empty = document.getElementById('visionEmpty');
  const yang_result = document.getElementById('visionResult');
  const yang_scene = document.getElementById('visionScene');
  const yang_tags = document.getElementById('visionTags');
  const yang_risks = document.getElementById('visionRisks');
  const yang_advice = document.getElementById('visionAdvice');
  const yang_meta = document.getElementById('visionMeta');

  if (!yang_form || !yang_preview) return;

  function yang_baseUrl() {
    return window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
  }

  function yang_formatSize(yang_bytes) {
    const yang_size = Number(yang_bytes) || 0;
    if (yang_size >= 1024 * 1024) return `${(yang_size / 1024 / 1024).toFixed(2)} MB`;
    return `${(yang_size / 1024).toFixed(1)} KB`;
  }

  yang_fileInput.addEventListener('change', function () {
    const yang_file = yang_fileInput.files[0];
    if (!yang_file) {
      yang_preview.hidden = true;
      yang_fileName.textContent = '支持 jpg / png / webp，不超过 5MB';
      return;
    }
    yang_fileName.textContent = `${yang_file.name}（${yang_formatSize(yang_file.size)}）`;
    yang_preview.src = URL.createObjectURL(yang_file);
    yang_preview.hidden = false;
    console.log('[图像识别] 已选择图片：', { name: yang_file.name, size: yang_file.size, type: yang_file.type });
  });

  function yang_upload(yang_file) {
    return new Promise(function (yang_resolve, yang_reject) {
      const yang_data = new FormData();
      yang_data.append('image', yang_file);

      const yang_xhr = new XMLHttpRequest();
      yang_xhr.open('POST', `${yang_baseUrl()}/api/vision/analyze`);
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
      yang_xhr.send(yang_data);
    });
  }

  yang_form.addEventListener('submit', async function (yang_event) {
    yang_event.preventDefault();
    const yang_file = yang_fileInput.files[0];
    if (!yang_file) {
      yang_status.textContent = '请先选择一张图片';
      yang_status.className = 'yang_kb-status yang_kb-status-error';
      return;
    }

    yang_submitBtn.disabled = true;
    yang_status.textContent = '正在识别，请稍候…';
    yang_status.className = 'yang_kb-status';

    console.log('[图像识别] 发送的请求：', { url: '/api/vision/analyze', fileName: yang_file.name, fileSize: yang_file.size });

    try {
      const yang_response = await yang_upload(yang_file);
      console.log('[图像识别] 大模型返回的数据：', yang_response.payload);

      if (yang_response.payload.code === 0) {
        const yang_data = yang_response.payload.data || {};
        yang_empty.hidden = true;
        yang_result.hidden = false;
        yang_scene.textContent = yang_data.yang_scene || '—';
        yang_tags.innerHTML = (yang_data.yang_tags || []).length
          ? yang_data.yang_tags.map(function (yang_tag) {
            return `<span class="yang_chip">${yang_S.escapeHtml(yang_tag)}</span>`;
          }).join('')
          : '<span class="yang_mm-none">未识别到明显物体</span>';
        yang_risks.innerHTML = (yang_data.yang_risks || []).length
          ? yang_data.yang_risks.map(function (yang_risk) {
            return `<li>${yang_S.escapeHtml(yang_risk)}</li>`;
          }).join('')
          : '<li>未发现明显风险</li>';
        yang_advice.textContent = yang_data.yang_advice || '暂无建议';
        yang_meta.textContent = `模型：${yang_data.yang_model}${yang_data.yang_usage ? ` · ${yang_data.yang_usage.total_tokens} tokens` : ''}`;
        yang_status.textContent = '识别完成';
        yang_status.className = 'yang_kb-status yang_kb-status-ok';
      } else {
        console.error('[图像识别] 识别失败：', yang_response.payload.msg);
        yang_status.textContent = `识别失败：${yang_response.payload.msg}`;
        yang_status.className = 'yang_kb-status yang_kb-status-error';
      }
    } catch (yang_error) {
      console.error('[图像识别] 请求异常：', yang_error);
      yang_status.textContent = `识别失败：${yang_error.message}`;
      yang_status.className = 'yang_kb-status yang_kb-status-error';
    } finally {
      yang_submitBtn.disabled = false;
    }
  });

  yang_resetBtn.addEventListener('click', function () {
    yang_fileInput.value = '';
    yang_preview.hidden = true;
    yang_preview.removeAttribute('src');
    yang_fileName.textContent = '支持 jpg / png / webp，不超过 5MB';
    yang_result.hidden = true;
    yang_empty.hidden = false;
    yang_status.textContent = '';
  });
})();
