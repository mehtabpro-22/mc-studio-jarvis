const { app, BrowserWindow, ipcMain, screen } = require('electron');
const path = require('path');
const fs = require('fs');

const Database = require('./src/db/db');
const VoiceEngine = require('./src/voice/voice-offline');
const AIProvider = require('./src/ai/ai-provider');

let splashWin, wizardWin, dashboardWin, overlayWin;
let db, voice, ai;

const CONFIG_PATH = path.join(app.getPath('userData'), 'mcs-config.json');

function loadConfig() {
  try {
    return JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf-8'));
  } catch {
    return null;
  }
}

function saveConfig(cfg) {
  fs.writeFileSync(CONFIG_PATH, JSON.stringify(cfg, null, 2));
}

function createSplash() {
  splashWin = new BrowserWindow({
    width: 480, height: 320, frame: false, transparent: true,
    alwaysOnTop: true, resizable: false,
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  splashWin.loadFile('src/splash/splash.html');
}

function createWizard() {
  wizardWin = new BrowserWindow({
    width: 980, height: 680, frame: false, resizable: false,
    backgroundColor: '#05070a',
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  wizardWin.loadFile('src/wizard/wizard.html');
}

function createDashboard() {
  dashboardWin = new BrowserWindow({
    width: 1400, height: 880, frame: false, backgroundColor: '#05070a',
    webPreferences: { preload: path.join(__dirname, 'preload.js') }
  });
  dashboardWin.loadFile('src/dashboard/dashboard.html');
}

function createOverlay() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  overlayWin = new BrowserWindow({
    width: 260, height: 260, x: width - 300, y: height - 320,
    frame: false, transparent: true, alwaysOnTop: true, resizable: false,
    skipTaskbar: true, focusable: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: true,
      contextIsolation: false
    }
  });
  overlayWin.setAlwaysOnTop(true, 'screen-saver');
  overlayWin.loadFile('src/overlay/overlay.html');
}

app.whenReady().then(() => {
  db = new Database();
  ai = new AIProvider(loadConfig());
  voice = new VoiceEngine({
    onPartial: (text) => overlayWin && overlayWin.webContents.send('voice:partial', text),
    onFinal: async (text) => {
      overlayWin && overlayWin.webContents.send('voice:final', text);
      const reply = await ai.ask(text);
      overlayWin && overlayWin.webContents.send('jarvis:speak', reply);
      dashboardWin && dashboardWin.webContents.send('jarvis:reply', { text, reply });
    }
  });

  createSplash();

  setTimeout(() => {
    splashWin.close();
    const cfg = loadConfig();
    if (cfg && cfg.setupComplete) {
      createDashboard();
      createOverlay();
    } else {
      createWizard();
    }
  }, 2200);
});

ipcMain.handle('wizard:complete', (e, data) => {
  const cfg = { ...data, setupComplete: true };
  saveConfig(cfg);
  ai.reconfigure(cfg);
  wizardWin.close();
  createDashboard();
  createOverlay();
});

ipcMain.handle('voice:start', () => voice.start());
ipcMain.handle('voice:stop', () => voice.stop());

ipcMain.handle('ai:ask', async (e, text) => ai.ask(text));

ipcMain.handle('db:query', (e, { sql, params }) => db.run(sql, params));

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
