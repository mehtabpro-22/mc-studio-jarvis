const fetch = require('node-fetch');

/**
 * Local-first AI provider.
 * Default mode = "local": talks to Ollama running on the user's own machine
 * (http://127.0.0.1:11434) - no API key, no internet required.
 * Optional "cloud" mode can be configured by the user in the wizard if they
 * choose to supply their own key; it is never required.
 */
class AIProvider {
  constructor(cfg) {
    this.cfg = cfg || { mode: 'local', ollamaModel: 'llama3.2' };
  }

  reconfigure(cfg) {
    this.cfg = cfg;
  }

  async ask(text) {
    if (this.cfg.mode === 'cloud' && this.cfg.cloudApiKey) {
      return this._askCloud(text);
    }
    return this._askLocal(text);
  }

  async _askLocal(text) {
    try {
      const res = await fetch('http://127.0.0.1:11434/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: this.cfg.ollamaModel || 'llama3.2',
          prompt: `You are JARVIS, a concise futuristic AI assistant.\nUser: ${text}\nJARVIS:`,
          stream: false
        })
      });
      const data = await res.json();
      return data.response ? data.response.trim() : "I couldn't reach the local model.";
    } catch (e) {
      return 'Local AI engine (Ollama) is not running. Start Ollama, or switch to cloud mode in Settings.';
    }
  }

  async _askCloud(text) {
    const res = await fetch(this.cfg.cloudEndpoint || 'https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.cfg.cloudApiKey}`
      },
      body: JSON.stringify({
        model: this.cfg.cloudModel || 'gpt-4o-mini',
        messages: [
          { role: 'system', content: 'You are JARVIS, a concise futuristic AI assistant.' },
          { role: 'user', content: text }
        ]
      })
    });
    const data = await res.json();
    return data.choices?.[0]?.message?.content?.trim() || 'No response from cloud model.';
  }
}

module.exports = AIProvider;
