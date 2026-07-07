# 8. The Client Runtime: Connections, Data Flow, and Browser Features

> Part of [The Meteor Bundle Report](INDEX.md). Previous: [Client Bundle](07-client-bundle.md) · Next: [Rocket.Chat Specifics](09-rocketchat-specifics.md)

This chapter follows the client from first script execution to live data on screen. Line references point at the *server* copies of the isomorphic packages (`programs/server/packages/…`), which contain the same code unminified.

## 8.1 Client boot

Execution order inside the eager bundle mirrors the server ([chapter 2](02-server-boot.md)): the `core-runtime` prologue installs `window.Package` and the package queue; each package image runs in dependency order (with the same top-level-await handling); `meteorInstall` builds the browser-side virtual module tree; the Rocket.Chat client entry runs last. Client-side `Meteor.startup(fn)` semantics differ from the server's hook array: callbacks wait for DOM readiness (`document.readyState === 'complete'` or `DOMContentLoaded`).

Then, at package-load time, `ddp-client`'s client-convenience module creates the app's singleton connection:

```js
Meteor.connection = DDP.connect(__meteor_runtime_config__.DDP_DEFAULT_CONNECTION_URL || '/');
```

and `Mongo.Collection` instances created by app code register themselves as *stores* on it. `accounts-base` may open a second DDP connection if `ACCOUNTS_CONNECTION_URL` is configured; otherwise it shares this one.

## 8.2 Opening the websocket

`socket-stream-client`'s browser transport picks between two paths (`_launchConnection`, minified in the bundle; URL helpers readable at `socket-stream-client.js:386-436`):

- **SockJS (default)**: `new SockJS(toSockjsUrl(url))` — the bundle carries an inlined SockJS 1.6.1 client — connecting to `https://host/sockjs/…`, which negotiates websocket first and degrades through xhr-streaming/polling. The protocol whitelist drops websocket only for ancient iOS.
- **Native WebSocket**: when `__meteor_runtime_config__.DISABLE_SOCKJS` is set, `new WebSocket(toWebsocketUrl(url))` against the raw `/websocket` endpoint the server exposes ([chapter 5](05-websockets-ddp.md) §5.1).

`translateUrl` also expands `*` in hostnames to random digits — an old trick to shard long-poll connections across per-host browser connection limits. Liveness: a 10 s connect timeout, SockJS-level heartbeats (45 s cadence from the server) plus DDP-level ping/pong, and reconnection with exponential backoff + jitter via the `retry` package. On reconnect the client sends `connect` (possibly with its old session id), and since the server never resumes sessions ([chapter 5](05-websockets-ddp.md) §5.2), the client detects the new session id and replays: re-registers subscriptions, re-sends in-flight methods, and resets stores.

## 8.3 Data flow: subscription → minimongo → Tracker → React

The full backend→frontend pipeline, combining chapters [5](05-websockets-ddp.md)/[6](06-mongodb.md) with the client side (`ddp-client.js`, readable server copy):

1. **Subscribe.** `Meteor.subscribe(name, args)` sends `sub`; the server runs the publish handler, whose cursor(s) `observeChanges` feed the session mergebox, which emits `added` messages followed by `ready`.
2. **Store update.** Each `Mongo.Collection` on the client registered a *store* via `Connection.registerStoreClient(name, …)` (`ddp-client.js:458-496`). Incoming `added/changed/removed` are buffered (`_pushUpdate`, `ddp-client.js:382`) and applied in batches bracketed by `beginUpdate/endUpdate` (`_performWrites`, `ddp-client.js:1214-1268`). Messages for collections with no store yet are queued until one registers.
3. **Minimongo.** The store's backing is a `LocalCollection` (package `minimongo`) — a full in-memory Mongo emulation: selectors, modifiers, sorts, projections, implemented by the same `Matcher`/`Sorter` classes the server's oplog driver uses. This is the client cache; `Coll.find()` on the client queries it synchronously.
4. **Tracker.** Minimongo cursors declare `Tracker.Dependency`s; `endUpdate` triggers observer callbacks which invalidate dependent computations; `Tracker.flush()` re-runs them (`tracker.js`, readable). Rocket.Chat bridges Tracker to React with `useReactiveValue`/`useTracker`-style hooks living in dynamic chunks — Blaze is gone, but Tracker remains the change-propagation spine.
5. **Methods with stubs.** `Meteor.call`/`callAsync` with a registered stub runs it locally first against minimongo (`ddp-client.js:1040-1079`): stores `saveOriginals()` before, and the stub's writes are recorded per-document. The UI updates instantly. When the server's `result` *and* `updated` arrive (the write-fence-gated quiescence signal), buffered authoritative writes are flushed and the stub's changes are reconciled away — invisible if server and stub agreed (the `randomSeed` mechanism guarantees matching inserted ids). `wait: true` methods (login/logout) serialize the pipeline.

## 8.4 Dynamic `import()` on the client

Rocket.Chat's UI is ~95% lazy-loaded, so this path is hot. The `dynamic-import` package (readable at `dynamic-import.js`; client logic `:440-613`, server `:80-131`):

1. `import('...')` compiles to `module.dynamicImport(id)` → `module.prefetch(id)`, which walks the *pre-shipped dependency graph* of dynamic modules to compute everything needed.
2. Each dynamic module has a content-hash **version** (shipped in the eager bundle's `dynamicVersions` map). The client checks **IndexedDB** first — object store `sourcesByVersion` keyed by hash (`dynamic-import.js:301-302`) — so previously fetched modules load offline-fast with no network round trip and no cache-invalidation problem (new content = new hash = miss).
3. Misses are batched into a nested id-tree and `POST`ed to **`/__meteor__/dynamic-import/fetch`** (mounted on webapp's `meteorInternalHandlers`); the response carries source strings in the same tree shape.
4. Sources are installed into the module tree (`eval` with `//# sourceURL`) and written back to IndexedDB.

The per-file `?hash=` GET URLs in the manifest exist as an alternative/CDN-able transport (and each has an SRI hash); this build uses the batched POST protocol.

## 8.5 Hot code push

The client half of [autoupdate](04-http-server.md#45-autoupdate-announcing-new-client-versions-over-ddp): the client subscribes to `meteor_autoupdate_clientVersions` into a `ClientVersions` store. When the server announces new versions for the client's arch:

- Changed `versionRefreshable` only (CSS): swap `<link class="__meteor-css__">` stylesheets in place, no reload.
- Changed `versionNonRefreshable` (JS): `Package.reload.Reload._reload({immediateMigration:true})` — a full page reload.

Before reloading, the `reload` package runs registered migration providers (`Reload._onMigrate`) — DDP connection state, `reactive-dict` contents, in-flight OAuth state — and stashes the aggregate under `sessionStorage["Meteor_Reload"]`; after reload each package reclaims its slice via `Reload._migrationData(name)`. This is why a Meteor hot code push feels like a state-preserving refresh rather than a cold start. DDP version-negotiation failures use the same machinery with a retry counter carried across reloads.

## 8.6 Browser feature inventory

Confirmed by string-literal grep of the shipped bundle plus the readable package sources:

| Feature | Use |
|---|---|
| **WebSocket / SockJS** | DDP transport (§8.2) |
| **localStorage** | Login resume: `Meteor.loginToken`, `Meteor.loginTokenExpires`, `Meteor.userId` written by accounts-base (`Meteor._localStorage` falls back to an in-memory shim); also service-worker reload throttling (`sw_last_reload`) and assorted RC UI state |
| **sessionStorage** | `Meteor_Reload` migration data (§8.5); OAuth flow (`Meteor.oauth.test`, credential secrets); Fuselage UI state |
| **IndexedDB** | dynamic-import module cache (§8.4); localForage-style storage used by RC for other cached data |
| **Cookies** | `ostrio:cookies` — RC mirrors the login token into a cookie so plain HTTP asset requests (avatars, uploads) can be authorized server-side |
| **Web Worker** | `workers/mp3-encoder/index.js` (lamejs): voice-message PCM→MP3 encoding off the main thread, driven by `AudioEncoder.ts` via `postMessage({command:'encode', …})` |
| **Service Worker** | `/enc.js`, registered at scope `/`: intercepts `/file-decrypt/*` fetches, imports an AES-CTR JWK from the query string, decrypts E2E file downloads via WebCrypto so `<img>`/`<a>` tags work transparently on encrypted uploads |
| **WebCrypto** | the E2E service worker above, plus RC's E2E room-key machinery in dynamic chunks (elliptic/crypto polyfills in `dynamic/node_modules`) |
| **Notification API** | desktop message notifications (`requestPermission` in RC UI code) |
| **Audio/MediaDevices** | voice message recording (`ScriptProcessorNode` feeding the worker), VoIP, notification sounds |
| **AppCache** | *not used* — only a defensive exclusion of `/app.manifest` survives |

A useful summary of the division of labor: **Meteor** uses localStorage (login), sessionStorage (reload migration), IndexedDB (dynamic imports), and the websocket; **Rocket.Chat** adds the workers, the crypto service worker, notifications, and media APIs on top.
