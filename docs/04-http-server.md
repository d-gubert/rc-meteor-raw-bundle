# 4. The HTTP Server: `webapp`, Boilerplate, and Static Serving

> Part of [The Meteor Bundle Report](INDEX.md). Previous: [Module System](03-module-system.md) · Next: [WebSockets & DDP](05-websockets-ddp.md)

Meteor's HTTP layer lives in the `webapp` package (`programs/server/packages/webapp.js`). It is the package that exports the `main()` function boot runs last, it owns the singleton Node HTTP server that everything else (including the websocket layer) attaches to, and it is the machine that turns `programs/web.browser/program.json` into the HTML page and static resources browsers receive.

## 4.1 Express 5, not Connect

Historically Meteor's webapp was built on `connect`; in Meteor 3.4 it is **Express 5.1.0** (`webapp.js:26`, version stubs at `webapp.js:1491`). The actual server is still Node core — `createServer(app)` from `node:http` (`webapp.js:1178`) — with Express used purely as the middleware/dispatch layer:

```js
const createExpressApp = () => {
  const app = express();
  app.set('x-powered-by', false);   // no X-Powered-By header
  app.set('etag', false);           // Meteor manages its own ETags
  app.set('query parser', qs.parse);
  return app;
};                                   // webapp.js:103-111
```

Runtime npm dependencies (all from `npm/node_modules/meteor/webapp/node_modules`): `express@5.1.0`, `compression@1.7.4`, `cookie-parser@1.4.6`, `qs@6.13.0`, `parseurl@1.3.3`, `useragent-ng@2.4.4` (browser identification), `send@1.1.0` (file streaming). The old names survive as aliases: `WebApp.connectHandlers` *is* an Express sub-app.

## 4.2 The middleware pipeline

Everything is assembled in `runWebAppServer()` (`webapp.js:765`), executed at package load. The resulting fixed order of the stack:

```
1. WebApp.rawConnectHandlers / rawHandlers      ← app/package code, PRE-everything
2. compression() (gzip/deflate; no brotli)      ← webapp.js:964
3. cookie-parser                                 ← webapp.js:968
4. anti-proxy guard   (reject absolute-form URLs: 400 "Not a proxy")
5. ROOT_URL_PATH_PREFIX stripper
6. static-files middleware                       ← serves everything in the client manifests
7. WebAppInternals.meteorInternalHandlers        ← core packages (dynamic-import endpoint)
8. WebApp.connectHandlers / handlers             ← app/package code, the "normal" hook point
9. error handler (4-arg)
10. HTML boilerplate handler                     ← the catch-all that serves the app shell
11. 404 fallback
```

The two extension points differ meaningfully: `rawConnectHandlers` (`webapp.js:961-962, 1216-1217`) runs before compression, cookies, and static files — Rocket.Chat mounts its REST API, `/.well-known` Matrix federation routes, metrics, and its dynamic `/theme.css` handler there. `connectHandlers` (`webapp.js:1060-1061, 1214-1215`) runs after static files but before the HTML catch-all — Rocket.Chat mounts `/livechat`, `/avatar/*`, `/emoji-custom/*`, file uploads, `/_saml` (with `bodyParser`), OAuth2 endpoints, `/i18n/*`, etc. there.[^rcmounts] Because these are real Express apps, Rocket.Chat freely uses path mounts, regexes and standard middleware.

Server hygiene details worth knowing: sockets idle at a 5s timeout that is bumped to 120s for the duration of each request (`webapp.js:101-102, 335-352, 1183-1187`) — a scheme designed around long-polling; malformed requests get a proper `400` via the `clientError` handler (`webapp.js:1195-1207`).

## 4.3 `main()` — the last thing boot runs

`main(argv)` (`webapp.js:1248-1312`) is the exported function [boot's `runMain()`](02-server-boot.md) finds:

1. `await WebAppInternals.generateBoilerplate()` — regenerate the cached HTML templates *now*, because startup hooks (which have all run by this point) may have mutated `__meteor_runtime_config__`.
2. Bind the listener: `UNIX_SOCKET_PATH` (with `UNIX_SOCKET_PERMISSIONS`/`UNIX_SOCKET_GROUP` and stale-socket cleanup, plus per-cluster-worker suffixing) or `PORT` + `BIND_IP` (default `0.0.0.0`), including Windows named-pipe support (`webapp.js:1265-1309`).
3. Drain the `WebApp.onListening()` callbacks (autoupdate uses this to publish client versions).
4. `return 'DAEMON';` — the magic value telling boot to keep the process alive.

## 4.4 Serving the client program

### Reading the manifest

At package load, `WebAppInternals.reloadClientPrograms()` (`webapp.js:772-789`) reads each client arch's `program.json` (format `web-program-pre1`), building two structures per arch:

- **`staticFiles`** — a map from URL pathname (query stripped, so `/b14d….js?meteor_js_resource=true` is keyed `/b14d….js`) to `{absolutePath, cacheable, hash, sourceMapUrl, type}` (`webapp.js:817-854`).
- **`WebApp.clientPrograms[arch]`** — the manifest plus *lazy version thunks*: `version()`, `versionRefreshable()` (CSS only), `versionNonRefreshable()` (JS + assets), `versionReplaceable()` (HMR), `PUBLIC_SETTINGS`, and a synthetic `/__browser/manifest.json` endpoint (`webapp.js:862-899`).

### The static middleware

`staticFilesMiddleware` (`webapp.js:590-709`) is a purpose-built file server:

- GET/HEAD only (405 otherwise, with `Allow`), OPTIONS gets 200.
- `Cache-Control: max-age=31536000` for `cacheable` entries (everything content-hashed), 0 otherwise; `ETag: "<sha1>"`; `Vary: User-Agent` only for cacheable URLs that *don't* embed their hash (protects multi-arch caches; configurable via `Meteor.settings.packages.webapp.includeVaryUserAgent`).
- `X-SourceMap` headers pointing at served `.map` files.
- Disk files stream through `send` with `{dotfiles:'allow', lastModified:false}`; compression happens on the fly via the `compression` middleware (gzip/deflate negotiated by `Accept-Encoding`; there is **no brotli** and no precompressed-variant serving in this stack).

The odd query strings in the manifest are a version-skew defense: on a cache **miss**, the boilerplate handler (`webapp.js:1097-1121`) inspects them — `?meteor_js_resource=true` misses return an uncached 404 (so a stale client retries/reloads instead of caching an HTML error page as a script), `?meteor_css_resource=true` misses return a stub CSS rule, `?meteor_dont_serve_index` (Cordova hot code push downloads) gets an uncached 404 rather than the app shell.

### The boilerplate: the HTML browsers actually get

There is no `index.html` anywhere in the bundle — the app shell is generated. Per arch, `generateBoilerplateInstance` (`webapp.js:539-578`) feeds the manifest into the `boilerplate-generator` package, which uses an inlined lodash-template engine (`boilerplate-generator.js:316+`) to produce a streaming template. Per request, the catch-all handler classifies the browser (`useragent-ng` + the `modern-browsers` version table) to pick an arch, runs the hook pipeline — `WebApp.addRuntimeConfigHook`, `WebApp.addHtmlAttributeHook`, `registerBoilerplateDataCallback` (`webapp.js:472-515`) — and streams:

```html
<!DOCTYPE html>
<html {htmlAttributes}>
<head>
  <link rel="stylesheet" class="__meteor-css__" href="/17abc8….css?meteor_css_resource=true">
  {dynamicHead}
</head>
<body>
  {dynamicBody}
  <script>__meteor_runtime_config__ = JSON.parse(decodeURIComponent("%7B%22meteorRelease%22…"))</script>
  <script src="/b14d803f….js?meteor_js_resource=true"></script>
</body>
</html>
```

The `__meteor_runtime_config__` inline script is the server→client configuration channel. Its content (assembled during boot by many packages) includes `ROOT_URL`, `ROOT_URL_PATH_PREFIX`, `DDP_DEFAULT_CONNECTION_URL`, `PUBLIC_SETTINGS` (the `public` key of `METEOR_SETTINGS` — note `Meteor.settings.public` and this object are *the same object* by reference, `meteor.js:71-78`), `meteorEnv`, `meteorRelease`, `gitCommitHash`, `appId`, `isModern`, and `autoupdate.versions` per arch. It is double-encoded (`JSON.stringify(encodeURIComponent(JSON.stringify(cfg)))`, `webapp.js:551`) so no `</script>` or quote inside settings can break the page. If inline scripts are disallowed (CSP), the same content is served as an external `/meteor_runtime_config.js?hash=…` (`webapp.js:632-635`).[^sri]

### Client version hashes

`WebAppHashing.calculateClientHash` (`webapp-hashing.js:58-78`) computes sha1 over the runtime config (minus the self-referential autoupdate versions) plus every manifest entry's `path` and `hash`. Three flavors — refreshable (CSS only), non-refreshable (JS/assets), replaceable (HMR) — let the client distinguish "just swap the stylesheet" from "full reload required". Because `PUBLIC_SETTINGS` participates, changing a public setting changes the client version and triggers hot code push.

## 4.5 `autoupdate`: announcing new client versions over DDP

The `autoupdate` package (`packages/autoupdate.js`) is the server half of hot code push:

- On startup it computes the version hashes for every client arch into `__meteor_runtime_config__.autoupdate.versions` and an in-memory `ClientVersions` store (`autoupdate.js:77-119`) — inside `WebApp.onListening`.
- It defines the DDP publication **`meteor_autoupdate_clientVersions`** (`autoupdate.js:120-141`): the client subscribes with its `appId`, and receives `added`/`changed` documents keyed by arch containing the current version hashes. In production, change notifications are deliberately delayed by a random 2–10 minutes per client to stagger mass reloads.
- New versions are detected when `updateVersions(true)` re-reads `program.json` — triggered by the inter-process message `client-refresh` or by **`SIGHUP`** (`autoupdate.js:153-174`). Deploying new client files onto disk + SIGHUP = every connected browser learns about it over its existing websocket.

The client's reaction (reload vs. CSS patch, migration of state) is covered in [Client Runtime](08-client-runtime.md) §8.5.

## 4.6 `routepolicy`: carving the URL space

`RoutePolicy` (`packages/routepolicy.js`) is a tiny registry that partitions URL prefixes into `network` (never serve app HTML there) vs static. `declare` cross-checks that a network prefix doesn't shadow any static client resource (`routepolicy.js:61-92`). In this bundle four prefixes are declared, all `network`: `/sockjs/` (DDP, by ddp-server), `/_oauth/` (oauth package), and Rocket.Chat's `/_saml/` (`app/app.js:46240`) and `/_cas/` (`app/app.js:156318`). The boilerplate handler consults `RoutePolicy.classify` so requests under these prefixes 404 rather than receive the app shell.

## 4.7 `meteorhacks:inject-initial`: rewriting the HTML on the way out

Rocket.Chat serves per-request dynamic content inside the boilerplate using the community package `meteorhacks:inject-initial`. Its mechanism is delightfully blunt: a `connectHandlers` middleware **monkey-patches `res.write`** (`meteorhacks_inject-initial.js:202-228`); when the first chunk written starts with `<!DOCTYPE html>`, it converts it to a string and runs registered transformers over it before passing it on. The API (`Inject.obj/meta/rawHead/rawBody/rawModHtml`) inserts `<script type="application/ejson">` data islands and raw head/body fragments by string-replacing `<head>` / `<body>`.

Rocket.Chat uses this for its dynamic head injections (custom CSS link, referrer policy meta, feature flags), maintained *reactively*: `app/ui-master/server` re-registers the head content inside a `Tracker.autorun` over reactive settings (`app/app.js:80826-80841`) — change an admin setting and the next served page reflects it.

---

[^rcmounts]: A sample of Rocket.Chat mounts found in `app/app.js`: REST API on raw handlers (`app.js:13464`, `23317`, `63104`), Matrix `/.well-known` (`app.js:11033`), `/theme.css` with sha1 ETag from the `theme-custom-css` setting (`app.js:80737`), metrics (`app.js:109543`); on `connectHandlers`: `/livechat` (`app.js:42338`), `/_saml` (`app.js:46297`), file uploads (`app.js:51607`), `/avatar/` (`app.js:149866`), `/i18n/` (`app.js:150450`), plus `/robots.txt`, `/custom-sounds/`, `/emoji-custom/`, `/file-decrypt/`, `/data-export/`. The `ostrio:cookies` package adds its own cookie-parsing middleware to `connectHandlers` as well (`ostrio_cookies.js:516`).

[^sri]: Every manifest entry carries an `sri` field (base64 sha512), and the boilerplate templates know how to emit `integrity="sha512-…" crossorigin=…` attributes — but only when `WebAppInternals.enableSubresourceIntegrity()` has been called to set `sriMode` (`webapp.js:1372-1377`; `boilerplate-generator.js:186`). By default (and in this Rocket.Chat build) no `integrity` attributes are emitted; the SRI hashes ride along unused.
