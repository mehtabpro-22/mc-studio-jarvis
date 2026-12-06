const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('mcs', {
  completeWizard: (data) => ipcRenderer.invoke('wizard:complete', data),
  startVoice: () => ipcRenderer.invoke('voice:start'),
  stopVoice: () => ipcRenderer.invoke('voice:stop'),
  askAI: (text) => ipcRenderer.invoke('ai:ask', text),
  dbQuery: (sql, params) => ipcRenderer.invoke('db:query', { sql, params }),
  onVoicePartial: (cb) => ipcRenderer.on('voice:partial', (e, t) => cb(t)),
  onVoiceFinal: (cb) => ipcRenderer.on('voice:final', (e, t) => cb(t)),
  onJarvisSpeak: (cb) => ipcRenderer.on('jarvis:speak', (e, t) => cb(t)),
  onJarvisReply: (cb) => ipcRenderer.on('jarvis:reply', (e, d) => cb(d))
});
