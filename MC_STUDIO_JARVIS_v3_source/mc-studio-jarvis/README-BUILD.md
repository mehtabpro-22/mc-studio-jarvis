# MC STUDIO JARVIS — build & run (Windows)

This sandbox cannot compile a Windows `.exe` (no Wine/Windows toolchain here), so you'll
build it on your own Windows PC with these commands. It only takes a few minutes.

## 1. Install prerequisites (once)
- Node.js 18+ : https://nodejs.org
- (Optional, for fully local AI) Ollama: https://ollama.com — then run `ollama pull llama3.2`

## 2. Install the project
```
npm install
```

## 3. Download an offline voice model (one-time, ~40MB)
Voice recognition is 100% offline (Vosk) — no API key, ever. Download a model and place it
in a `models/` folder at the project root:

- English: https://alphacephei.com/vosk/models → `vosk-model-small-en-us-0.15`
  → rename the extracted folder to `models/vosk-model-small-en-us`
- Urdu / multilingual: use `vosk-model-small-cn-0.22`-style multilingual pack or any Vosk
  Urdu community model, extracted the same way under `models/`.

The app looks for `models/vosk-model-small-en-us` by default (see `src/voice/voice-offline.js`).

## 4. Run in dev mode
```
npm start
```

## 5. Build the final .exe
```
npm run build
```
This produces, inside `dist/`:
- `MC_STUDIO_JARVIS_SETUP_v3.exe` — full installer
- `MC_STUDIO_JARVIS_PORTABLE_v3.exe` — portable, no install needed

## Notes
- **No API required for voice** — Vosk runs entirely on-device.
- **No API required for AI** — default mode talks to a local Ollama server
  (`http://127.0.0.1:11434`). Cloud mode is optional and only used if you paste your own key
  in the wizard's "Cloud API key" step.
- The BG RUN floating robot is a live Three.js 3D model (glowing eyes, idle float, particle
  field, speech-reactive pulse) — not a static box.
- 13 dashboard modules are scaffolded in `src/dashboard/dashboard.js`; Chat and Voice Console
  are fully wired, the rest are ready shells to extend.
