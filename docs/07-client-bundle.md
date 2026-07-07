# 7. The Client Bundle: What Is Served to the Browser

> Part of [The Meteor Bundle Report](INDEX.md). Previous: [MongoDB Layer](06-mongodb.md) · Next: [Client Runtime](08-client-runtime.md)

The `programs/web.browser` program is pure data — the server ([chapter 4](04-http-server.md)) reads its `program.json` at boot and serves it. This chapter inventories what a browser actually receives. (Note: unlike the server program, the client JS was minified even in this `METEOR_DEBUG_BUILD=1` build — `standard-minifier-js@3.2.0` per the stats sidecar; findings below were cross-checked against the readable server builds of the isomorphic packages.)

## 7.1 The manifest by the numbers

`program.json` (`web-program-pre1`) lists **6,171 entries**, each with a `url` (cache-busting query), SHA-1 `hash`, SHA-512 `sri`, `size`, and `cacheable` flag:

| type | count | total size | what |
|---|---:|---:|---|
| `js` | 1 | 2.87 MB | the eager bundle, `b14d803f….js?meteor_js_resource=true` |
| `css` | 1 | 714 KB | merged app CSS, `17abc8cd….css?meteor_css_resource=true` |
| `json` | 1 | 377 KB | `*.stats.json` — per-package size breakdown |
| `dynamic js` | 5,811 | 12.6 MB | lazy modules under `/dynamic/<source-path>?hash=<sha1>` |
| `asset` | 357 | 88 MB | fonts, sounds, images, workers, the livechat widget… |

On first load, a browser downloads exactly: the generated HTML shell (with inline `__meteor_runtime_config__` and inject-initial data islands), the one JS file (~755 KB gzipped), and the one CSS file. Everything else arrives on demand.

## 7.2 Inside the eager bundle

The 2.8 MB entry file has the same layered structure as the server program, compressed into one file:

1. **`core-runtime` prologue** — the minified `PackageRegistry` (`window.Package`) and the `queue`/`runImage` machinery, byte-for-byte the logic of the readable `programs/server/packages/core-runtime.js`.
2. **84 package images** — each `Package["core-runtime"].queue("<name>", function () { … })`, the client builds of the same packages the server loads, plus client-only ones (`jquery`-free in this build; `blaze` is absent — Rocket.Chat is fully React).
3. **61 `meteorInstall(...)` calls** building the virtual module tree (identical machinery to [chapter 3](03-module-system.md), with `browser: true` resolution).
4. **The app image** — Rocket.Chat's eager client entry (`app/app.js` inside the bundle, 472 KB minified).

The stats sidecar attributes the bytes: ~58% `modules` (eager app + eagerly-bundled npm deps), 16.5% the RC client entry, 13.4% `dynamic-import` (which carries an inlined **SockJS 1.6.1 client** and the IndexedDB cache layer), then `socket-stream-client` (63 KB), `minimongo` (48 KB), `ddp-client` (32 KB), `accounts-base`, `tracker`, etc. That the framework core — DDP + minimongo + tracker + accounts — costs under 200 KB minified is a good mental model: Meteor's client runtime is small; the app dominates.

## 7.3 The `dynamic/` tree

Rocket.Chat's real client UI lives here: 5,811 modules mirroring the monorepo layout — `node_modules/` 3,230 (232 distinct npm packages: codemirror, chart.js, d3, katex, @react-pdf, a browserify crypto stack for E2E…), `client/` 2,433, `app/` 115, `lib/` 31 — with original extensions preserved (`.tsx`, `.ts`, `.mjs`, even `.css` shipped as JS-wrapped modules). Each file on disk is a bare module factory, e.g. `dynamic/app/utils/rocketchat.info.js`:

```js
function module(e,o){ o.Info = {version:"8.7.0-develop", build:{…}, commit:{…}}; … }
```

— the compiled body only; the server wraps it back into an evaluatable function when serving it through the dynamic-import protocol ([chapter 8](08-client-runtime.md) §8.4). This also pins the app version: **Rocket.Chat 8.7.0-develop**.

## 7.4 The static assets (`app/`, `packages/`)

The 88 MB of `asset` entries, mostly from Rocket.Chat's `/public` directory:

- **`app/fonts/`** — `InterVariable.woff2` (UI), `rocketchat.woff2` (icon font), the full KaTeX family, and Noto Sans for a dozen scripts (Arabic, Hebrew, CJK, Thai, Tamil…).
- **`app/sounds/`** — 13 MP3s (notification chimes, VoIP ringtones).
- **`app/images/`** — logos, favicons, PWA `manifest.json`, onboarding art.
- **`app/workers/`** — a **Web Worker**: `mp3-encoder/index.js` (365 KB, lamejs) used to encode voice messages off the main thread; plus `workers/index.js`, a legacy Meteor *service worker* (offline asset cache) that Rocket.Chat does not register.
- **`app/enc.js`** — the service worker Rocket.Chat *does* register: an AES-CTR WebCrypto fetch interceptor that transparently decrypts E2E-encrypted file downloads under `/file-decrypt/…`.
- **`app/voice-call-popup.html`** — standalone VoIP popup page (314 KB with inlined fonts), explicitly excluded from app-HTML injection.
- **`app/livechat/`** — 205 files: the **livechat widget**, a completely separate webpack-built SPA (own runtime, chunks, fonts) embedded by third-party sites via iframe; it does not use the Meteor client at all.
- **`packages/emojione/`** — emoji sprite sheets referenced from the eager CSS; **`packages/oauth/`** — the tiny `end_of_popup_response.js`/`end_of_redirect_response.js` pages that close the OAuth popup and hand the credential secret back to the opener.

## 7.5 `__meteor_runtime_config__` as the client sees it

The inline config script is the client's entire bootstrap configuration. Keys the client bundle actually reads (43 references): `ROOT_URL`, `ROOT_URL_PATH_PREFIX`, `DDP_DEFAULT_CONNECTION_URL` (defaults to `/`), `DISABLE_SOCKJS`, `ACCOUNTS_CONNECTION_URL`, `meteorRelease`, `meteorEnv`, `autoupdate.versions`, `PUBLIC_SETTINGS` (→ `Meteor.settings.public`), `isModern`, `appId`, `gitCommitHash`.

## 7.6 What is *not* served

Absences that define the architecture: no `index.html` on disk (HTML is generated per request); no appcache manifest (only a defensive `/app.manifest` exclusion remains); no `web.browser.legacy` program (modern browsers only); no source maps for the eager JS (debug build kept the stats file but the client minifier ran); and no Blaze/jQuery — the templating layer old Meteor was famous for is entirely gone from this app.
