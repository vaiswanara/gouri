# Gouri 1.0.0 — Personal Audio Companion (PWA)

A local-first audio player for iPhone, iPad, Mac and Windows. No account, subscription, AI API, audio upload, or Xcode is required for the PWA. Import only audio files you have access to. The existing MP3 in the project root is untouched and is **not** served or bundled with the web app.

## Start a LAN preview

1. On the Mac, double-click `Launch Gouri.command` or run `python3 serve.py` in this folder.
2. Connect the iPhone to the same Wi-Fi network. Open the LAN URL shown in Terminal, for example `http://YOUR-MAC-IP:8766/`.
3. Tap **Import audio**, choose MP3/M4A/WAV files from Files, and tap a track. Choose Edit to set a display name, aliases (comma-separated) and a playlist. Try the transport buttons or type/dictate a command and tap Run.
4. Use Safari's keyboard dictation microphone as a fallback. The app's own microphone and offline service worker need a trusted HTTPS context. HTTP LAN testing is not a complete test of voice or offline PWA installation.

The server serves **only** `pwa/` on port 8766, which does not conflict with the normal LAN Studio port 8765. Stop it with Ctrl+C. Use it only on a trusted local network; no authentication is implemented. If the port is occupied, run `python3 serve.py --port 8767`.

## Cloudflare Pages settings (Git integration)

- Production branch: `main`
- Framework preset: None
- Build command: leave empty
- Build output directory: `pwa`
- Root directory: repository root (leave empty)

Only the `pwa/` directory is published.

## Trusted HTTPS / iPhone install

The simplest production-style option is to deploy the **contents of `pwa/` only** to your existing static HTTPS hosting, e.g. a separate Cloudflare Pages project. Do not upload the project root or any personal audio. This publishes the generic application shell, not your imported media. Alternatively, use `python3 serve.py --cert /path/to/cert.pem --key /path/to/key.pem` with a certificate that the iPhone already trusts and whose hostname matches the URL. No certificate or system trust change is performed automatically.

1. Open the trusted HTTPS URL in Safari, enable Siri and allow microphone permissions if requested.
2. Share → Add to Home Screen → Open as Web App → Add.
3. Launch Gouri from Home Screen. Import audio **inside that installed web app** because browser storage can be isolated by origin or installation. Changing the host, port, protocol, or profile creates a different library.
4. Select English, Telugu or Kannada. Tap the microphone and speak a command. Recognition support and offline voice recognition depend on the OS/browser/language; the keyboard dictation or typing path is always an alternative when available.
5. Verify offline playback: load the app over HTTPS, wait for the initial service worker to install, close/reopen Gouri once online, turn on Airplane Mode and play an imported track. Audio will stay in the device's IndexedDB, subject to browser storage limits/eviction. Keep originals in Files; the app is not a backup.

## Commands

| English | Telugu | Kannada |
|---|---|---|
| Play [track name] | [పేరు] ప్లే చెయ్యి | [ಹೆಸರು] ಪ್ಲೇ ಮಾಡಿ |
| Pause | కాసేపు ఆపు | ಸ್ವಲ್ಪ ನಿಲ್ಲಿಸು |
| Stop | ఆపు | ನಿಲ್ಲಿಸು |
| Resume | కొనసాగించు | ಮುಂದುವರಿಸು |
| Next | తర్వాతి పాట | ಮುಂದಿನ ಹಾಡು |
| Previous | ముందు పాట | ಹಿಂದಿನ ಹಾಡು |
| Restart | మళ్ళీ మొదటి నుంచి | ಮತ್ತೆ ಮೊದಲಿನಿಂದ |
| Stop after 30 minutes | 30 నిమిషాల తర్వాత ఆపు | 30 ನಿಮಿಷಗಳ ನಂತರ ನಿಲ್ಲಿಸು |
| Back 15 seconds | 15 సెకన్లు వెనక్కి | 15 ಸೆಕೆಂಡು ಹಿಂದೆ |
| Play daily playlist | daily ప్లేలిస్ట్ ప్లే చెయ్యి | daily ಪ್ಲೇಲಿಸ್ಟ್ ಪ್ಲೇ ಮಾಡಿ |

Voice recognition can pause the current track to avoid microphone feedback. If Safari blocks automatic playback after recognition, tap Play. Use unique aliases to avoid ambiguous matches. Voice recognition may send speech to the browser/OS provider, depending on device capabilities and settings; imported audio is not transmitted by Gouri. The app listens only when the microphone button is used. No custom always-on wake word. The Media Session API is used where supported; lock-screen playback/controls and sleep timer precision when backgrounded must be tested on iPhone. Siri/Shortcuts integration is not yet implemented.

## Tests and status

`node --test Tests/commands.test.mjs` checks command parsing and matching. `node --check pwa/app.js` validates JavaScript syntax. `python3 -m py_compile serve.py` validates Python syntax. The host sandbox prevents binding a local network socket, so a running server and real iPhone voice/installation tests must be done from a normal Mac Terminal and iPhone. No audio is generated, fetched, bundled or uploaded by the app.
