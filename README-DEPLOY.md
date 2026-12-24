# شریفه — Sharifa PWA

Dari daily food + reminder app. Installable, works offline after first open.
No account, no analytics, no tracking. All checks/reminders stay on her phone (localStorage).

## Files
- index.html, styles.css, app.js — the app (no build step, no CDN, no external fonts/images)
- manifest.webmanifest + icons/ — installable PWA (192/512/maskable/apple-touch)
- sw.js — service worker, cache-first, versioned cache `sharifa-v1`
- vercel.json — no-cache for sw.js/index, manifest content type

## Deploy (pick one)
1. Vercel: create project `sharifa-app`, import this folder/repo, framework = Other, no build command, output = root. Production URL becomes the link.
2. GitHub Pages: push this folder to a public repo `sharifa-app`, Settings → Pages → Deploy from branch `main` / root. Link: https://<owner>.github.io/sharifa-app/
3. Any static HTTPS host: upload the folder as-is.

After first open on her phone: tap «نصب کن» (Android) or Share → Add to Home Screen (iPhone),
then «یادآوری را روشن کن» and allow notifications, then «آزمایش یادآوری».

## Verified locally (headless Chromium, 390px)
- Today auto-selects Asia/Kabul weekday; next meal by Kabul time.
- خوردم / water / daily-watch taps save to localStorage; BP danger alert fires.
- Service worker active; all 9 files cached; server killed + offline reload renders app with saved checks intact; no horizontal overflow.
- Closed-phone reminder delivery depends on her phone notification permission + install; not guaranteed. In-app banner is proven.
