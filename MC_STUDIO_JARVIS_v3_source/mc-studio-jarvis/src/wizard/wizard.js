const answers = {
  userName: '', interfaceLang: 'en', voiceLang: 'en-offline', wakeWord: 'jarvis',
  mode: 'local', ollamaModel: 'llama3.2', cloudApiKey: '', cloudModel: 'gpt-4o-mini',
  theme: 'cyan', overlayCorner: 'bottom-right', launchOnStartup: true
};

function textField(step, key, label, placeholder, type = 'text') {
  return `
    <div class="step">
      <h2>${step.title}</h2>
      <p class="desc">${step.desc}</p>
      <div class="field">
        <label>${label}</label>
        <input type="${type}" id="f_${key}" placeholder="${placeholder}" value="${answers[key] || ''}" />
      </div>
    </div>`;
}

function optionField(step, key, options) {
  return `
    <div class="step">
      <h2>${step.title}</h2>
      <p class="desc">${step.desc}</p>
      <div class="option-grid">
        ${options.map(o => `
          <div class="option-card ${answers[key] === o.value ? 'selected' : ''}" data-key="${key}" data-value="${o.value}">
            <h4>${o.label}</h4>
            <p>${o.sub}</p>
          </div>`).join('')}
      </div>
    </div>`;
}

const steps = [
  {
    title: 'Welcome to MC STUDIO JARVIS',
    desc: 'A fully local, offline-voice AI assistant for your desktop. No cloud account is required to use it.',
    render: (s) => `<div class="step"><h2>${s.title}</h2><p class="desc">${s.desc}</p></div>`
  },
  {
    title: 'What should JARVIS call you?',
    desc: 'This name is used in conversation and stored only on this PC.',
    render: (s) => textField(s, 'userName', 'Your name', 'e.g. Ali')
  },
  {
    title: 'Interface language',
    desc: 'Choose the dashboard and wizard language.',
    render: (s) => optionField(s, 'interfaceLang', [
      { value: 'en', label: 'English', sub: 'Default interface language' },
      { value: 'ur', label: 'Urdu', sub: 'اردو انٹرفیس' },
      { value: 'roman-ur', label: 'Roman Urdu', sub: 'Interface in Roman Urdu' }
    ])
  },
  {
    title: 'Voice recognition',
    desc: 'Speech is recognized fully offline on this PC using Vosk — no API key, no internet needed for voice.',
    render: (s) => optionField(s, 'voiceLang', [
      { value: 'en-offline', label: 'English (offline)', sub: 'Vosk small-en-us model' },
      { value: 'ur-offline', label: 'Urdu / Roman Urdu (offline)', sub: 'Vosk multilingual model' }
    ])
  },
  {
    title: 'Wake word',
    desc: 'Say this before a command, or leave default "jarvis".',
    render: (s) => textField(s, 'wakeWord', 'Wake word', 'jarvis')
  },
  {
    title: 'AI engine',
    desc: 'Local mode runs a model on your own PC via Ollama — completely free, no API key. Cloud mode is optional.',
    render: (s) => optionField(s, 'mode', [
      { value: 'local', label: 'Local (recommended)', sub: 'Ollama on this PC — no API key' },
      { value: 'cloud', label: 'Cloud (optional)', sub: 'Bring your own API key' }
    ])
  },
  {
    title: 'Local model name',
    desc: 'Only used if Ollama is installed locally. Default "llama3.2" works for most PCs.',
    render: (s) => textField(s, 'ollamaModel', 'Ollama model tag', 'llama3.2')
  },
  {
    title: 'Cloud API key (optional)',
    desc: 'Leave blank to stay fully local — JARVIS will just use the local engine instead.',
    render: (s) => textField(s, 'cloudApiKey', 'API key', 'sk-... (optional)', 'password')
  },
  {
    title: 'Visual theme',
    desc: 'Choose the holographic color scheme for the dashboard and BG RUN robot.',
    render: (s) => optionField(s, 'theme', [
      { value: 'cyan', label: 'Cyan / Electric Blue', sub: 'Default cyberpunk theme' },
      { value: 'violet', label: 'Violet / Cyan', sub: 'Alternate accent' }
    ])
  },
  {
    title: 'BG RUN overlay position',
    desc: 'Where should the floating holographic robot sit on your screen?',
    render: (s) => optionField(s, 'overlayCorner', [
      { value: 'bottom-right', label: 'Bottom Right', sub: 'Default' },
      { value: 'bottom-left', label: 'Bottom Left', sub: '' },
      { value: 'top-right', label: 'Top Right', sub: '' },
      { value: 'top-left', label: 'Top Left', sub: '' }
    ])
  },
  {
    title: 'Startup behavior',
    desc: 'Launch MC STUDIO JARVIS automatically when Windows starts?',
    render: (s) => optionField(s, 'launchOnStartup', [
      { value: true, label: 'Yes, launch at startup', sub: 'Recommended' },
      { value: false, label: 'No, launch manually', sub: '' }
    ])
  },
  {
    title: 'Review & Finish',
    desc: 'Everything below is stored locally on this PC.',
    render: () => `
      <div class="step"><h2>Review</h2>
      <p class="desc">Name: ${answers.userName || '—'} · Language: ${answers.interfaceLang} · Voice: ${answers.voiceLang} ·
      AI: ${answers.mode} · Theme: ${answers.theme}</p>
      <p class="desc">Click FINISH to launch the dashboard and BG RUN overlay.</p></div>`
  }
];

let current = 0;
const host = document.getElementById('stepHost');
const fill = document.getElementById('progressFill');
const label = document.getElementById('stepLabel');
const backBtn = document.getElementById('backBtn');
const nextBtn = document.getElementById('nextBtn');

function render() {
  const step = steps[current];
  host.innerHTML = step.render(step);
  fill.style.width = `${((current + 1) / steps.length) * 100}%`;
  label.textContent = `STEP ${current + 1} / ${steps.length}`;
  backBtn.disabled = current === 0;
  nextBtn.textContent = current === steps.length - 1 ? 'FINISH' : 'NEXT';

  host.querySelectorAll('.option-card').forEach(card => {
    card.addEventListener('click', () => {
      const key = card.dataset.key;
      let value = card.dataset.value;
      if (value === 'true') value = true;
      if (value === 'false') value = false;
      answers[key] = value;
      render();
    });
  });
}

function collectTextInputs() {
  const step = steps[current];
  host.querySelectorAll('input[type="text"], input[type="password"]').forEach(input => {
    const key = input.id.replace('f_', '');
    answers[key] = input.value;
  });
}

backBtn.addEventListener('click', () => {
  collectTextInputs();
  if (current > 0) { current--; render(); }
});

nextBtn.addEventListener('click', async () => {
  collectTextInputs();
  if (current < steps.length - 1) {
    current++;
    render();
  } else {
    await window.mcs.completeWizard(answers);
  }
});

render();
