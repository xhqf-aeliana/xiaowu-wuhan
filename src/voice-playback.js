'use strict';

const xiaowuVoiceClips = {
  wuhan: '../assets/audio/wuhan.mp3',
  community: '../assets/audio/community.mp3',
  zhiminli: '../assets/audio/zhiminli.mp3',
  'valley-campus': '../assets/audio/valley-campus.mp3',
  saig: '../assets/audio/saig.mp3',
  spu: '../assets/audio/spu.mp3',
  'elder-trip': '../assets/audio/elder-trip.mp3',
  monday: '../assets/audio/monday.mp3',
  'm-yct': '../assets/audio/m-yct.mp3',
  'm-hbmuseum': '../assets/audio/m-hbmuseum.mp3',
  'm-eastlake': '../assets/audio/m-eastlake.mp3',
  'm-lihuangpi': '../assets/audio/m-lihuangpi.mp3',
  'm-jianghanguan': '../assets/audio/m-jianghanguan.mp3'
};
const xiaowuSilentClip = '../assets/audio/quiet.wav';

function createVoicePlayback({ buttonLabel, notify, onChange }) {
  const media = new Audio();
  media.preload = 'none';
  const synthesizer = window.speechSynthesis;
  const canSynthesize = Boolean(synthesizer && window.SpeechSynthesisUtterance);
  const usesMandarin = locale => locale.startsWith('zh');
  // Prefer bundled Mandarin recordings; free-form answers can use device speech.
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  const localMandarin = Boolean(/^https?:$/.test(location.protocol) && window.Worker &&
    window.WebAssembly && AudioContext);
  const canRead = (clip, locale) =>
    (usesMandarin(locale) && (Object.hasOwn(xiaowuVoiceClips, clip) || localMandarin)) || canSynthesize;
  let context, worker;
  let requestNumber = 0;
  let current;
  let primed = false;

  function changeButton(item, playing) {
    if (!item?.button) return;
    const label = buttonLabel(item.locale, playing);
    item.button.setAttribute('aria-pressed', String(playing));
    item.button.querySelector('[data-voice-read-label]').textContent = label;
    onChange?.();
  }

  function stop() {
    if (!current) return;
    const previous = current;
    current = null;
    media.onended = media.onerror = null;
    media.pause();
    previous.request?.abort();
    previous.cancelLocal?.();
    if (previous.source) {
      previous.source.onended = null;
      try { previous.source.stop(); } catch {}
      previous.source.disconnect();
    }
    if (previous.audioUrl) URL.revokeObjectURL(previous.audioUrl);
    if (previous.utterance) synthesizer.cancel();
    changeButton(previous, false);
  }

  function prime(locale = '') {
    // Resume inside the original tap; the model and synthesis finish later.
    if (localMandarin && usesMandarin(locale)) {
      try {
        context ??= new AudioContext();
        if (context.state !== 'running') context.resume().catch(() => {});
      } catch {}
    }
    if (primed || current) return;
    primed = true;
    // Start a silent clip on this same player inside the question or toggle gesture.
    const hosted = /^https?:$/.test(location.protocol) && xiaowuSilentClip.startsWith('data:audio/wav');
    media.src = hosted ? 'audio/quiet.wav' : xiaowuSilentClip;
    const source = media.src;
    media.play().catch(() => {
      if (media.src !== source) return;
      if (hosted) {
        media.src = xiaowuSilentClip;
        media.play().catch(() => { primed = false; });
      } else primed = false;
    });
  }

  function chooseVoice(locale) {
    const exact = locale.toLowerCase();
    const language = exact.split('-')[0];
    const voices = synthesizer.getVoices().filter(voice => voice.lang.toLowerCase().split(/[-_]/)[0] === language);
    const score = voice => (voice.lang.toLowerCase().replace('_', '-') === exact ? 8 : 0) +
      (/natural|neural|enhanced|premium/i.test(voice.name) ? 3 : 0) + (voice.localService ? 1 : 0);
    return voices.sort((a, b) => score(b) - score(a))[0];
  }

  function spokenLines(lines) {
    return lines.filter(Boolean).flatMap(line =>
      line.length > 140 ? (line.match(/[^。！？；.!?;]+[。！？；.!?;]?/g) || [line]) : [line]);
  }

  function fail(item) {
    if (current !== item) return;
    stop();
    notify(item.locale, item.button);
  }

  function speakLocally(item, onFailure = () => fail(item)) {
    if (!localMandarin || current !== item || item.localAttempted) return onFailure();
    item.localAttempted = true;
    const text = item.lines.join('\n').replace(/[\x00-\x08\x0b-\x1f]/g, '').slice(0, 1800).trim();
    if (!text) return onFailure();
    const id = ++requestNumber;
    try {
      worker ??= new Worker(new URL('./tts/mandarin-worker.js', document.baseURI), { type: 'module' });
      const engine = worker;
      const cleanup = () => {
        clearTimeout(timer);
        engine.removeEventListener('message', receive);
        engine.removeEventListener('error', recover);
        item.cancelLocal = null;
      };
      const recover = () => {
        cleanup();
        engine.terminate();
        if (worker === engine) worker = null;
        if (current === item) onFailure();
      };
      const receive = async ({ data }) => {
        if (data.id !== id) return;
        cleanup();
        if (current !== item) return;
        if (data.failed || !(data.wav instanceof ArrayBuffer)) return onFailure();
        try {
          if (context?.state === 'running') {
            const buffer = await context.decodeAudioData(data.wav.slice(0));
            if (current !== item) return;
            const source = context.createBufferSource();
            source.buffer = buffer;
            source.connect(context.destination);
            item.source = source;
            source.onended = () => { if (current === item) stop(); };
            source.start();
          } else {
            // Same media element as the silent primer, for environments that suspend Web Audio.
            item.audioUrl = URL.createObjectURL(new Blob([data.wav], { type: 'audio/wav' }));
            playSource(item, item.audioUrl);
          }
        } catch { onFailure(); }
      };
      const timer = setTimeout(recover, 18000);
      item.cancelLocal = cleanup;
      engine.addEventListener('message', receive);
      engine.addEventListener('error', recover, { once: true });
      engine.postMessage({ id, text });
    } catch { item.cancelLocal?.(); onFailure(); }
  }

  function speak(item) {
    if (current !== item) return;
    if (!canSynthesize) {
      fail(item);
      return;
    }
    const sentences = spokenLines(item.lines);
    const voice = chooseVoice(item.locale);
    let index = 0;
    function next() {
      if (current !== item) return;
      if (index >= sentences.length) {
        stop();
        return;
      }
      const utterance = new SpeechSynthesisUtterance(sentences[index++]);
      utterance.lang = item.locale;
      utterance.rate = .95;
      if (voice) utterance.voice = voice;
      item.utterance = utterance;
      utterance.onend = next;
      const recover = () => {
        if (index === 1 && usesMandarin(item.locale) && localMandarin && !item.localAttempted) speakLocally(item);
        else fail(item);
      };
      utterance.onerror = recover;
      try { synthesizer.speak(utterance); } catch { recover(); }
    }
    next();
  }

  function playSource(item, source, fallback = '') {
    media.src = source;
    const resolved = media.src;
    function retry() {
      if (current !== item || media.src !== resolved) return;
      if (fallback) playSource(item, fallback);
      else fail(item);
    }
    media.onended = () => { if (current === item) stop(); };
    media.onerror = retry;
    media.play().catch(retry);
  }

  function play(item, toggle = false) {
    if (!item.loadAudio && !canRead(item.clip, item.locale)) {
      if (toggle) notify(item.locale, item.button, true);
      return;
    }
    const same = item.button && current?.button === item.button;
    stop();
    if (toggle && same) return;
    if (item.loadAudio || (usesMandarin(item.locale) && localMandarin && !Object.hasOwn(xiaowuVoiceClips, item.clip))) prime(item.locale);
    current = item;
    changeButton(item, true);
    if (item.loadAudio) {
      item.request = new AbortController();
      if (item.button && item.loadingLabel) item.button.querySelector('[data-voice-read-label]').textContent = item.loadingLabel;
      item.loadAudio(item.request.signal).then(audio => {
        if (current !== item) return;
        if (typeof audio !== 'string') item.audioUrl = URL.createObjectURL(audio);
        changeButton(item, true);
        playSource(item, item.audioUrl || audio);
      }).catch(() => fail(item));
      return;
    }
    const clip = usesMandarin(item.locale) ? xiaowuVoiceClips[item.clip] : '';
    if (!clip) {
      if (usesMandarin(item.locale) && localMandarin && (navigator.maxTouchPoints > 0 || !canSynthesize || !chooseVoice(item.locale))) {
        speakLocally(item, () => speak(item));
      } else speak(item);
      return;
    }
    const served = /^https?:$/.test(location.protocol) && clip.startsWith('data:audio/mpeg');
    if (served) playSource(item, 'audio/' + item.clip + '.mp3', clip);
    else playSource(item, clip);
  }

  return {
    stop, prime, play,
    isPlayingWithin: element => Boolean(current?.button && element.contains(current.button)),
    canRead
  };
}
