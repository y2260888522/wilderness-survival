/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 商业评论情感分析：上传 Excel → 大模型分类 → Canvas 饼状图 + 精选评论 */
(function () {
  const yuan_S = window.yuan_survival;
  const yuan_form = document.getElementById('reviewForm');
  const yuan_fileInput = document.getElementById('reviewFile');
  const yuan_fileName = document.getElementById('reviewFileName');
  const yuan_fileInfo = document.getElementById('reviewFileInfo');
  const yuan_submitBtn = document.getElementById('reviewSubmit');
  const yuan_resetBtn = document.getElementById('reviewReset');
  const yuan_progress = document.getElementById('reviewProgress');
  const yuan_progressBar = document.getElementById('reviewProgressBar');
  const yuan_progressText = document.getElementById('reviewProgressText');
  const yuan_status = document.getElementById('reviewStatus');
  const yuan_resultSection = document.getElementById('reviewResultSection');
  const yuan_summary = document.getElementById('reviewSummary');
  const yuan_modelInfo = document.getElementById('reviewModelInfo');
  const yuan_stats = document.getElementById('reviewStats');
  const yuan_highlights = document.getElementById('reviewHighlights');
  const yuan_table = document.getElementById('reviewTable');
  const yuan_legend = document.getElementById('reviewLegend');
  const yuan_canvas = document.getElementById('reviewPie');

  if (!yuan_form || !yuan_canvas) return;

  const yuan_COLORS = {
    好评: '#2c5f45',
    中评: '#d98324',
    差评: '#b03a2e'
  };

  let yuan_lastCounts = null;

  function yuan_baseUrl() {
    return window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
  }

  function yuan_formatSize(yuan_bytes) {
    const yuan_size = Number(yuan_bytes) || 0;
    if (yuan_size >= 1024 * 1024) return `${(yuan_size / 1024 / 1024).toFixed(2)} MB`;
    if (yuan_size >= 1024) return `${(yuan_size / 1024).toFixed(1)} KB`;
    return `${yuan_size} B`;
  }

  function yuan_drawPie(yuan_counts) {
    const yuan_total = Object.values(yuan_counts).reduce((yuan_sum, yuan_value) => yuan_sum + yuan_value, 0);
    const yuan_dpr = Math.min(window.devicePixelRatio || 1, 2);
    const yuan_size = Math.min(yuan_canvas.parentElement.clientWidth, 320);
    yuan_canvas.width = yuan_size * yuan_dpr;
    yuan_canvas.height = yuan_size * yuan_dpr;
    yuan_canvas.style.width = `${yuan_size}px`;
    yuan_canvas.style.height = `${yuan_size}px`;

    const yuan_ctx = yuan_canvas.getContext('2d');
    yuan_ctx.setTransform(yuan_dpr, 0, 0, yuan_dpr, 0, 0);
    yuan_ctx.clearRect(0, 0, yuan_size, yuan_size);

    const yuan_center = yuan_size / 2;
    const yuan_radius = yuan_size / 2 - 10;
    const yuan_inner = yuan_radius * 0.55;

    if (!yuan_total) {
      yuan_ctx.beginPath();
      yuan_ctx.arc(yuan_center, yuan_center, yuan_radius, 0, Math.PI * 2);
      yuan_ctx.fillStyle = '#e6e6df';
      yuan_ctx.fill();
      return;
    }

    let yuan_angle = -Math.PI / 2;
    ['好评', '中评', '差评'].forEach(function (yuan_key) {
      const yuan_value = yuan_counts[yuan_key] || 0;
      if (!yuan_value) return;
      const yuan_sweep = (yuan_value / yuan_total) * Math.PI * 2;
      yuan_ctx.beginPath();
      yuan_ctx.moveTo(yuan_center, yuan_center);
      yuan_ctx.arc(yuan_center, yuan_center, yuan_radius, yuan_angle, yuan_angle + yuan_sweep);
      yuan_ctx.closePath();
      yuan_ctx.fillStyle = yuan_COLORS[yuan_key];
      yuan_ctx.fill();
      yuan_ctx.strokeStyle = '#fdfbf4';
      yuan_ctx.lineWidth = 2;
      yuan_ctx.stroke();

      const yuan_labelAngle = yuan_angle + yuan_sweep / 2;
      const yuan_labelRadius = yuan_radius * 0.72;
      const yuan_labelX = yuan_center + Math.cos(yuan_labelAngle) * yuan_labelRadius;
      const yuan_labelY = yuan_center + Math.sin(yuan_labelAngle) * yuan_labelRadius;
      if (yuan_value / yuan_total >= 0.08) {
        yuan_ctx.fillStyle = '#ffffff';
        yuan_ctx.font = '600 13px system-ui, sans-serif';
        yuan_ctx.textAlign = 'center';
        yuan_ctx.textBaseline = 'middle';
        yuan_ctx.fillText(`${Math.round((yuan_value / yuan_total) * 100)}%`, yuan_labelX, yuan_labelY);
      }
      yuan_angle += yuan_sweep;
    });

    yuan_ctx.beginPath();
    yuan_ctx.arc(yuan_center, yuan_center, yuan_inner, 0, Math.PI * 2);
    yuan_ctx.fillStyle = '#fdfbf4';
    yuan_ctx.fill();

    yuan_ctx.fillStyle = '#1f2a22';
    yuan_ctx.font = '600 24px system-ui, sans-serif';
    yuan_ctx.textAlign = 'center';
    yuan_ctx.textBaseline = 'middle';
    yuan_ctx.fillText(String(yuan_total), yuan_center, yuan_center - 8);
    yuan_ctx.fillStyle = '#7b8577';
    yuan_ctx.font = '12px system-ui, sans-serif';
    yuan_ctx.fillText('评论总数', yuan_center, yuan_center + 16);
  }

  function yuan_render(yuan_data) {
    const yuan_counts = yuan_data.yuan_counts || { 好评: 0, 中评: 0, 差评: 0 };
    const yuan_total = yuan_data.yuan_total || 0;
    yuan_lastCounts = yuan_counts;

    yuan_resultSection.hidden = false;
    yuan_summary.textContent = `${yuan_data.yuan_file_name} · 工作表「${yuan_data.yuan_sheet_name}」 · 共 ${yuan_total} 条评论`;
    yuan_modelInfo.textContent = `模型：${yuan_data.yuan_model}${yuan_data.yuan_usage ? ` · ${yuan_data.yuan_usage.total_tokens} tokens` : ''}`;

    yuan_stats.innerHTML = ['好评', '中评', '差评'].map(function (yuan_key) {
      const yuan_value = yuan_counts[yuan_key] || 0;
      const yuan_percent = yuan_total ? Math.round((yuan_value / yuan_total) * 100) : 0;
      return `<div class="yuan_review-stat">
        <span style="background:${yuan_COLORS[yuan_key]}"></span>
        <strong>${yuan_value}</strong>
        <em>${yuan_key} · ${yuan_percent}%</em>
      </div>`;
    }).join('');

    yuan_legend.innerHTML = ['好评', '中评', '差评'].map(function (yuan_key) {
      const yuan_value = yuan_counts[yuan_key] || 0;
      const yuan_percent = yuan_total ? Math.round((yuan_value / yuan_total) * 100) : 0;
      return `<li><i style="background:${yuan_COLORS[yuan_key]}"></i>${yuan_key} <b>${yuan_value}</b> 条（${yuan_percent}%）</li>`;
    }).join('');

    yuan_drawPie(yuan_counts);

    const yuan_picked = yuan_data.yuan_highlights || [];
    yuan_highlights.innerHTML = yuan_picked.length
      ? yuan_picked.map(function (yuan_item) {
        return `<article class="yuan_review-highlight">
          <span class="yuan_review-badge" style="background:${yuan_COLORS[yuan_item.tag] || '#7b8577'}">${yuan_item.tag}</span>
          <p>${yuan_S.escapeHtml(yuan_item.content)}</p>
          <em>#${yuan_item.index} · ${yuan_S.escapeHtml(yuan_item.reason)}</em>
        </article>`;
      }).join('')
      : '<p class="yuan_kb-empty">暂无精选评论</p>';

    yuan_table.innerHTML = (yuan_data.yuan_results || []).map(function (yuan_item) {
      return `<tr>
        <td>${yuan_item.index}</td>
        <td class="yuan_review-content">${yuan_S.escapeHtml(yuan_item.content)}</td>
        <td><span class="yuan_review-badge" style="background:${yuan_COLORS[yuan_item.sentiment] || '#7b8577'}">${yuan_item.sentiment}</span></td>
        <td class="yuan_review-reason">${yuan_S.escapeHtml(yuan_item.reason)}</td>
      </tr>`;
    }).join('');
  }

  yuan_fileInput.addEventListener('change', function () {
    const yuan_file = yuan_fileInput.files[0];
    if (!yuan_file) {
      yuan_fileName.textContent = '支持 .xlsx / .xls，单个文件不超过 10MB';
      yuan_fileInfo.textContent = '尚未选择文件';
      return;
    }
    yuan_fileName.textContent = `${yuan_file.name}（${yuan_formatSize(yuan_file.size)}）`;
    yuan_fileInfo.textContent = yuan_file.name;
  });

  function yuan_uploadAndAnalyze(yuan_file) {
    return new Promise(function (yuan_resolve, yuan_reject) {
      const yuan_data = new FormData();
      yuan_data.append('file', yuan_file);

      const yuan_xhr = new XMLHttpRequest();
      yuan_xhr.open('POST', `${yuan_baseUrl()}/api/review/analyze`);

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

      console.log('[评论分析] 上传文件：', { name: yuan_file.name, size: yuan_file.size, type: yuan_file.type });
      yuan_xhr.send(yuan_data);
    });
  }

  yuan_form.addEventListener('submit', async function (yuan_event) {
    yuan_event.preventDefault();
    const yuan_file = yuan_fileInput.files[0];
    if (!yuan_file) {
      yuan_status.textContent = '请先选择 Excel 评论文件';
      yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
      return;
    }

    yuan_submitBtn.disabled = true;
    yuan_status.textContent = '正在解析 Excel 并调用大模型分类，请稍候…';
    yuan_status.className = 'yuan_kb-status';
    yuan_progress.hidden = false;
    yuan_progressBar.style.width = '0%';

    try {
      const yuan_result = await yuan_uploadAndAnalyze(yuan_file);
      console.log('[评论分析] 大模型返回的数据：', yuan_result.payload);

      if (yuan_result.payload.code === 0) {
        const yuan_data = yuan_result.payload.data || {};
        yuan_render(yuan_data);
        yuan_status.textContent = `分析完成：共 ${yuan_data.yuan_total} 条，好评 ${yuan_data.yuan_counts.好评} · 中评 ${yuan_data.yuan_counts.中评} · 差评 ${yuan_data.yuan_counts.差评}`;
        yuan_status.className = 'yuan_kb-status yuan_kb-status-ok';
        yuan_resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        console.error('[评论分析] 分析失败：', yuan_result.payload.msg);
        yuan_status.textContent = `分析失败：${yuan_result.payload.msg}`;
        yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
      }
    } catch (yuan_error) {
      console.error('[评论分析] 请求异常：', yuan_error);
      yuan_status.textContent = `分析失败：${yuan_error.message}`;
      yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
    } finally {
      yuan_submitBtn.disabled = false;
      setTimeout(function () {
        yuan_progress.hidden = true;
      }, 1200);
    }
  });

  yuan_resetBtn.addEventListener('click', function () {
    yuan_resultSection.hidden = true;
    yuan_fileInput.value = '';
    yuan_fileName.textContent = '支持 .xlsx / .xls，单个文件不超过 10MB';
    yuan_fileInfo.textContent = '尚未选择文件';
    yuan_status.textContent = '';
    yuan_lastCounts = null;
  });

  window.addEventListener('resize', function () {
    if (!yuan_resultSection.hidden && yuan_lastCounts) {
      yuan_drawPie(yuan_lastCounts);
    }
  });
})();
