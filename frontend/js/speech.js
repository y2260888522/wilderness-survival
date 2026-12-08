/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 语音识别：浏览器录音或上传音频 → POST /api/audio/transcribe → 展示转写文字 */
(function () {
  const yuan_recordBtn = document.getElementById('speechRecord');
  const yuan_stopBtn = document.getElementById('speechStop');
  const yuan_timer = document.getElementById('speechTimer');
  const yuan_audio = document.getElementById('speechAudio');
  const yuan_fileInput = document.getElementById('speechFile');
  const yuan_fileName = document.getElementById('speechFileName');
  const yuan_submitBtn = document.getElementById('speechSubmit');
  const yuan_resetBtn = document.getElementById('speechReset');
  const yuan_status = document.getElementById('speechStatus');
  const yuan_empty = document.getElementById('speechEmpty');
  const yuan_result = document.getElementById('speechResult');
  const yuan_text = document.getElementById('speechText');
  const yuan_meta = document.getElementById('speechMeta');
  const yuan_copyBtn = document.getElementById('speechCopy');

  if (!yuan_submitBtn || !yuan_recordBtn) return;

  let yuan_recorder = null;
  let yuan_chunks = [];
  let yuan_recordedFile = null;
  let yuan_uploadedFile = null;
  let yuan_timerId = 0;
  let yuan_seconds = 0;

  function yuan_baseUrl() {
    return window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
  }

  function yuan_formatSize(yuan_bytes) {
    const yuan_size = Number(yuan_bytes) || 0;
    if (yuan_size >= 1024 * 1024) return `${(yuan_size / 1024 / 1024).toFixed(2)} MB`;
    return `${(yuan_size / 1024).toFixed(1)} KB`;
  }

  function yuan_currentFile() {
    return yuan_uploadedFile || yuan_recordedFile;
  }

  function yuan_tick() {
    yuan_seconds += 1;
    const yuan_m = String(Math.floor(yuan_seconds / 60)).padStart(2, '0');
    const yuan_s = String(yuan_seconds % 60).padStart(2, '0');
    yuan_timer.textContent = `${yuan_m}:${yuan_s}`;
  }

  yuan_recordBtn.addEventListener('click', async function () {
    if (!navigator.mediaDevices || !window.MediaRecorder) {
      yuan_status.textContent = '当前浏览器不支持录音，请改用上传音频文件';
      yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
      return;
    }

    try {
      const yuan_stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const yuan_type = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : '';
      yuan_recorder = yuan_type ? new MediaRecorder(yuan_stream, { mimeType: yuan_type }) : new MediaRecorder(yuan_stream);
      yuan_chunks = [];
      yuan_seconds = 0;
      yuan_timer.textContent = '00:00';

      yuan_recorder.addEventListener('dataavailable', function (yuan_event) {
        if (yuan_event.data.size > 0) yuan_chunks.push(yuan_event.data);
      });

      yuan_recorder.addEventListener('stop', function () {
        const yuan_blob = new Blob(yuan_chunks, { type: yuan_recorder.mimeType || 'audio/webm' });
        const yuan_ext = yuan_blob.type.includes('mp4') ? 'm4a' : 'webm';
        yuan_recordedFile = new File([yuan_blob], `录音-${Date.now()}.${yuan_ext}`, { type: yuan_blob.type });
        yuan_uploadedFile = null;
        yuan_fileName.textContent = `已录音：${yuan_recordedFile.name}（${yuan_formatSize(yuan_recordedFile.size)}）`;
        yuan_audio.src = URL.createObjectURL(yuan_blob);
        yuan_audio.hidden = false;
        yuan_status.textContent = '录音完成，点击「开始识别」转写';
        yuan_status.className = 'yuan_kb-status yuan_kb-status-ok';
        console.log('[语音识别] 录音完成：', { name: yuan_recordedFile.name, size: yuan_recordedFile.size, type: yuan_recordedFile.type, seconds: yuan_seconds });
        yuan_stream.getTracks().forEach(function (yuan_track) {
          yuan_track.stop();
        });
      });

      yuan_recorder.start();
      yuan_recordBtn.disabled = true;
      yuan_stopBtn.disabled = false;
      yuan_status.textContent = '正在录音…';
      yuan_status.className = 'yuan_kb-status';
      clearInterval(yuan_timerId);
      yuan_timerId = setInterval(yuan_tick, 1000);
    } catch (yuan_error) {
      console.error('[语音识别] 无法开始录音：', yuan_error);
      yuan_status.textContent = '无法访问麦克风，请检查浏览器权限或改用上传音频';
      yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
    }
  });

  yuan_stopBtn.addEventListener('click', function () {
    if (yuan_recorder && yuan_recorder.state !== 'inactive') {
      yuan_recorder.stop();
    }
    clearInterval(yuan_timerId);
    yuan_recordBtn.disabled = false;
    yuan_stopBtn.disabled = true;
  });

  yuan_fileInput.addEventListener('change', function () {
    const yuan_file = yuan_fileInput.files[0];
    if (!yuan_file) {
      yuan_fileName.textContent = '支持 wav / mp3 / m4a / webm / ogg，不超过 10MB';
      return;
    }
    yuan_uploadedFile = yuan_file;
    yuan_fileName.textContent = `${yuan_file.name}（${yuan_formatSize(yuan_file.size)}）`;
    yuan_audio.src = URL.createObjectURL(yuan_file);
    yuan_audio.hidden = false;
    yuan_status.textContent = '音频已选择，点击「开始识别」转写';
    yuan_status.className = 'yuan_kb-status';
    console.log('[语音识别] 已选择音频：', { name: yuan_file.name, size: yuan_file.size, type: yuan_file.type });
  });

  function yuan_transcribe(yuan_file) {
    return new Promise(function (yuan_resolve, yuan_reject) {
      const yuan_data = new FormData();
      yuan_data.append('audio', yuan_file);

      const yuan_xhr = new XMLHttpRequest();
      yuan_xhr.open('POST', `${yuan_baseUrl()}/api/audio/transcribe`);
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

  yuan_submitBtn.addEventListener('click', async function () {
    const yuan_file = yuan_currentFile();
    if (!yuan_file) {
      yuan_status.textContent = '请先录音或选择音频文件';
      yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
      return;
    }

    yuan_submitBtn.disabled = true;
    yuan_status.textContent = '正在识别，请稍候…';
    yuan_status.className = 'yuan_kb-status';
    console.log('[语音识别] 发送的请求：', { url: '/api/audio/transcribe', fileName: yuan_file.name, fileSize: yuan_file.size });

    try {
      const yuan_response = await yuan_transcribe(yuan_file);
      console.log('[语音识别] 大模型返回的数据：', yuan_response.payload);

      if (yuan_response.payload.code === 0) {
        const yuan_data = yuan_response.payload.data || {};
        yuan_empty.hidden = true;
        yuan_result.hidden = false;
        yuan_text.textContent = yuan_data.yuan_text || '（未识别到语音内容）';
        yuan_meta.textContent = `模型：${yuan_data.yuan_model}${yuan_data.yuan_language ? ` · 语言：${yuan_data.yuan_language}` : ''}${yuan_data.yuan_seconds ? ` · 时长：${yuan_data.yuan_seconds}s` : ''}`;
        yuan_status.textContent = '识别完成';
        yuan_status.className = 'yuan_kb-status yuan_kb-status-ok';
      } else {
        console.error('[语音识别] 识别失败：', yuan_response.payload.msg);
        yuan_status.textContent = `识别失败：${yuan_response.payload.msg}`;
        yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
      }
    } catch (yuan_error) {
      console.error('[语音识别] 请求异常：', yuan_error);
      yuan_status.textContent = `识别失败：${yuan_error.message}`;
      yuan_status.className = 'yuan_kb-status yuan_kb-status-error';
    } finally {
      yuan_submitBtn.disabled = false;
    }
  });

  yuan_copyBtn.addEventListener('click', async function () {
    try {
      await navigator.clipboard.writeText(yuan_text.textContent);
      yuan_status.textContent = '已复制到剪贴板';
      yuan_status.className = 'yuan_kb-status yuan_kb-status-ok';
    } catch (yuan_error) {
      console.error('[语音识别] 复制失败：', yuan_error);
    }
  });

  yuan_resetBtn.addEventListener('click', function () {
    yuan_recordedFile = null;
    yuan_uploadedFile = null;
    yuan_fileInput.value = '';
    yuan_fileName.textContent = '支持 wav / mp3 / m4a / webm / ogg，不超过 10MB';
    yuan_audio.hidden = true;
    yuan_audio.removeAttribute('src');
    yuan_result.hidden = true;
    yuan_empty.hidden = false;
    yuan_status.textContent = '';
    yuan_timer.textContent = '00:00';
    yuan_seconds = 0;
  });
})();
