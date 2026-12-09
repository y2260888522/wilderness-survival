/* 姓名：杨长鉷 | 学号：24001010228 | 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash */
/* 语音识别：浏览器录音或上传音频 → POST /api/audio/transcribe → 展示转写文字 */
(function () {
  const yang_recordBtn = document.getElementById('speechRecord');
  const yang_stopBtn = document.getElementById('speechStop');
  const yang_timer = document.getElementById('speechTimer');
  const yang_audio = document.getElementById('speechAudio');
  const yang_fileInput = document.getElementById('speechFile');
  const yang_fileName = document.getElementById('speechFileName');
  const yang_submitBtn = document.getElementById('speechSubmit');
  const yang_resetBtn = document.getElementById('speechReset');
  const yang_status = document.getElementById('speechStatus');
  const yang_empty = document.getElementById('speechEmpty');
  const yang_result = document.getElementById('speechResult');
  const yang_text = document.getElementById('speechText');
  const yang_meta = document.getElementById('speechMeta');
  const yang_copyBtn = document.getElementById('speechCopy');

  if (!yang_submitBtn || !yang_recordBtn) return;

  let yang_recorder = null;
  let yang_chunks = [];
  let yang_recordedFile = null;
  let yang_uploadedFile = null;
  let yang_timerId = 0;
  let yang_seconds = 0;

  function yang_baseUrl() {
    return window.location.protocol === 'file:' ? 'http://localhost:8325' : window.location.origin;
  }

  function yang_formatSize(yang_bytes) {
    const yang_size = Number(yang_bytes) || 0;
    if (yang_size >= 1024 * 1024) return `${(yang_size / 1024 / 1024).toFixed(2)} MB`;
    return `${(yang_size / 1024).toFixed(1)} KB`;
  }

  function yang_currentFile() {
    return yang_uploadedFile || yang_recordedFile;
  }

  function yang_tick() {
    yang_seconds += 1;
    const yang_m = String(Math.floor(yang_seconds / 60)).padStart(2, '0');
    const yang_s = String(yang_seconds % 60).padStart(2, '0');
    yang_timer.textContent = `${yang_m}:${yang_s}`;
  }

  yang_recordBtn.addEventListener('click', async function () {
    if (!navigator.mediaDevices || !window.MediaRecorder) {
      yang_status.textContent = '当前浏览器不支持录音，请改用上传音频文件';
      yang_status.className = 'yang_kb-status yang_kb-status-error';
      return;
    }

    try {
      const yang_stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const yang_type = MediaRecorder.isTypeSupported('audio/webm;codecs=opus') ? 'audio/webm;codecs=opus' : '';
      yang_recorder = yang_type ? new MediaRecorder(yang_stream, { mimeType: yang_type }) : new MediaRecorder(yang_stream);
      yang_chunks = [];
      yang_seconds = 0;
      yang_timer.textContent = '00:00';

      yang_recorder.addEventListener('dataavailable', function (yang_event) {
        if (yang_event.data.size > 0) yang_chunks.push(yang_event.data);
      });

      yang_recorder.addEventListener('stop', function () {
        const yang_blob = new Blob(yang_chunks, { type: yang_recorder.mimeType || 'audio/webm' });
        const yang_ext = yang_blob.type.includes('mp4') ? 'm4a' : 'webm';
        yang_recordedFile = new File([yang_blob], `录音-${Date.now()}.${yang_ext}`, { type: yang_blob.type });
        yang_uploadedFile = null;
        yang_fileName.textContent = `已录音：${yang_recordedFile.name}（${yang_formatSize(yang_recordedFile.size)}）`;
        yang_audio.src = URL.createObjectURL(yang_blob);
        yang_audio.hidden = false;
        yang_status.textContent = '录音完成，点击「开始识别」转写';
        yang_status.className = 'yang_kb-status yang_kb-status-ok';
        console.log('[语音识别] 录音完成：', { name: yang_recordedFile.name, size: yang_recordedFile.size, type: yang_recordedFile.type, seconds: yang_seconds });
        yang_stream.getTracks().forEach(function (yang_track) {
          yang_track.stop();
        });
      });

      yang_recorder.start();
      yang_recordBtn.disabled = true;
      yang_stopBtn.disabled = false;
      yang_status.textContent = '正在录音…';
      yang_status.className = 'yang_kb-status';
      clearInterval(yang_timerId);
      yang_timerId = setInterval(yang_tick, 1000);
    } catch (yang_error) {
      console.error('[语音识别] 无法开始录音：', yang_error);
      yang_status.textContent = '无法访问麦克风，请检查浏览器权限或改用上传音频';
      yang_status.className = 'yang_kb-status yang_kb-status-error';
    }
  });

  yang_stopBtn.addEventListener('click', function () {
    if (yang_recorder && yang_recorder.state !== 'inactive') {
      yang_recorder.stop();
    }
    clearInterval(yang_timerId);
    yang_recordBtn.disabled = false;
    yang_stopBtn.disabled = true;
  });

  yang_fileInput.addEventListener('change', function () {
    const yang_file = yang_fileInput.files[0];
    if (!yang_file) {
      yang_fileName.textContent = '支持 wav / mp3 / m4a / webm / ogg，不超过 10MB';
      return;
    }
    yang_uploadedFile = yang_file;
    yang_fileName.textContent = `${yang_file.name}（${yang_formatSize(yang_file.size)}）`;
    yang_audio.src = URL.createObjectURL(yang_file);
    yang_audio.hidden = false;
    yang_status.textContent = '音频已选择，点击「开始识别」转写';
    yang_status.className = 'yang_kb-status';
    console.log('[语音识别] 已选择音频：', { name: yang_file.name, size: yang_file.size, type: yang_file.type });
  });

  function yang_transcribe(yang_file) {
    return new Promise(function (yang_resolve, yang_reject) {
      const yang_data = new FormData();
      yang_data.append('audio', yang_file);

      const yang_xhr = new XMLHttpRequest();
      yang_xhr.open('POST', `${yang_baseUrl()}/api/audio/transcribe`);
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

  yang_submitBtn.addEventListener('click', async function () {
    const yang_file = yang_currentFile();
    if (!yang_file) {
      yang_status.textContent = '请先录音或选择音频文件';
      yang_status.className = 'yang_kb-status yang_kb-status-error';
      return;
    }

    yang_submitBtn.disabled = true;
    yang_status.textContent = '正在识别，请稍候…';
    yang_status.className = 'yang_kb-status';
    console.log('[语音识别] 发送的请求：', { url: '/api/audio/transcribe', fileName: yang_file.name, fileSize: yang_file.size });

    try {
      const yang_response = await yang_transcribe(yang_file);
      console.log('[语音识别] 大模型返回的数据：', yang_response.payload);

      if (yang_response.payload.code === 0) {
        const yang_data = yang_response.payload.data || {};
        yang_empty.hidden = true;
        yang_result.hidden = false;
        yang_text.textContent = yang_data.yang_text || '（未识别到语音内容）';
        yang_meta.textContent = `模型：${yang_data.yang_model}${yang_data.yang_language ? ` · 语言：${yang_data.yang_language}` : ''}${yang_data.yang_seconds ? ` · 时长：${yang_data.yang_seconds}s` : ''}`;
        yang_status.textContent = '识别完成';
        yang_status.className = 'yang_kb-status yang_kb-status-ok';
      } else {
        console.error('[语音识别] 识别失败：', yang_response.payload.msg);
        yang_status.textContent = `识别失败：${yang_response.payload.msg}`;
        yang_status.className = 'yang_kb-status yang_kb-status-error';
      }
    } catch (yang_error) {
      console.error('[语音识别] 请求异常：', yang_error);
      yang_status.textContent = `识别失败：${yang_error.message}`;
      yang_status.className = 'yang_kb-status yang_kb-status-error';
    } finally {
      yang_submitBtn.disabled = false;
    }
  });

  yang_copyBtn.addEventListener('click', async function () {
    try {
      await navigator.clipboard.writeText(yang_text.textContent);
      yang_status.textContent = '已复制到剪贴板';
      yang_status.className = 'yang_kb-status yang_kb-status-ok';
    } catch (yang_error) {
      console.error('[语音识别] 复制失败：', yang_error);
    }
  });

  yang_resetBtn.addEventListener('click', function () {
    yang_recordedFile = null;
    yang_uploadedFile = null;
    yang_fileInput.value = '';
    yang_fileName.textContent = '支持 wav / mp3 / m4a / webm / ogg，不超过 10MB';
    yang_audio.hidden = true;
    yang_audio.removeAttribute('src');
    yang_result.hidden = true;
    yang_empty.hidden = false;
    yang_status.textContent = '';
    yang_timer.textContent = '00:00';
    yang_seconds = 0;
  });
})();
