# 5. WebSockets & DDP: the Realtime Layer

> Part of [The Meteor Bundle Report](INDEX.md). Previous: [HTTP Server](04-http-server.md) · Next: [MongoDB Layer](06-mongodb.md)

DDP (Distributed Data Protocol) is Meteor's JSON-over-websocket protocol carrying two things: **remote procedure calls** (methods) and **data subscriptions** (a server-pushed replica of query results). The server side lives in `packages/ddp-server.js`; the wire framing and shared pieces in `ddp-common.js`; the client implementation — also fully functional on the server, where Rocket.Chat uses it for service-to-service DDP — in `ddp-client.js` and `socket-stream-client.js`.

## 5.1 Transport: SockJS on top of webapp's HTTP server

Meteor does not open its own port. `StreamServer` (`ddp-server.js:91-187`) wraps **SockJS 0.3.24** (with faye-websocket 0.11.4 underneath) and installs it onto `WebApp.httpServer`:

```js
self.prefix = pathPrefix + '/sockjs';
RoutePolicy.declare(self.prefix + '/', 'network');
self.server = sockjs.createServer({
  prefix: self.prefix,
  log() {},
  heartbeat_delay: 45000,
  disconnect_delay: 60 * 1000,
  disable_cors: !!process.env.DISABLE_SOCKJS_CORS,
  jsessionid: !!process.env.USE_JSESSIONID,
  faye_server_options: { extensions: websocketExtensions() } // permessage-deflate
});
self.server.installHandlers(WebApp.httpServer);
```

SockJS gives every client a common abstraction over websocket and a ladder of fallbacks (xhr-streaming, xhr-polling, etc.) all under `/sockjs/<server>/<session>/<transport>` URLs.[^sockjs] Env knobs: `DISABLE_WEBSOCKETS` (force fallback transports), `USE_JSESSIONID` (sticky-session cookie for L7 balancers), `SERVER_WEBSOCKET_COMPRESSION` (JSON config or disable for the permessage-deflate extension, default threshold 1 KB at fastest zlib settings, `ddp-server.js:76-89`).

Two subtleties:

- **The raw `/websocket` endpoint.** Non-browser clients (and Rocket.Chat's own mobile/desktop apps) can skip SockJS framing entirely: `_redirectWebsocketEndpoint` (`ddp-server.js:205-239`) intercepts both `request` and `upgrade` events and rewrites `/websocket` → `/sockjs/websocket`, sockjs's "raw websocket" mode.
- **Listener surgery.** sockjs's `installHandlers` clears existing `request` listeners, so StreamServer detaches webapp's timeout-adjustment listener and re-adds it after (`ddp-server.js:138-142`); the whole DDP stack rides on the same socket/port as HTTP by carefully interleaving with webapp.

At the end of package load, `Meteor.server = new Server()` is created and its API bound onto the `Meteor` namespace: `Meteor.methods`, `Meteor.publish`, `Meteor.call/apply/callAsync/applyAsync`, `Meteor.onConnection`, `Meteor.onMessage` (`ddp-server.js:2143-2166`).

## 5.2 The protocol

Wire messages are JSON with EJSON-extended values.[^ejson] `parseDDP`/`stringifyDDP` (`ddp-common.js:164-233`) also implement the field-clearing convention (`fields: {x: undefined}` ⇄ `cleared: ["x"]`).

Handshake: client sends `{msg:'connect', version:'1', support:['1','pre2','pre1']}`; the server (`_handleConnect`, `ddp-server.js:1485-1520`) negotiates against `SUPPORTED_DDP_VERSIONS = ['1','pre2','pre1']`, replies `{msg:'failed', version:…}` + close on mismatch, else creates a `Session` (`id = Random.id()`) and sends `{msg:'connected', session:<id>}`.

Notably, **session resumption is not implemented server-side**: every `connect` produces a brand-new session; the "resume" logic is entirely client-side, which compares the new session id to the previous one and, if different, resets its stores and re-subscribes (`ddp-client.js:1690-1699`).

The full message vocabulary in this build:

| Direction | Messages |
|---|---|
| client → server | `connect`, `ping`/`pong`, `sub`, `unsub`, `method` |
| server → client | `connected`, `failed`, `error`, `ping`/`pong`, `nosub`, `added`, `changed`, `removed`, `ready`, `result`, `updated` |

Liveness is DDP-level ping/pong (`DDPCommon.Heartbeat`, `ddp-common.js:53-118`): server pings every 15s and closes after a 15s pong wait (`ddp-server.js:1364-1365`); any received packet counts as life. This runs *in addition to* the sockjs transport heartbeat (45s) and replaces socket-level timeouts once established (`stream_server.js:159-167`).

## 5.3 Session lifecycle and the message queue

Each `Session` (`ddp-server.js:374-453`) owns an input queue (`inQueue`) processed by a single worker: messages are handled **strictly in order**, one at a time (`processMessage`/`processNext`, `ddp-server.js:625-690`). The escape hatch is `this.unblock()` inside a method or subscription: it releases the queue to process the next message concurrently — Meteor's classic per-connection concurrency dial, preserved in the Promise world by scheduling `processNext` on `setImmediate` and `.finally()`-ing the handler's promise.

The session exposes a public `connectionHandle` — `{id, close, onClose, clientAddress, httpHeaders}` — which is what `Meteor.onConnection` yields and what methods see as `this.connection`. `clientAddress` respects `HTTP_FORWARDED_COUNT` by walking `x-forwarded-for` from the right (`ddp-server.js:994-1019`); Rocket.Chat's `rocketchat:mongo-config` package defaults this env to `1`.

## 5.4 Methods

The `method` handler (`ddp-server.js:752-851`) is where Meteor's famous method semantics are implemented:

1. A **write fence** is created for the call, and `onAllCommitted` is wired to send `{msg:'updated', methods:[id]}` (see [MongoDB](06-mongodb.md) §6.5 — `updated` means "all data effects of your method have reached your subscriptions").
2. A `DDPCommon.MethodInvocation` is built carrying `userId`, `setUserId`, `unblock`, `connection`, and `randomSeed`.[^seed]
3. The handler runs inside **two nested dynamic scopes**: `DDPServer._CurrentWriteFence.withValue(fence, …)` and `DDP._CurrentMethodInvocation.withValue(invocation, …)`. These are `Meteor.EnvironmentVariable`s backed by `AsyncLocalStorage` (see [Server Boot](02-server-boot.md) §2.6) — this is precisely how `Meteor.userId()` or a Mongo write "knows" which method call it belongs to across arbitrary `await` chains, without Fibers.
4. The result (or a `Meteor.Error`-sanitized exception) goes back as `{msg:'result', id, result|error}`; the fence is armed; when all writes commit, `updated` follows.

`Meteor.callAsync`/`applyAsync` on the server reuse the same machinery, inheriting `userId` and the RNG seed from the enclosing invocation context (`ddp-server.js:1663-1709`).

## 5.5 Publications and subscriptions

`Meteor.publish(name, handler)` stores handlers in `publish_handlers`; `Meteor.publish(null, handler)` registers a **universal publication** started automatically on every session (accounts-base uses this to always publish the logged-in user's own `users` document). The `sub` message (`ddp-server.js:692-747`) instantiates a `Subscription` (`ddp-server.js:1029-…`), runs the handler inside `DDP._CurrentPublicationInvocation.withValue(...)`, and supports the "return a cursor (or array of cursors)" convenience: `_publishHandlerResult` calls each cursor's `_publishCursor(sub)` — which wires an `observeChanges` to `sub.added/changed/removed` — then marks the sub `ready` (`ddp-server.js:1125-1189`).

The subscription API is exactly four data callbacks plus lifecycle: `added(collection, id, fields)`, `changed`, `removed`, `ready()`, `onStop()`, `error()`, `stop()`. Everything a Meteor app "publishes" reduces to streams of these calls per session.

## 5.6 The mergebox

Sessions do not forward `added/changed/removed` verbatim. Each session maintains a **`SessionCollectionView`** per collection (`ddp-server.js:2234-2336`) — the "mergebox" — which merges the contributions of *all* subscriptions on that connection before anything hits the wire:

- Per document, a `SessionDocumentView` (`ddp-server.js:2362-2436`) keeps, **per field, an ordered precedence list** of `{subscriptionHandle, value}`. The client only ever sees the winning value; a `changed` is emitted only when the *visible* value changes.
- A document published by two overlapping subscriptions is sent `added` once; when one sub stops, the client gets `changed` (fields the other sub doesn't publish are cleared) rather than `removed`; `removed` fires only when the last subscription lets go.
- On login/logout (`setUserId`), all subscriptions are re-run against the new `userId` with sending suspended, and the old vs. new collection views are **diffed** (`_diffCollectionViews`, `ddp-server.js:858-875`) so the client receives a minimal delta instead of a flap of removed/added.

This per-connection server-side cache is DDP's biggest memory cost at scale, so Meteor 2.4+ made it pluggable via **publication strategies** (`ddp-server.js:320-355`): `SERVER_MERGE` (the full mergebox, default), `NO_MERGE` (no doc copies, remembers only ids), `NO_MERGE_NO_HISTORY` (send-and-forget), `NO_MERGE_MULTI` (membership tracking only). Interesting negative finding for this build: **no code calls `setPublicationStrategy`** — this Rocket.Chat version runs entirely on default `SERVER_MERGE`. (Rocket.Chat containment strategy is different: it simply publishes very little via DDP cursors, preferring its own `stream` messages — see [Rocket.Chat specifics](09-rocketchat-specifics.md).)

## 5.7 Rate limiting

`ddp-rate-limiter` is integrated directly into the `sub` and `method` handlers (`ddp-server.js:720-741, 809-826`): each attempt builds `{type, name, userId, connectionId, clientAddress}`, increments matching rules in a sliding-window `RateLimiter` (`rate-limit.js`), and over-limit calls are refused with `Meteor.Error('too-many-requests')` carrying `timeToReset`. Rocket.Chat configures rules over this API (its `API_Enable_Rate_Limiter*` settings) and accounts-base installs default rules for login/logout/password methods.

## 5.8 How accounts hook in

`accounts-base` binds login state to DDP sessions using only public APIs: an `onConnection` hook tracks per-connection account data; login is an ordinary method whose success handler calls `this.setUserId(uid)`; `setUserId` triggers the mergebox re-run described above; and a universal publication pushes the current user document. Rocket.Chat's login tokens (hashed, in `users.services.resume.loginTokens`) ride this machinery unchanged.

---

[^sockjs]: SockJS predates universal websocket support and corporate-proxy friendliness; its value today is mostly (a) the fallback ladder for hostile networks, (b) a uniform `connection`/`data`/`close` API. The DDP *client* decides which URL to hit: browsers construct `https://host/sockjs/…` via the sockjs-client library; native/raw clients hit `wss://host/websocket`. Rocket.Chat's web client uses SockJS; its React Native and desktop apps and the `@rocket.chat/ddp-client` SDK use the raw endpoint.

[^ejson]: EJSON is Meteor's JSON extension carrying dates (`{$date}`), binary (`{$binary}`), regexps, `Decimal128` (via `mongo-decimal`), and custom app-registered types through `{$type,$value}` envelopes — implemented in `packages/ejson.js` and used symmetrically on both ends of DDP and in minimongo.

[^seed]: `randomSeed` solves optimistic UI id agreement: the client generates a seed per method call; both the client stub and the server derive document `_id`s from the *same* seeded RNG stream (`DDPCommon.RandomStream`, keyed `/collection/<name>`), so an insert simulated client-side and executed server-side produce identical ids and the latency-compensated document doesn't flicker on reconciliation.
