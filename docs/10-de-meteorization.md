# 10. De-Meteorizing Rocket.Chat: Couplings, Distances, and a Concrete Path

> Part of [The Meteor Bundle Report](INDEX.md). Previous: [Rocket.Chat Specifics](09-rocketchat-specifics.md) · Back to [Index](INDEX.md)

Chapters 1–9 described what Meteor does for Rocket.Chat. This chapter asks the engineering question that analysis was building toward: **what would it take to run Rocket.Chat as a plain Node application, with a conventional client build?** Everything below is grounded in this bundle — where a claim needed measuring, we measured it; where the bundle cannot answer (minified client entry, external client apps), the item is flagged **⚠️ Needs discovery** and collected in §10.7 as a backlog for future sessions.

**Definition of done, for this chapter's purposes.** A "plain" Rocket.Chat is: (a) a server started by `node dist/main.mjs` — ESM compiled by a standard bundler, no `boot.js`, no `vm`, no package queue — hosting Express, a websocket gateway, and the existing service layer; (b) a browser client built by a mainstream bundler (Vite/esbuild/Rspack-class) producing hashed chunks served statically; (c) **wire compatibility preserved** — existing mobile/desktop/bot clients keep working against the DDP-shaped endpoints throughout the migration.[^wirecompat]

## 10.1 The coupling surface, measured

Static counts over the unminified server image (`app/app.js`, 1,652 modules, inline sourcemap excluded) — these numbers are the ground truth for everything that follows:

| API | call sites | interpretation |
|---|---:|---|
| `Meteor.methods(` | **167** | the RPC surface external clients depend on (each site registers 1–n methods) |
| `Meteor.publish(` | **1** | a single site — the Streamer's `registerPublication` wrapper ([ch. 9](09-rocketchat-specifics.md) §9.2) |
| `Meteor.Error` | **1,134** | the error wire format, pervasive in business logic |
| `check(` / `Match.` | **747** | argument validation (the `check` package) |
| `Meteor.userId()` / `Meteor.userAsync()` | **177** | ambient per-invocation identity via AsyncLocalStorage |
| `Accounts.*` | **122** | login handlers (9× `registerLoginHandler`), 6× `validateLoginAttempt`, 5× `onLogin`, token APIs |
| `ServiceConfiguration` | **102** | OAuth provider config collection |
| `MongoInternals` | **70** | raw-driver access (already de-Meteorized in spirit) |
| `DDPRateLimiter` | **67** | brute-force protection rules, admin-configurable |
| `Meteor.startup(` | **64** | boot ordering hooks |
| `Random.id/secret/hexString` | **62** | id/secret generation |
| `WebApp.*` | **41** | HTTP mounts (REST API, avatars, uploads, i18n, …) |
| `Meteor.absoluteUrl` | **36** | URL construction from `ROOT_URL` |
| `Assets.get*` | **4** | i18n catalogs (×2 sites), `livechat/index.html`, `avatars/rocketcat.png` |
| `Meteor.users` | **0** | (!) app code never touches the users *collection* through Meteor |
| `new Mongo.Collection` | **0** | server-side models are entirely raw-driver |
| `this.unblock()` | **0** | nothing relies on DDP's queue-release semantics |
| `Npm.require` | **0** | no dynamic package loading from app code |
| `Meteor.defer/setTimeout/setInterval` | **0** | no reliance on Meteor's bound timers |

Client side, the readable `dynamic/` tree (5,811 lazy modules — the bulk of the UI) imports `meteor/*` only **45 times**: `meteor/meteor` ×18, `meteor/accounts-base` ×8, `meteor/oauth` ×8, `meteor/modules` ×7, one each for the four OAuth providers. The lazy 95% of the client is nearly Meteor-free already; the coupling is concentrated in the **eager client entry** (472 KB minified — connection setup, minimongo stores, Tracker↔React bridge, login resume), which the bundle cannot enumerate precisely (**⚠️ D2**).

The shape of these numbers is the whole story: Rocket.Chat's *data plane* (models, change streams, REST, event bus) is already plain Node; the residual Meteor coupling is concentrated in **four systems** — the DDP endpoint, accounts, the ambient invocation context, and the client/build toolchain — plus a long tail of utility packages that are trivially replaceable libraries.

## 10.2 The toughest couplings, ranked

### #1 — The DDP wire protocol *is* Rocket.Chat's public realtime API

This is the deepest coupling and the one you cannot refactor away internally: web, mobile, desktop, bots, and the `@rocket.chat/ddp-client` SDK all speak `connect`/`sub`/`method`/`changed` against `/websocket` and `/sockjs` ([ch. 5](05-websockets-ddp.md)). Removing Meteor means **re-implementing a DDP-compatible gateway**, not removing DDP.

The good news, and it is substantial: this bundle shows Rocket.Chat uses a *narrow slice* of the protocol, so the gateway is much smaller than `ddp-server.js`:

- **No session resumption** to implement — the Meteor server never resumes anyway; clients already handle "new session = resync" ([ch. 5](05-websockets-ddp.md) §5.2).
- **No mergebox needed.** Realtime data flows as Streamer-crafted raw `changed` frames on pseudo-collections (`stream-*`), written directly to sockets (`app/app.js`: `this.publication._session.socket.send(payload)`). The only cursor-fed collections left are accounts-owned (user doc, `meteor_accounts_loginServiceConfiguration`) plus `meteor_autoupdate_clientVersions` — three collections you can publish by hand.
- **No `unblock`/ordering subtleties** — zero `this.unblock()` call sites; strict in-order processing per connection is sufficient (and simpler to reproduce).
- **Write-fence semantics are already vacuous.** RC writes through the raw driver, so Meteor's fence sees no writes; `updated` effectively fires right after the method completes. A gateway can send `result` + `updated` back-to-back with no behavior change.[^fence]
- The message vocabulary to implement is ~14 message types plus EJSON encoding[^ejson] and the `randomSeed` convention (needed only if client stubs generate ids — **⚠️ D1** whether any RC method still relies on stub/server id agreement).

What makes it *hard* anyway: 167 `Meteor.methods` sites must be re-registered against the new gateway with identical names, argument (EJSON) semantics, and error shape (1,134 `Meteor.Error` sites — clients pattern-match on `error`/`reason`); the Streamer must be re-pointed at gateway sockets (it already builds its own frames, so this is a small seam); DDP rate limiting (67 sites, admin-exposed settings) needs an equivalent hook in the gateway; and the sub-protocol details external clients rely on (heartbeat cadence, `ready`/`nosub` timing, SockJS fallback need in 2026[^sockjs]) need a conformance test suite before anything ships. **⚠️ D1: build the definitive method/stream inventory and per-client usage matrix.**

### #2 — Accounts: token semantics, login pipelines, OAuth

`accounts-base`/`accounts-password`/`oauth*` are used *as designed* ([ch. 9](09-rocketchat-specifics.md) §9.5), which paradoxically makes them the hardest subsystem to replace faithfully:

- **Resume tokens** are the session currency across every client: random token client-side (localStorage `Meteor.loginToken`), stored server-side as `{hashedToken: sha256-base64, when}` in `users.services.resume.loginTokens` (`accounts-base.js:1285-1289`, `:1014-1017`). A replacement auth layer **must keep this exact at-rest format and hashing** or every user on every device is logged out at cutover — and RC's own cookie mirror and REST `X-Auth-Token` scheme use the same tokens.[^tokens]
- **Login is a DDP method** (`login`, `logout`, `getNewToken`…) with a *pipeline*: 9 `registerLoginHandler` sites (password, OAuth, SAML, CAS, LDAP, CROWD, iframe, app-token — exact inventory **⚠️ D6**), 6 `validateLoginAttempt` gates, 5 `onLogin` reactions. The pipeline structure (handlers tried in order, first non-undefined wins; validators can veto) is Meteor's, and RC's providers are written against it — the pragmatic move is to lift the pipeline contract into the new auth service rather than redesign it.
- **OAuth flow machinery**: `/_oauth/*` endpoints, `ServiceConfiguration` collection (102 references), popup-close pages shipped as assets, `credentialSecret` handshake via sessionStorage. Self-contained, but with many moving parts spread across five packages.
- **The two reactive behaviors** RC preserved when it gutted `_observeChanges` ([ch. 6](06-mongodb.md) §6.8) — disconnect sessions whose token was deleted, push `loginServiceConfiguration` changes — must move into the gateway/auth service (they're already hand-rolled in `app/app.js:114763`, so this is a relocation, not an invention).

### #3 — Ambient invocation context (`Meteor.userId()` et al.)

177 call sites read the current user from dynamic scope, deep inside business logic, sustained across `await` by the `EnvironmentVariable`-over-`AsyncLocalStorage` machinery ([ch. 2](02-server-boot.md) §2.6). Threading `userId` explicitly through 177 call paths is the kind of refactor that stalls migrations. The right move is to **keep the pattern, own the implementation**: a ~50-line `InvocationContext` module (own `AsyncLocalStorage`), a `Meteor.userId()` shim reading it, and both the DDP gateway and the REST API (which already impersonates method context today) entering it at the boundary. `dispatch:run-as-user` (1 use, plus the apps-engine's impersonation — **⚠️ D4**) layers on the same primitive.

### #4 — The client's eager runtime and its invisible state contracts

The lazy UI barely touches Meteor (§10.1), but the eager entry owns: `Meteor.connection` and subscription bookkeeping, the minimongo stores backing settings/user/rooms caches and their Tracker→React bridge (`useTracker`-style hooks), login resume from localStorage, and hot-code-push reload. Two contracts here outlive Meteor:

- **Storage keys**: `Meteor.loginToken`, `Meteor.loginTokenExpires`, `Meteor.userId` in localStorage — keep them verbatim for session continuity.
- **The reactive cache layer**: how much of the UI reads through minimongo vs. RC's own `CachedCollection`/context providers is not answerable from the minified bundle — **⚠️ D3**. The replacement (the `@rocket.chat/ddp-client` SDK + explicit stores) can only be sized after that inventory.

### #5 — The build pipelines themselves

Isobuild currently provides, server-side: TS/ESM compilation (via Reify, [ch. 3](03-module-system.md)), the load-order topology, `Assets`, and the `rocketchat.info` stamping; client-side: everything in §10.4. Two bundle findings make the server half *easy*: RC's boot is already **explicitly orchestrated** in `/server/main.ts` (`await Promise.all([configureServer, registerServices, startup]); await startRocketChat(); …` — [ch. 2](02-server-boot.md)), so the 64 `Meteor.startup` sites reduce to "run after wiring, before listen"; and module resolution needs no magic — zero `Npm.require`, all npm deps are ordinary (`npm/node_modules`), and `meteor/*` import specifiers can be satisfied by **bundler aliases to shim packages**, which is the single trick that makes the whole migration incremental (source files keep `import { Meteor } from 'meteor/meteor'` until the shim is deleted).[^shims]

### The long tail (real work, low risk)

`check`/`Match` (747 sites — vendor the package; it is dependency-light and isomorphic), `EJSON` (needed for wire compat anyway), `Random` (`crypto`-based utility), `sha`, `ostrio:cookies` (replace with `cookie-parser`, already present), `meteorhacks:inject-initial` (becomes a normal HTML-templating middleware once RC owns the boilerplate), `Email` (already stubbed to a sink outside dev by `rocketchat:mongo-config` — real mail goes elsewhere; **⚠️ D8**), the `http` package (3 legacy `HTTP.call` sites → `fetch`), `session`/`reactive-dict`/`reload` (vestigial or client-only).

## 10.3 How far from a plain Node server?

Closer than the framework's reputation suggests. Scored subsystem by subsystem against this bundle:

| Subsystem | Today | Plain-Node target | Effort | Risk |
|---|---|---|---|---|
| Data/models | raw driver + change streams (`@rocket.chat/models`) | unchanged | — | none |
| REST API | Express router on `rawConnectHandlers` | mount on own Express app | S | low |
| Microservices/event bus | own broker (moleculer/NATS lineage) | unchanged | — | none |
| HTTP host + static + HTML | webapp (Express 5 inside Meteor) | own Express app + own `index.html` templating (absorb inject-initial + runtime config) | M | low |
| Realtime gateway | ddp-server + sockjs | own ws server speaking the DDP subset of §10.2 #1 | **L** | **high** (wire compat) |
| Methods (167 sites) | `Meteor.methods` | same functions behind a `registerMethod` shim on the gateway | M (mechanical) | med (error/EJSON parity) |
| Streamer | writes frames to Meteor sessions | writes frames to gateway sockets | S | low (already frame-level) |
| Accounts | accounts-* packages | auth service preserving token format + handler pipeline | **L** | **high** (sessions, OAuth/SAML/CAS matrix) |
| Ambient context | Meteor EnvironmentVariable/ALS | own ALS module + `Meteor.userId()` shim | S | low |
| Rate limiting | DDPRateLimiter | equivalent limiter in gateway, same settings | S | low |
| Boot/module loading | boot.js + vm + Reify | esbuild → ESM, `meteor/*` aliases | M | low |
| `Assets` (4 sites) | manifest-mapped private files | `fs.readFile` against an assets dir | S | none |
| Hot code push | autoupdate + reload | version endpoint + staggered `location.reload()`[^hcp] | S | low |
| Client build | isobuild + dynamic-import | §10.4 | **L** | med |

The honest summary: **two XL-ish items (gateway, accounts), one large-but-mechanical porting effort (client build + method registration), and a page of small utilities.** Nothing in the bundle indicates a hidden framework dependency beyond these — the measured zeros in §10.1 (`Meteor.users`, `new Mongo.Collection`, `this.unblock`, `Npm.require`, Meteor timers) are exactly the couplings that make other Meteor apps hard to extract, and RC has already eliminated them.

## 10.4 Client build parity checklist

What a Vite/esbuild-class pipeline must reproduce, item by item against [ch. 7](07-client-bundle.md)/[8](08-client-runtime.md):

1. **HTML shell generation.** Today: per-request boilerplate with inline `__meteor_runtime_config__` + inject-initial data islands (reactive theme/head content, [ch. 4](04-http-server.md) §4.7). Target: an `index.html` template rendered by RC's own middleware injecting (a) a config object — only the keys the client actually reads: `ROOT_URL`, path prefix, DDP URL, `PUBLIC_SETTINGS`, version hashes ([ch. 7](07-client-bundle.md) §7.5) — and (b) the same EJSON `<script type="application/ejson">` islands. The double-encode-into-script trick ([ch. 4](04-http-server.md) §4.4) is worth keeping verbatim.
2. **Code splitting at parity.** Today: 2.8 MB eager (~755 KB gzip) + 5,811 lazy modules fetched by batched POST and cached in IndexedDB by content hash. A standard bundler's `import()` chunking with immutable hashed URLs + HTTP caching replaces both the custom protocol and the IndexedDB layer; module-preload manifests replace the shipped dependency graph. Risks to measure, not assume: chunk-count explosion vs. today's per-file granularity, and cold-load waterfall depth (**⚠️ D11**). Delete: `/__meteor__/dynamic-import/fetch`, `?meteor_js_resource` fallbacks, the `sourcesByVersion` store.
3. **`meteor/*` shims.** Finite list, from §10.1: `meteor/meteor` (startup→DOM-ready, `absoluteUrl`, settings, connection facade), `meteor/accounts-base` (token storage, same localStorage keys), `meteor/oauth` + 4 provider packages (popup flow — the `end_of_popup_response.js` asset pages must keep being served), `meteor/tracker` + `reactive-var`/`reactive-dict` (vendor; Tracker is standalone-able), `meteor/ejson`, `meteor/modules`. Eager-entry additions pending **D2**.
4. **The client cache.** Minimongo replacement is the one *architectural* client decision (see #4 in §10.2, **⚠️ D3**); everything else on this list is mechanical.
5. **Asset copy-through with URL stability.** `fonts/`, `sounds/`, `images/`, PWA manifest, `voice-call-popup.html`, the `mp3-encoder` worker (`new Worker(absoluteUrl("workers/mp3-encoder/index.js"))` — path is load-bearing), `enc.js` (**must stay at `/enc.js`, scope `/`** — service worker scope rules[^swscope]), the emojione sprites (referenced by *relative URL from CSS* — keep `packages/emojione/…` paths or rewrite the CSS), and the livechat widget (already an independent webpack SPA — copy through untouched).
6. **Hot code push replacement.** Version endpoint polled or pushed over the gateway; on change, staggered reload (keep the 2–10 min jitter idea). The `sessionStorage["Meteor_Reload"]` migration dance can be dropped *if* D3 confirms login/OAuth state are the only migrated payloads that matter (login survives via localStorage already).
7. **Endpoint compatibility during transition.** `/sockjs/*` and `/websocket` must keep working (gateway), `/_oauth/*`, `/_saml/*`, `/_cas/*` keep their prefixes; everything else (`meteor_js_resource` etc.) is internal and dies with isobuild.
8. **Odds and ends**: SRI (bundler plugin, and actually turn it on — Meteor computed but never emitted it, [ch. 4](04-http-server.md) fn. 2), modern-only targets (already the case — no legacy arch), CSS merged bundle → bundler CSS pipeline (the `__meteor-css__` class marker existed only for HCP css-swap; drop).

## 10.5 A staged path (strangler-style[^strangler])

Ordered to keep every stage independently shippable and wire-compatible:

1. **Stage 0 — Inventory.** Close the discovery items in §10.7, especially D1 (method/stream matrix) and D2/D3 (eager client + cache layer). Build the DDP conformance test suite against the *current* server; it is the safety net for everything after.
2. **Stage 1 — Own the client build.** Replace isobuild's client with a bundler + shims (§10.4), served through webapp-as-static or own middleware, talking to the **unchanged** Meteor server. Kills: dynamic-import protocol, autoupdate/reload, boilerplate generator, client minimongo (per D3 outcome). Biggest de-risk for the least coupling.
3. **Stage 2 — Own the HTTP host.** Invert the mounting: RC's Express app is the process's server; Meteor's webapp reduces to nothing (REST, uploads, avatars already live on RC routers). Absorb HTML templating + inject-initial.
4. **Stage 3 — Gateway + context.** Implement the DDP-subset gateway (ws + own ALS context + limiter), register the 167 method sites through a shim, re-point the Streamer's socket writes, hand-publish the three remaining collections. Run it side-by-side (`/websocket2` or a canary port) against the conformance suite, then swap.
5. **Stage 4 — Auth extraction.** Port the login pipeline and token store behind the same method names and token format. This can precede or follow Stage 3, but doing it after means the gateway work exercises accounts via the shim first.
6. **Stage 5 — Boot swap and deletion.** esbuild the server to ESM, alias `meteor/*` to the shims, start with `node`. Delete boot.js/vm loading, ddp-server, mongo package, webapp, accounts packages; keep `check`/`EJSON`/`tracker` as vendored libraries. The dependency on the `meteor` CLI and release train ends here.

## 10.6 What you get to delete (the payoff inventory)

From this bundle, the machinery that simply vanishes: the 84-unit vm boot loader and dev-bundle (`boot.js`, `runtime.js`, Reify runtime patching); the entire oplog/observe/multiplexer/write-fence stack (5,700 lines already dormant); the mergebox; server-side minimongo (kept only as the oplog matcher it no longer serves); SockJS (pending D1 on fallback need); the dual `node_modules` trees and `npm-rebuild` dance; the double mongodb driver copies (6.10 + 6.16 → one); `web.browser` manifest/hashing/HCP plumbing; and the Meteor release coupling itself (Node version pinned by `meteor-tool` rather than by RC).

## 10.7 Discovery backlog for future sessions

| # | Question | Why it gates the plan | Where to look |
|---|---|---|---|
| **D1** | Definitive inventory of DDP method names + streams, and which external clients (mobile, desktop, SDK, bots, livechat) call which; do any rely on `randomSeed`/stub id agreement or SockJS fallbacks? | sizes the gateway; defines the conformance suite | monorepo source, `Rocket.Chat.ReactNative`, desktop app, `@rocket.chat/ddp-client` |
| **D2** | Eager client entry's full `meteor/*` import inventory | completes the shim list (§10.4 #3) | monorepo `apps/meteor/client` (bundle is minified) |
| **D3** | The client cache architecture: what lives in minimongo vs `CachedCollection`/contexts; how deep the Tracker dependency runs | the one architectural client decision | monorepo client source |
| **D4** | apps-engine + `dispatch:run-as-user` impersonation semantics | context module must support impersonation | apps-engine repo |
| **D5** | Livechat widget transport (REST vs DDP) and its server endpoints | whether the widget constrains the gateway | `app/livechat` source |
| **D6** | The 9 login handlers: exact provider list, REST-vs-DDP login flows, token TTL/expiry (`loginExpiration`) behavior | auth service spec | app.js + monorepo |
| **D7** | What desktop/mobile wrappers read from `meteor_autoupdate_clientVersions` / `rocketchat.info` `minimumClientVersions` | HCP replacement must not break native update prompts | native app repos |
| **D8** | Where real outbound mail goes (the bundle stubs `Email.sendAsync` outside dev) | confirm nothing depends on the `email` package | `rocketchat_mongo-config.js:144-161` + mailer code |
| **D9** | Mapping of admin rate-limit settings → DDPRateLimiter rules | gateway limiter parity | app.js settings modules |
| **D10** | Any registered custom EJSON types on the wire? | gateway serializer completeness | grep `EJSON.addType` in monorepo |
| **D11** | Cold-load performance comparison: batched-POST + IndexedDB vs bundler chunking, on real RC route graphs | validates §10.4 #2 assumptions | prototype |
| **D12** | Upstream Rocket.Chat de-Meteorization work already in flight — issues, RFCs, partial migrations to align with rather than duplicate | avoid divergence | Rocket.Chat GitHub org |

---

[^wirecompat]: The alternative — versioning the protocol and forcing client upgrades — is tempting but historically underestimated: Rocket.Chat servers are self-hosted and long-lived, and the client population (old mobile apps, integrations, bots built on community DDP libraries in several languages) is not centrally upgradeable. Wire compatibility makes the migration invisible; that constraint is what makes the gateway the #1 coupling rather than a weekend project.

[^fence]: To be precise about what is lost: Meteor's fence guarantees that when a method's `updated` arrives, all subscription effects of that method's *Meteor-mediated* writes have reached the client ([ch. 6](06-mongodb.md) §6.5). Because RC's writes bypass `MongoConnection` and its realtime events flow through change streams (which are inherently async relative to the method), today's clients *already* cannot assume updated-implies-stream-delivered. Sending `updated` immediately codifies existing behavior rather than changing it.

[^ejson]: EJSON compatibility is non-negotiable at the gateway boundary: dates cross the wire as `{"$date": ms}`, binaries as `{"$binary": base64}`, and the `fields`/`cleared` unset convention ([ch. 5](05-websockets-ddp.md) §5.2) must round-trip. The `ejson` package is small, standalone, and MIT — vendoring it is cheaper and safer than re-implementing.

[^sockjs]: SockJS's fallback ladder mattered when corporate proxies broke websockets routinely. In 2026 the population needing xhr-polling is small but — for a product sold into banks and governments — possibly not zero. The gateway decision (native `ws` only vs. keeping a SockJS-compatible endpoint) should be driven by D1 plus connection-transport telemetry from real deployments, not by assumption. Note the raw `/websocket` endpoint already exists and native clients already prefer it, so the question only concerns browsers on hostile networks.

[^tokens]: Why hashed at rest: a database leak must not yield usable session tokens, so the server stores `sha256(token)` and hashes the presented token on each resume (`accounts-base.js:1285-1289`). Any replacement must hash *identically* (SHA-256, base64 digest, no salt — the token itself is high-entropy) for existing `loginTokens` arrays to keep validating. Expiry is enforced by `loginExpiration` pruning; replicate the same window or sessions will silently lengthen/shorten at cutover.

[^shims]: This is the same strategy Meteor itself uses in reverse ([ch. 3](03-module-system.md)): the specifier `meteor/meteor` is just a name resolved by the module system. A bundler `resolve.alias` mapping `meteor/meteor → @rocket.chat/meteor-compat` lets thousands of import statements stay untouched while their implementation becomes a ~200-line facade over the new gateway/auth/context modules. Each facade export that reaches zero call sites (measurable by lint rule) gets deleted; the migration's progress metric falls out for free.

[^hcp]: What autoupdate actually provides ([ch. 4](04-http-server.md) §4.5) is modest: a version document pushed over an existing subscription plus a staggered reload, with SIGHUP as the deploy hook. The 2–10 minute production jitter is the operationally important part — a fleet of thousands of open tabs reloading simultaneously is a self-inflicted thundering herd against your own login and subscription endpoints.

[^swscope]: A service worker can only intercept fetches within its scope, and scope is capped at the worker script's URL path by default — which is why `enc.js` is served from the origin root rather than under `/assets/`. Moving it breaks E2E file decryption silently (downloads return ciphertext). If the new pipeline fingerprints filenames, `enc.js` must be exempted, kept stable, and served with `Service-Worker-Allowed` semantics in mind.

[^strangler]: Fowler's strangler-fig pattern: stand the replacement up around the legacy system, migrate traffic seam by seam, and delete the core last. The seams here are unusually clean because RC already did the hardest strangling internally (data plane, ch. 9) — what remains is peeling the framework off the *edges* (HTTP host, realtime gateway, auth, build) where each layer has a testable wire contract.
