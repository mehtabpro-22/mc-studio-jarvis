/**
 * Fully OFFLINE voice engine.
 * Uses Vosk (local Kaldi-based speech recognizer) running entirely on-device.
 * No API key, no internet connection, no cloud service is contacted for voice.
 *
 * Requires a Vosk language model placed under /models/<lang> at build time
 * (see README-BUILD.md -> "Voice models"). English + a generic multilingual
 * model (works reasonably for Roman Urdu phonetics) are supported out of the box;
 * swap the model folder to change language.
 */
const path = require('path');
const fs = require('fs');
const { app } = require('electron');
const mic = require('mic');

let vosk;
try {
  vosk = require('vosk');
} catch (e) {
  vosk = null; // allows the app to still load if native module isn't built yet
}

class VoiceEngine {
  constructor({ onPartial, onFinal }) {
    this.onPartial = onPartial;
    this.onFinal = onFinal;
    this.recognizer = null;
    this.micInstance = null;
    this.running = false;
    this._initModel();
  }

  _modelPath() {
    const bundled = path.join(process.resourcesPath || __dirname, 'models', 'vosk-model-small-en-us');
    const dev = path.join(__dirname, '..', '..', 'models', 'vosk-model-small-en-us');
    return fs.existsSync(bundled) ? bundled : dev;
  }

  _initModel() {
    if (!vosk) return;
    const modelPath = this._modelPath();
    if (!fs.existsSync(modelPath)) {
      console.warn('[voice] No Vosk model found at', modelPath, '- download one, see README-BUILD.md');
      return;
    }
    vosk.setLogLevel(-1);
    this.model = new vosk.Model(modelPath);
    this.recognizer = new vosk.Recognizer({ model: this.model, sampleRate: 16000 });
  }

  start() {
    if (this.running || !this.recognizer) return { ok: false, reason: 'model-missing' };
    this.running = true;

    this.micInstance = mic({
      rate: '16000',
      channels: '1',
      debug: false,
      fileType: 'raw'
    });
    const micStream = this.micInstance.getAudioStream();

    micStream.on('data', (data) => {
      if (this.recognizer.acceptWaveform(data)) {
        const result = this.recognizer.result();
        if (result.text && result.text.trim()) {
          this.onFinal && this.onFinal(result.text.trim());
        }
      } else {
        const partial = this.recognizer.partialResult();
        if (partial.partial) this.onPartial && this.onPartial(partial.partial);
      }
    });

    micStream.on('error', (err) => console.error('[voice] mic error', err));
    this.micInstance.start();
    return { ok: true };
  }

  stop() {
    if (!this.running) return { ok: false };
    this.running = false;
    try { this.micInstance && this.micInstance.stop(); } catch {}
    return { ok: true };
  }
}

module.exports = VoiceEngine;
