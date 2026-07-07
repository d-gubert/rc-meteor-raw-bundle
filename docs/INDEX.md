# The Meteor Bundle Report

**How Meteor 3.4.1 scaffolds, boots, and serves Rocket.Chat — a full dissection of a production server bundle.**

This repository contains the output of

```
METEOR_DEBUG_BUILD=1 METEOR_DISABLE_OPTIMISTIC_CACHING=1 meteor build --verbose --server-only --directory /tmp/dist
```

run against the Rocket.Chat monorepo (Rocket.Chat **8.7.0-develop**, Meteor **3.4.1**, Node **22.22.1**). Because it is a debug build, the entire server program is unminified with original file banners — every claim in this report is backed by a `file:line` reference into the bundle itself.

## Chapters

| # | Chapter | What it answers |
|---|---|---|
| 1 | [Anatomy of the Bundle](01-bundle-anatomy.md) | The directory structure: star.json, the two programs, the three node_modules trees, the 84-unit server load plan, where assets live |
| 2 | [Server Boot](02-server-boot.md) | `node main.js` → running app: boot.js, **why `node:vm` is used**, injected `Npm`/`Assets`, top-level-await sequencing, `Meteor.startup`, the `main()`/`'DAEMON'` contract, AsyncLocalStorage replacing Fibers |
| 3 | [The Module System](03-module-system.md) | How your authored files are wired in: the `meteorInstall` virtual filesystem, Reify (`module.link`/`module.export`/`wrapAsync`), npm fallbacks, how `import x from 'y'` written in the monorepo resolves at runtime |
| 4 | [The HTTP Server](04-http-server.md) | webapp on Express 5: the middleware pipeline, static serving of the client manifest, the generated HTML boilerplate, `__meteor_runtime_config__`, autoupdate/hot-code-push server side, routepolicy, inject-initial |
| 5 | [WebSockets & DDP](05-websockets-ddp.md) | SockJS on the shared HTTP server, the raw `/websocket` endpoint, the DDP protocol, sessions and the ordered message queue, methods and write fences, publications, the mergebox and publication strategies, rate limiting |
| 6 | [The MongoDB Layer](06-mongodb.md) | MONGO_URL/driver wiring, the async collection API, oplog tailing, observe drivers and multiplexers, the write fence, allow/deny — and how Rocket.Chat disables oplog and monkey-patches `_observeChanges` in favor of change streams |
| 7 | [The Client Bundle](07-client-bundle.md) | Exactly what browsers download: the 6,171-entry manifest, one eager JS + one CSS, the 5,811-module `dynamic/` tree, workers, service workers, fonts, the standalone livechat widget |
| 8 | [The Client Runtime](08-client-runtime.md) | Client boot, DDP connection (SockJS vs native WS), subscription → minimongo → Tracker data flow, optimistic UI, dynamic `import()` with IndexedDB caching, hot code push + sessionStorage migration, full browser-feature inventory (localStorage, IndexedDB, workers, WebCrypto…) |
| 9 | [How Rocket.Chat Bends Meteor](09-rocketchat-specifics.md) | The departures in one place: Streamer's raw DDP frames, disabled oplog, raw-driver models, REST API on rawConnectHandlers, and a summary table of used/bypassed mechanisms |
| 10 | [De-Meteorizing Rocket.Chat](10-de-meteorization.md) | The migration question: measured coupling surface (167 methods, 1 publish, 0 `Meteor.users`), the four hard couplings (DDP gateway, accounts, ambient context, client build), a subsystem-by-subsystem distance table, a client build-parity checklist, a staged strangler plan, and a discovery backlog |

## Suggested reading paths

- **"How does the backend actually start?"** → 1 → 2 → 3, then 4 (HTTP) and 5 (websockets).
- **"How does data get from Mongo to a browser?"** → 6 → 5 → 8 §8.3 — then 9 §§9.1–9.2 for what Rocket.Chat replaces.
- **"What does the browser receive and do?"** → 7 → 8.
- **"We're thinking about migrating off Meteor"** → 9 then 10, then the chapters they link into.

## The ten-paragraph executive summary

**The bundle** is a "star": a launcher (`main.js`), a server program (`programs/server`) and a client program (`programs/web.browser`). The server program is executable — an ordered list of 84 single-file "load units" (one per Meteor package, plus `app/app.js` containing all 1,652 Rocket.Chat server modules). The client program is inert data: a manifest of 6,171 URLs that the server serves.

**Boot** (`boot.js`) compiles each load unit with `vm.runInThisContext`, wrapped in `(function(Npm, Assets){…})` — `vm` is used to share one global scope across all units while injecting per-unit `Npm.require` (real node_modules access) and `Assets` (private files), with correct stack-trace attribution. Packages register into a queue that tolerates top-level await; after all load, `Meteor.startup` hooks run; then the single exported `main()` (from webapp) binds the HTTP port and returns `'DAEMON'`.

**Modules**: authored files live in an in-memory CommonJS tree (`meteorInstall`); ESM syntax was compiled to Reify runtime calls (`module.link`/`module.export`) giving live bindings and TLA on plain CommonJS; misses fall back to real disk `node_modules`, and a loader patch (`runtime.js`) lets even disk npm packages contain ESM syntax. Only `/server/main.ts` is eager; everything else loads on import.

**HTTP** is Node core `http` + Express 5 inside the `webapp` package: raw handlers → compression → cookies → static files (content-hashed, 1-year cache, SRI available) → package/app handlers → a catch-all that *generates* the HTML shell per request, embedding `__meteor_runtime_config__` — the server→client config channel. There is no index.html anywhere.

**WebSockets**: SockJS 0.3.24 mounted at `/sockjs` on the same HTTP server (raw endpoint at `/websocket`), carrying DDP — JSON messages implementing RPC (`method`/`result`/`updated`) and data sync (`sub`/`added`/`changed`/`removed`/`ready`). Sessions process messages strictly in order (with an `unblock` escape hatch); method context flows through AsyncLocalStorage-backed environment variables (the Fibers replacement); per-session "mergebox" state dedupes overlapping publications before the wire.

**Mongo**: the official 6.16 driver behind `Mongo.Collection`, plus a live-query stack — observe multiplexers fed by either a 10-second polling driver or an oplog-tailing driver that evaluates the replica-set oplog with minimongo's Matcher. A per-method "write fence" delays the `updated` message until all observers have seen the method's writes.

**But Rocket.Chat opts out** of most of the data plane: it force-disables oplog, monkey-patches `_observeChanges` into a one-shot, uses its own MongoDB change-streams watcher, accesses collections through the raw driver, and pushes realtime events by writing hand-built DDP `changed` frames directly to session sockets ("Streamer") — keeping Meteor's transport, sessions, methods, and accounts, while replacing its reactivity.

**The client** downloads one generated HTML page, one 2.8 MB JS bundle (~755 KB gzipped) and one CSS file; 5,811 further modules (the bulk of the React UI plus 232 npm packages) load lazily via `dynamic-import` — batched POSTs to `/__meteor__/dynamic-import/fetch`, cached permanently in IndexedDB by content hash.

**Client runtime**: the same package-queue boot, then `DDP.connect('/')` over SockJS (or native WebSocket when `DISABLE_SOCKJS`), minimongo as the client-side cache, Tracker as the reactivity spine under React hooks, optimistic method stubs reconciled on server quiescence, and login resume from localStorage.

**Hot code push**: the server hashes client assets into version ids published over DDP (`meteor_autoupdate_clientVersions`); deploys announce themselves via SIGHUP; clients swap CSS in place or reload with state migrated through `sessionStorage["Meteor_Reload"]`.

---

*Report generated from static analysis of this bundle (July 2026). Server-side line references point into `programs/server/`; client claims were verified against the minified `programs/web.browser` bundle and the unminified server builds of isomorphic packages.*
