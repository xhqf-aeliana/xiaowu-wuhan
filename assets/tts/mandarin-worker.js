import { createEspeak, encodeWav } from './spellophone-0.2.1/dist/browser.js';

let engine;
self.onmessage = async ({ data: { id, text } }) => {
  try {
    engine ??= createEspeak({
      dataUrl: new URL('./spellophone-0.2.1/espeak-ng-data/', import.meta.url),
      languages: ['cmn']
    }).catch(error => { engine = null; throw error; });
    const espeak = await engine;
    const { samples, sampleRate } = espeak.synthesize(text, { voice: 'cmn', rate: 170 });
    if (!samples.length) throw new Error('No audio');
    const wav = encodeWav(samples, sampleRate);
    self.postMessage({ id, wav: wav.buffer }, [wav.buffer]);
  } catch {
    self.postMessage({ id, failed: true });
  }
};
