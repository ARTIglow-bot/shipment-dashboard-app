# Shipment Dashboard (web app)

A static, installable page. It contains no data. All figures come from one
password-encrypted file, `data.enc`, placed next to `index.html`.

- `index.html` - the app (no external requests)
- `sw.js` - offline support
- `manifest.webmanifest`, `icon-*.png` - install-to-home-screen metadata
- `data.enc` - published separately; JSON `{v, kdf, iter, salt, iv, ct}`,
  PBKDF2-SHA256 (600000 iterations) -> AES-256-GCM, decrypted in the browser.

Host the folder on any static host under any path; all links are relative.
