'use strict';

const xiaowuVoiceText = {
  'zh-CN': {
    hint: '按住说话，松手提问，上滑取消。轻点也可开始。',
    microphone: '按住说话，或轻点开始语音输入',
    connecting: '正在连接麦克风…', holding: '在听，松手提问', tapping: '在听，轻点结束',
    releaseCancel: '松手取消', processing: '正在转成文字…', cancelled: '已取消本次语音。',
    permission: '请允许麦克风访问，或直接输入问题。',
    unavailable: '这次可以打字，或用手机键盘的麦克风输入。',
    empty: '再说一遍，或直接输入问题。', draft: '识别文字已放入输入框，确认后可发送。',
    service: '语音识别暂时不可用，可以直接输入问题。',
    audioOn: '自动播报开', audioOff: '自动播报关', audioToggle: '回答自动播报',
    playbackRetry: '暂时没有播出，点「听小武说」可重试。',
    playbackUnavailable: '这个浏览器不支持播放，请用系统浏览器打开小武。'
  },
  'zh-TW': {
    hint: '按住說話，鬆手提問，向上滑以取消。輕點也可開始。',
    microphone: '按住說話，或輕點開始語音輸入',
    connecting: '正在連接麥克風…', holding: '正在聽，鬆手提問', tapping: '正在聽，輕點結束',
    releaseCancel: '鬆手取消', processing: '正在轉成文字…', cancelled: '已取消這次語音。',
    permission: '請允許麥克風存取，或直接輸入問題。',
    unavailable: '這次可以打字，或用手機鍵盤的麥克風輸入。',
    empty: '請再說一次，或直接輸入問題。', draft: '識別文字已放入輸入框，確認後可送出。',
    service: '語音辨識暫時不可用，可以直接輸入問題。',
    audioOn: '自動播報開', audioOff: '自動播報關', audioToggle: '回答自動播報',
    playbackRetry: '暫時沒有播出，點「聽小武說」可重試。',
    playbackUnavailable: '這個瀏覽器不支援播放，請使用系統瀏覽器開啟小武。'
  },
  'en-US': {
    hint: 'Hold to talk and release to ask. Slide up to cancel. You can also tap to start.',
    microphone: 'Hold or tap to speak',
    connecting: 'Connecting the microphone…', holding: 'Listening. Release to ask.', tapping: 'Listening. Tap to finish.',
    releaseCancel: 'Release to cancel.', processing: 'Transcribing…', cancelled: 'Voice input canceled.',
    permission: 'Allow microphone access, or type your question.',
    unavailable: 'Type your question or use your phone keyboard’s dictation.',
    empty: 'Try saying it again, or type your question.', draft: 'Review the transcript in the input field, then send it.',
    service: 'Speech recognition is currently unavailable. You can type your question.',
    audioOn: 'Audio on', audioOff: 'Audio off', audioToggle: 'Automatically read answers',
    playbackRetry: 'Select Read aloud beside the answer to try again.'
  },
  'ja-JP': {
    hint: '長押しで話し、離すと送信します。上に滑らせると取消。タップでも開始できます。',
    microphone: '長押しまたはタップで音声入力',
    connecting: 'マイクに接続中…', holding: '聞いています。離すと送信します。', tapping: '聞いています。タップで終了します。',
    releaseCancel: '指を離すと取り消します。', processing: '文字に変換中…', cancelled: '音声入力を取り消しました。',
    permission: 'マイクの使用を許可するか、質問を入力してください。',
    unavailable: '文字入力か、スマートフォンのキーボードの音声入力をご利用ください。',
    empty: 'もう一度話すか、質問を入力してください。', draft: '入力欄の文字を確認して送信できます。',
    service: '音声認識を利用できません。質問を入力してください。',
    audioOn: '音声オン', audioOff: '音声オフ', audioToggle: '回答を自動で読み上げる',
    playbackRetry: '回答の「読み上げ」で再試行できます。'
  },
  'ko-KR': {
    hint: '길게 눌러 말하고 놓으면 질문합니다. 위로 밀면 취소됩니다. 탭으로도 시작할 수 있어요.',
    microphone: '길게 누르거나 탭해서 말하기',
    connecting: '마이크 연결 중…', holding: '듣고 있어요. 놓으면 질문합니다.', tapping: '듣고 있어요. 탭하면 종료합니다.',
    releaseCancel: '놓으면 취소합니다.', processing: '음성을 문자로 변환 중…', cancelled: '음성 입력을 취소했습니다.',
    permission: '마이크 사용을 허용하거나 질문을 입력해 주세요.',
    unavailable: '질문을 입력하거나 휴대전화 키보드의 음성 입력을 사용해 주세요.',
    empty: '다시 말하거나 질문을 입력해 주세요.', draft: '입력란의 변환 내용을 확인한 뒤 보낼 수 있어요.',
    service: '음성 인식을 사용할 수 없어요. 질문을 입력해 주세요.',
    audioOn: '음성 켜짐', audioOff: '음성 꺼짐', audioToggle: '답변 자동 읽기',
    playbackRetry: '답변 옆의 읽기 버튼으로 다시 재생할 수 있어요.'
  }
};

function createVoiceInput({ button, status, transcript, cancelButton, language, beforeCapture, onQuestion, onDraft }) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const maxCaptureMs = 40000;
  const tapThresholdMs = 300;
  const swipeThreshold = 54;
  let localReady = false;
  let session;
  let pointer;
  let ignorePointerClick = false;
  let phase = 'hint';

  function backend() {
    if (localReady && language().startsWith('zh') && navigator.mediaDevices?.getUserMedia && window.MediaRecorder) {
      return 'local';
    }
    return SpeechRecognition ? 'browser' : '';
  }

  function show(nextPhase) {
    phase = nextPhase;
    const copy = xiaowuVoiceText[language()];
    button.dataset.voiceState = phase;
    button.setAttribute('aria-pressed', String(Boolean(session)));
    button.setAttribute('aria-label', session ? copy[phase] : copy.microphone);
    status.textContent = copy[phase];
    cancelButton.hidden = !session;
  }

  function refresh() {
    if (!session) show(backend() ? 'hint' : 'unavailable');
  }

  if (location.protocol === 'http:' || location.protocol === 'https:') {
    fetch(new URL('api/voice/health', location.href), { signal: window.AbortSignal?.timeout?.(2000) })
      .then(response => response.ok ? response.json() : null)
      .then(health => {
        localReady = health?.recognition === 'local-mandarin';
        if (phase === 'hint' || phase === 'unavailable') refresh();
      }).catch(() => {});
  }

  function stopTracks(stream) {
    for (const track of stream?.getTracks() || []) track.stop();
  }

  function clear(cancelCapture) {
    const active = session;
    session = null;
    transcript.textContent = '';
    transcript.hidden = true;
    if (!active) return;
    clearTimeout(active.timer);
    clearTimeout(active.releaseTimer);
    if (!cancelCapture) return;
    active.upload?.abort();
    try { active.recognizer?.abort(); } catch { /* The recognizer may already have ended. */ }
    try {
      if (active.recorder?.state === 'recording') active.recorder.stop();
    } catch { /* Recording may have ended while the release was being processed. */ }
    stopTracks(active.stream);
  }

  function finish(active, issue = '') {
    if (active !== session) return;
    const text = active.finalText?.trim().slice(0, 240);
    const partial = active.interim?.trim().slice(0, 240);
    clear(Boolean(issue));
    if (!issue && text) {
      refresh();
      onQuestion(text);
    } else if (partial && onDraft(partial)) show('draft');
    else show(issue || 'empty');
  }

  function cancel(visible = false) {
    pointer = null;
    const wasCapturing = Boolean(session);
    clear(true);
    if (visible && wasCapturing) show('cancelled');
    else refresh();
  }

  function showListening(active) {
    show(pointer?.canceling ? 'releaseCancel' : active.mode === 'hold' ? 'holding' : 'tapping');
  }

  function completeBrowser(active) {
    active.ended = true;
    if (active === session && (!pointer || active.mode === 'tap')) finish(active);
  }

  function stopCapture(active) {
    if (active !== session || active.stopping) return;
    if (active.ended) {
      finish(active);
      return;
    }
    active.stopping = true;
    show('processing');
    active.releaseTimer = setTimeout(() => finish(active, 'service'), 16000);
    try {
      if (active.recorder?.state === 'recording') active.recorder.stop();
      else if (active.recognizer && active.started) active.recognizer.stop();
    } catch {
      finish(active, 'service');
    }
  }

  function startBrowser(active) {
    const recognizer = new SpeechRecognition();
    active.recognizer = recognizer;
    recognizer.lang = language();
    recognizer.continuous = false;
    recognizer.interimResults = true;
    recognizer.onstart = () => {
      if (active !== session) return;
      active.started = true;
      if (active.stopping) {
        try { recognizer.stop(); } catch { finish(active, 'service'); }
      } else showListening(active);
    };
    recognizer.onresult = ({ results }) => {
      if (active !== session) return;
      const segments = Array.from(results);
      active.finalText = segments.filter(result => result.isFinal).map(result => result[0]?.transcript || '').join(' ');
      active.interim = segments.map(result => result[0]?.transcript || '').join(' ');
      transcript.textContent = active.interim;
      transcript.hidden = !active.interim;
    };
    recognizer.onend = () => completeBrowser(active);
    recognizer.onerror = ({ error }) => {
      const permission = error === 'not-allowed' || error === 'service-not-allowed';
      finish(active, permission ? 'permission' : error === 'no-speech' ? 'empty' : 'service');
    };
    recognizer.start();
  }

  async function startLocal(active) {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: {
      channelCount: 1, echoCancellation: true, noiseSuppression: true
    } });
    if (active !== session || active.stopping) {
      stopTracks(stream);
      if (active === session) finish(active);
      return;
    }
    active.stream = stream;
    const recorder = new MediaRecorder(stream);
    active.recorder = recorder;
    const chunks = [];
    recorder.ondataavailable = ({ data }) => { if (data.size) chunks.push(data); };
    recorder.onerror = () => finish(active, 'service');
    recorder.onstop = async () => {
      stopTracks(stream);
      if (active !== session) return;
      const audio = new Blob(chunks, { type: recorder.mimeType || 'application/octet-stream' });
      if (!audio.size) {
        finish(active);
        return;
      }
      active.upload = new AbortController();
      try {
        const response = await fetch(new URL('api/voice/asr', location.href), {
          method: 'POST', body: audio, signal: active.upload.signal
        });
        if (!response.ok) throw new Error('Voice service error');
        const result = await response.json();
        active.finalText = typeof result.text === 'string' ? result.text : '';
        finish(active);
      } catch {
        finish(active, 'service');
      }
    };
    recorder.start();
    showListening(active);
  }

  function begin(mode) {
    const engine = backend();
    if (!engine) {
      show('unavailable');
      return;
    }
    beforeCapture();
    const active = { mode };
    session = active;
    show('connecting');
    active.timer = setTimeout(() => stopCapture(active), maxCaptureMs);
    try {
      if (engine === 'local') {
        startLocal(active).catch(error =>
          finish(active, error.name === 'NotAllowedError' ? 'permission' : 'service'));
      } else startBrowser(active);
    } catch (error) {
      finish(active, error.name === 'NotAllowedError' ? 'permission' : 'service');
    }
  }

  button.addEventListener('pointerdown', event => {
    ignorePointerClick = false;
    if (event.button !== 0 || pointer || session || !backend()) return;
    pointer = { id: event.pointerId, top: event.clientY, time: performance.now(), canceling: false };
    button.setPointerCapture(event.pointerId);
    begin('hold');
  });

  button.addEventListener('pointermove', event => {
    if (event.pointerId !== pointer?.id || !session || session.stopping) return;
    const canceling = pointer.top - event.clientY >= swipeThreshold;
    if (canceling === pointer.canceling) return;
    pointer.canceling = canceling;
    if (session.started || session.recorder || session.ended) showListening(session);
    else show(canceling ? 'releaseCancel' : 'connecting');
  });

  button.addEventListener('pointerup', event => {
    if (event.pointerId !== pointer?.id) return;
    const held = pointer;
    pointer = null;
    ignorePointerClick = true;
    if (held.canceling) cancel(true);
    else if (session && !session.stopping) {
      const connecting = !session.started && !session.recorder;
      if (!session.ended && (connecting || performance.now() - held.time < tapThresholdMs)) {
        session.mode = 'tap';
        if (session.started || session.recorder) showListening(session);
      } else stopCapture(session);
    }
  });

  for (const name of ['pointercancel', 'lostpointercapture']) {
    button.addEventListener(name, event => {
      if (event.pointerId === pointer?.id) cancel(true);
    });
  }
  button.addEventListener('contextmenu', event => event.preventDefault());
  button.addEventListener('click', event => {
    if (event.detail > 0 && ignorePointerClick) return;
    if (session) stopCapture(session);
    else begin('tap');
  });
  cancelButton.addEventListener('click', () => cancel(true));

  return { cancel, refresh };
}
