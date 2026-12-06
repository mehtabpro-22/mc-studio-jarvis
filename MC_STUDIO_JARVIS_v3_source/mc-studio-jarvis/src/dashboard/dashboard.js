const modules = [
  { id: 'overview', icon: '◈', label: 'Overview' },
  { id: 'chat', icon: '💬', label: 'Chat with JARVIS' },
  { id: 'voice', icon: '🎙', label: 'Voice Console' },
  { id: 'tasks', icon: '☑', label: 'Tasks & Reminders' },
  { id: 'notes', icon: '✎', label: 'Notes' },
  { id: 'files', icon: '📁', label: 'File Assistant' },
  { id: 'system', icon: '⌁', label: 'System Monitor' },
  { id: 'automations', icon: '⚙', label: 'Automations' },
  { id: 'calendar', icon: '🗓', label: 'Calendar' },
  { id: 'knowledge', icon: '📚', label: 'Knowledge Base' },
  { id: 'aimodel', icon: '🧠', label: 'AI Model Settings' },
  { id: 'appearance', icon: '🎨', label: 'Appearance' },
  { id: 'logs', icon: '🗒', label: 'Logs & History' }
];

const sidebar = document.getElementById('sidebar');
const content = document.getElementById('content');

sidebar.innerHTML = `<div class="brand">MC STUDIO · JARVIS</div>` +
  modules.map(m => `<div class="nav-item" data-id="${m.id}"><span class="icon">${m.icon}</span>${m.label}</div>`).join('');

function setActive(id) {
  sidebar.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.id === id));
  renderPanel(id);
}

sidebar.querySelectorAll('.nav-item').forEach(n => n.addEventListener('click', () => setActive(n.dataset.id)));

function renderPanel(id) {
  switch (id) {
    case 'chat': return renderChat();
    case 'voice': return renderVoice();
    case 'overview': return renderOverview();
    default: return renderPlaceholder(id);
  }
}

function renderOverview() {
  content.innerHTML = `
    <div class="panel">
      <h1>Overview</h1>
      <p class="sub">System status at a glance.</p>
      <div class="stat-grid">
        <div class="stat"><div class="num">LOCAL</div><div class="lbl">AI engine mode</div></div>
        <div class="stat"><div class="num">OFFLINE</div><div class="lbl">Voice recognition</div></div>
        <div class="stat"><div class="num">ACTIVE</div><div class="lbl">BG RUN overlay</div></div>
      </div>
    </div>`;
}

function renderChat() {
  content.innerHTML = `
    <div class="panel">
      <h1>Chat with JARVIS</h1>
      <p class="sub">Talk by typing or speaking — voice runs fully offline.</p>
      <div class="card">
        <div class="chat-log" id="chatLog"></div>
        <div class="chat-input">
          <input id="chatInput" placeholder="Type a message..." />
          <button id="sendBtn">SEND</button>
        </div>
      </div>
    </div>`;

  const log = document.getElementById('chatLog');
  const input = document.getElementById('chatInput');
  const send = document.getElementById('sendBtn');

  function addMsg(text, who) {
    const el = document.createElement('div');
    el.className = `msg ${who}`;
    el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
  }

  async function submit() {
    const text = input.value.trim();
    if (!text) return;
    addMsg(text, 'user');
    input.value = '';
    const reply = await window.mcs.askAI(text);
    addMsg(reply, 'jarvis');
  }

  send.addEventListener('click', submit);
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });

  window.mcs.onJarvisReply(({ text, reply }) => {
    addMsg(text, 'user');
    addMsg(reply, 'jarvis');
  });
}

function renderVoice() {
  content.innerHTML = `
    <div class="panel">
      <h1>Voice Console</h1>
      <p class="sub">Vosk offline recognizer — no API key, nothing leaves this PC.</p>
      <div class="card">
        <div id="voiceStatus">Status: idle</div>
        <div style="margin-top:14px;">
          <button id="voiceStart" style="background:#00eaff;border:none;padding:10px 20px;border-radius:6px;cursor:pointer;font-weight:600;">START LISTENING</button>
          <button id="voiceStop" style="background:transparent;border:1px solid #00eaff;color:#00eaff;padding:10px 20px;border-radius:6px;cursor:pointer;margin-left:10px;">STOP</button>
        </div>
        <p id="voiceTranscript" style="margin-top:16px;color:#7fd6e6;"></p>
      </div>
    </div>`;
  document.getElementById('voiceStart').onclick = () => window.mcs.startVoice();
  document.getElementById('voiceStop').onclick = () => window.mcs.stopVoice();
  window.mcs.onVoicePartial((t) => document.getElementById('voiceTranscript').textContent = t);
  window.mcs.onVoiceFinal((t) => document.getElementById('voiceTranscript').textContent = 'Heard: ' + t);
}

function renderPlaceholder(id) {
  const m = modules.find(x => x.id === id);
  content.innerHTML = `
    <div class="panel">
      <h1>${m.label}</h1>
      <p class="sub">Module scaffold ready — wire up data in src/dashboard/dashboard.js.</p>
      <div class="card">This module's UI shell is in place; extend it with real data/logic as needed.</div>
    </div>`;
}

setActive('overview');
