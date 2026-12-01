# Instagram Share POC (temporary)

Throwaway POC: share an image (with the website link printed on it as text + QR) to Instagram from a web page.

- **Mobile:** `navigator.share({ files })` → OS share sheet → user picks Instagram (Stories / Feed / DM).
  Fallback when file sharing is unsupported: save image + copy link + open `instagram.com/create/story`.
- **Desktop:** modal with a QR code that opens this page on the phone (`?share=instagram`), plus a
  secondary "download + open instagram.com" (feed only).
- A clickable link can't be attached from the web; users add a link sticker manually ("Copy link" button).
- "Debug info" at the bottom shows detection results and a share log, for testing across phones.

```bash
npm install
npm run dev -- --host   # test on phones on the same Wi-Fi (share API needs HTTPS except on localhost)
```

Override the link printed on the image with `VITE_SHARE_URL=https://example.com npm run build`.

Deploys to GitHub Pages via `.github/workflows/deploy.yml` on push to `main`.
**Delete the repo when testing is done.**
