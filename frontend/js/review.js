/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 商业评论情感分析：上传 Excel → 大模型分类 → Canvas 饼状图 + 精选评论 */
(function () {
  const yang_S = window.yang_survival;
  const yang_form = document.getElementById('reviewForm');
  const yang_fileInput = document.getElementById('reviewFile');
  const yang_fileName = document.getElementById('reviewFileName');
  const yang_fileInfo = document.getElementById('reviewFileInfo');
  const yang_submitBtn = document.getElementById('reviewSubmit');
  const yang_resetBtn = document.getElementById('reviewReset');
  const yang_progress = document.getElementById('reviewProgress');
  const yang_progressBar = document.getElementById('reviewProgressBar');
  const yang_progressText = document.getElementById('reviewProgressText');
  const yang_status = document.getElementById('reviewStatus');
  const yang_resultSection = document.getElementById('reviewResultSection');
  const yang_summary = document.getElementById('reviewSummary');
  const yang_modelInfo = document.getElementById('reviewModelInfo');
  const yang_stats = document.getElementById('reviewStats');
  const yang_highlights = document.getElementById('reviewHighlights');
  const yang_table = document.getElementById('reviewTable');
  const yang_legend = document.getElementById('reviewLegend');
  const yang_canvas = document.getElementById('reviewPie');

  if (!yang_form || !yang_canvas) return;

  const yang_COLORS = {
    好评: '#2c5f45',
    中评: '#d98324',
    差评: '#b03a2e'
  };

  let yang_lastCounts = null;

  function yang_baseUrl() {
    return window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
  }

  function yang_formatSize(yang_bytes) {
    const yang_size = Number(yang_bytes) || 0;
    if (yang_size >= 1024 * 1024) return `${(yang_size / 1024 / 1024).toFixed(2)} MB`;
    if (yang_size >= 1024) return `${(yang_size / 1024).toFixed(1)} KB`;
    return `${yang_size} B`;
  }

  function yang_drawPie(yang_counts) {
    const yang_total = Object.values(yang_counts).reduce((yang_sum, yang_value) => yang_sum + yang_value, 0);
    const yang_dpr = Math.min(window.devicePixelRatio || 1, 2);
    const yang_size = Math.min(yang_canvas.parentElement.clientWidth, 320);
    yang_canvas.width = yang_size * yang_dpr;
    yang_canvas.height = yang_size * yang_dpr;
    yang_canvas.style.width = `${yang_size}px`;
    yang_canvas.style.height = `${yang_size}px`;

    const yang_ctx = yang_canvas.getContext('2d');
    yang_ctx.setTransform(yang_dpr, 0, 0, yang_dpr, 0, 0);
    yang_ctx.clearRect(0, 0, yang_size, yang_size);

    const yang_center = yang_size / 2;
    const yang_radius = yang_size / 2 - 10;
    const yang_inner = yang_radius * 0.55;

    if (!yang_total) {
      yang_ctx.beginPath();
      yang_ctx.arc(yang_center, yang_center, yang_radius, 0, Math.PI * 2);
      yang_ctx.fillStyle = '#e6e6df';
      yang_ctx.fill();
      return;
    }

    let yang_angle = -Math.PI / 2;
    ['好评', '中评', '差评'].forEach(function (yang_key) {
      const yang_value = yang_counts[yang_key] || 0;
      if (!yang_value) return;
      const yang_sweep = (yang_value / yang_total) * Math.PI * 2;
      yang_ctx.beginPath();
      yang_ctx.moveTo(yang_center, yang_center);
      yang_ctx.arc(yang_center, yang_center, yang_radius, yang_angle, yang_angle + yang_sweep);
      yang_ctx.closePath();
      yang_ctx.fillStyle = yang_COLORS[yang_key];
      yang_ctx.fill();
      yang_ctx.strokeStyle = '#fdfbf4';
      yang_ctx.lineWidth = 2;
      yang_ctx.stroke();

      const yang_labelAngle = yang_angle + yang_sweep / 2;
      const yang_labelRadius = yang_radius * 0.72;
      const yang_labelX = yang_center + Math.cos(yang_labelAngle) * yang_labelRadius;
      const yang_labelY = yang_center + Math.sin(yang_labelAngle) * yang_labelRadius;
      if (yang_value / yang_total >= 0.08) {
        yang_ctx.fillStyle = '#ffffff';
        yang_ctx.font = '600 13px system-ui, sans-serif';
        yang_ctx.textAlign = 'center';
        yang_ctx.textBaseline = 'middle';
        yang_ctx.fillText(`${Math.round((yang_value / yang_total) * 100)}%`, yang_labelX, yang_labelY);
      }
      yang_angle += yang_sweep;
    });

    yang_ctx.beginPath();
    yang_ctx.arc(yang_center, yang_center, yang_inner, 0, Math.PI * 2);
    yang_ctx.fillStyle = '#fdfbf4';
    yang_ctx.fill();

    yang_ctx.fillStyle = '#1f2a22';
    yang_ctx.font = '600 24px system-ui, sans-serif';
    yang_ctx.textAlign = 'center';
    yang_ctx.textBaseline = 'middle';
    yang_ctx.fillText(String(yang_total), yang_center, yang_center - 8);
    yang_ctx.fillStyle = '#7b8577';
    yang_ctx.font = '12px system-ui, sans-serif';
    yang_ctx.fillText('评论总数', yang_center, yang_center + 16);
  }

  function yang_render(yang_data) {
    const yang_counts = yang_data.yang_counts || { 好评: 0, 中评: 0, 差评: 0 };
    const yang_total = yang_data.yang_total || 0;
    yang_lastCounts = yang_counts;

    yang_resultSection.hidden = false;
    yang_summary.textContent = `${yang_data.yang_file_name} · 工作表「${yang_data.yang_sheet_name}」 · 共 ${yang_total} 条评论`;
    yang_modelInfo.textContent = `模型：${yang_data.yang_model}${yang_data.yang_usage ? ` · ${yang_data.yang_usage.total_tokens} tokens` : ''}`;

    yang_stats.innerHTML = ['好评', '中评', '差评'].map(function (yang_key) {
      const yang_value = yang_counts[yang_key] || 0;
      const yang_percent = yang_total ? Math.round((yang_value / yang_total) * 100) : 0;
      return `<div class="yang_review-stat">
        <span style="background:${yang_COLORS[yang_key]}"></span>
        <strong>${yang_value}</strong>
        <em>${yang_key} · ${yang_percent}%</em>
      </div>`;
    }).join('');

    yang_legend.innerHTML = ['好评', '中评', '差评'].map(function (yang_key) {
      const yang_value = yang_counts[yang_key] || 0;
      const yang_percent = yang_total ? Math.round((yang_value / yang_total) * 100) : 0;
      return `<li><i style="background:${yang_COLORS[yang_key]}"></i>${yang_key} <b>${yang_value}</b> 条（${yang_percent}%）</li>`;
    }).join('');

    yang_drawPie(yang_counts);

    const yang_picked = yang_data.yang_highlights || [];
    yang_highlights.innerHTML = yang_picked.length
      ? yang_picked.map(function (yang_item) {
        return `<article class="yang_review-highlight">
          <span class="yang_review-badge" style="background:${yang_COLORS[yang_item.tag] || '#7b8577'}">${yang_item.tag}</span>
          <p>${yang_S.escapeHtml(yang_item.content)}</p>
          <em>#${yang_item.index} · ${yang_S.escapeHtml(yang_item.reason)}</em>
        </article>`;
      }).join('')
      : '<p class="yang_kb-empty">暂无精选评论</p>';

    yang_table.innerHTML = (yang_data.yang_results || []).map(function (yang_item) {
      return `<tr>
        <td>${yang_item.index}</td>
        <td class="yang_review-content">${yang_S.escapeHtml(yang_item.content)}</td>
        <td><span class="yang_review-badge" style="background:${yang_COLORS[yang_item.sentiment] || '#7b8577'}">${yang_item.sentiment}</span></td>
        <td class="yang_review-reason">${yang_S.escapeHtml(yang_item.reason)}</td>
      </tr>`;
    }).join('');
  }

  yang_fileInput.addEventListener('change', function () {
    const yang_file = yang_fileInput.files[0];
    if (!yang_file) {
      yang_fileName.textContent = '支持 .xlsx / .xls，单个文件不超过 10MB';
      yang_fileInfo.textContent = '尚未选择文件';
      return;
    }
    yang_fileName.textContent = `${yang_file.name}（${yang_formatSize(yang_file.size)}）`;
    yang_fileInfo.textContent = yang_file.name;
  });

  function yang_uploadAndAnalyze(yang_file) {
    return new Promise(function (yang_resolve, yang_reject) {
      const yang_data = new FormData();
      yang_data.append('file', yang_file);

      const yang_xhr = new XMLHttpRequest();
      yang_xhr.open('POST', `${yang_baseUrl()}/api/review/analyze`);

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

      console.log('[评论分析] 上传文件：', { name: yang_file.name, size: yang_file.size, type: yang_file.type });
      yang_xhr.send(yang_data);
    });
  }

  yang_form.addEventListener('submit', async function (yang_event) {
    yang_event.preventDefault();
    const yang_file = yang_fileInput.files[0];
    if (!yang_file) {
      yang_status.textContent = '请先选择 Excel 评论文件';
      yang_status.className = 'yang_kb-status yang_kb-status-error';
      return;
    }

    yang_submitBtn.disabled = true;
    yang_status.textContent = '正在解析 Excel 并调用大模型分类，请稍候…';
    yang_status.className = 'yang_kb-status';
    yang_progress.hidden = false;
    yang_progressBar.style.width = '0%';

    try {
      const yang_result = await yang_uploadAndAnalyze(yang_file);
      console.log('[评论分析] 大模型返回的数据：', yang_result.payload);

      if (yang_result.payload.code === 0) {
        const yang_data = yang_result.payload.data || {};
        yang_render(yang_data);
        yang_status.textContent = `分析完成：共 ${yang_data.yang_total} 条，好评 ${yang_data.yang_counts.好评} · 中评 ${yang_data.yang_counts.中评} · 差评 ${yang_data.yang_counts.差评}`;
        yang_status.className = 'yang_kb-status yang_kb-status-ok';
        yang_resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        console.error('[评论分析] 分析失败：', yang_result.payload.msg);
        yang_status.textContent = `分析失败：${yang_result.payload.msg}`;
        yang_status.className = 'yang_kb-status yang_kb-status-error';
      }
    } catch (yang_error) {
      console.error('[评论分析] 请求异常：', yang_error);
      yang_status.textContent = `分析失败：${yang_error.message}`;
      yang_status.className = 'yang_kb-status yang_kb-status-error';
    } finally {
      yang_submitBtn.disabled = false;
      setTimeout(function () {
        yang_progress.hidden = true;
      }, 1200);
    }
  });

  yang_resetBtn.addEventListener('click', function () {
    yang_resultSection.hidden = true;
    yang_fileInput.value = '';
    yang_fileName.textContent = '支持 .xlsx / .xls，单个文件不超过 10MB';
    yang_fileInfo.textContent = '尚未选择文件';
    yang_status.textContent = '';
    yang_lastCounts = null;
  });

  window.addEventListener('resize', function () {
    if (!yang_resultSection.hidden && yang_lastCounts) {
      yang_drawPie(yang_lastCounts);
    }
  });
})();
