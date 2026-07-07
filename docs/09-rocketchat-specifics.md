# 9. How Rocket.Chat Bends Meteor

> Part of [The Meteor Bundle Report](INDEX.md). Previous: [Client Runtime](08-client-runtime.md) · Next: [De-Meteorization](10-de-meteorization.md)

The previous chapters describe what Meteor provides. This one collects, in one place, the ways this bundle shows Rocket.Chat *departing* from the framework's happy path — useful both as a map of the integration surface and as a checklist for anyone contemplating de-Meteorization.

## 9.1 Reactivity: change streams instead of oplog + cursors

The single biggest departure ([details in chapter 6](06-mongodb.md) §6.8):

- `rocketchat:mongo-config` sets `Package['disable-oplog'] = {}` at package load — Meteor's oplog machinery never starts.
- App code replaces `MongoInternals.Connection.prototype._observeChanges` with a one-shot, non-reactive implementation (`app/app.js:114727`), keeping hand-rolled equivalents only for the two behaviors `accounts-base` needs (login-token invalidation, login service configuration).
- Real-time change detection runs in Rocket.Chat's own change-streams watcher (`@rocket.chat/models`), feeding an internal event bus that also spans microservices.

## 9.2 Data push: the Streamer — raw DDP frames without publications' data model

Rocket.Chat pushes most realtime data (messages, typing, presence, notifications) through its **Streamer** (`server/modules/streamer/streamer.module.ts`, visible in `app/app.js` around offset of `class Stream extends Streamer`). The mechanism is a deliberate half-use of DDP:

- Each stream (`stream-room-messages`, `stream-notify-user`, …) is registered as a normal `Meteor.publish` handler, so clients subscribe with the standard `sub` message and get access control in the handler.
- But the data does **not** flow through cursors or the mergebox. When an event fires, the streamer serializes a DDP frame itself and writes it **directly to the session's socket**:

```js
changedPayload(collection, id, fields) {
  return DDPCommon.stringifyDDP({ msg: 'changed', collection, id, fields });
}
...
this.publication._session.socket.send(payload);   // app/app.js (streamer.module)
```

The client sees a `changed` on a pseudo-collection (e.g. `stream-room-messages`) that exists in no minimongo store; Rocket.Chat's client streamer intercepts these and dispatches to listeners. Benefits: no per-connection mergebox copies, one `stringifyDDP` per event fanned out to N sockets, no Mongo round-trips. Costs: it reaches into `Subscription._session.socket` — private API, and the code comments in the bundle show them tracking Meteor-internal behavior changes ("after meteor 3.4.1 … session becomes null … we should not use it").

The net effect on the DDP layer: with cursors mostly unused, the default `SERVER_MERGE` publication strategy ([chapter 5](05-websockets-ddp.md) §5.6) is affordable because almost nothing flows through it — the mergebox holds little more than the user's own document and settings.

## 9.3 HTTP: a REST API grafted onto webapp

Rocket.Chat's `/api/v1/*` REST API is an Express router mounted on `WebApp.rawConnectHandlers` — *before* Meteor's compression/static/boilerplate stack — plus Matrix federation `/.well-known` routes, Prometheus metrics, and a reactive `/theme.css`. The HTML path is customized via `meteorhacks:inject-initial` inside `Tracker.autorun` (admin settings reactively rewrite the served page). See [chapter 4](04-http-server.md) §§4.2, 4.7.

## 9.4 Mongo access: raw driver models

The `@rocket.chat/models` layer takes the raw `Db` from `MongoInternals.defaultRemoteCollectionDriver().mongo` and runs native driver calls (`find/updateOne/aggregate/watch`, `GridFSBucket`). Meteor's `Mongo.Collection` remains in use mainly where the framework requires it (`Meteor.users`). Consequences visible in the bundle: no allow/deny surface (mutation endpoints exist but everything 403s), no write-fence coverage for model writes — Rocket.Chat's method semantics do not rely on `updated`-message quiescence.

## 9.5 Accounts: kept, extended

`accounts-base`/`accounts-password` and the OAuth package family are used essentially as designed — resume tokens in localStorage, login as DDP methods, universal user publication — extended by Rocket.Chat with SAML (`/_saml`, RoutePolicy-declared), CAS (`/_cas`), custom OAuth, and a cookie mirror of the login token (`ostrio:cookies`) so plain HTTP requests (avatars, file downloads) can be authenticated.

## 9.6 Server-to-server DDP and microservices

The server build ships a *fully functional DDP client* (`ddp-client.js` + `socket-stream-client.js` server arch, faye-websocket transport against `/websocket`). Rocket.Chat's enterprise microservices mode uses DDP among services and keeps the `meteor` process as the DDP-facing gateway; the `dispatch:run-as-user` package (in the load order) provides impersonated method execution used by the apps framework.

## 9.7 The client: React app in a Meteor trench coat

- Blaze and jQuery are absent; the UI is React, loaded almost entirely through `dynamic-import` (5,811 lazy modules vs. a 2.8 MB eager bundle).
- Tracker and minimongo remain as the reactive substrate under `accounts`, settings, and the collections RC still syncs via DDP.
- The livechat widget is a separate webpack SPA served as static assets; `voice-call-popup.html` is a standalone page; both are carved out of the app-shell catch-all.
- Rocket.Chat adds its own service worker (`enc.js`, E2E file decryption) rather than using Meteor's legacy offline-cache worker, and ships a lamejs Web Worker for voice messages ([chapter 8](08-client-runtime.md) §8.6).

## 9.8 Summary table

| Meteor mechanism | Rocket.Chat's stance |
|---|---|
| boot.js / package loading | used as-is |
| webapp HTTP + boilerplate | used, heavily extended (REST API, inject-initial, custom routes) |
| DDP transport + sessions + methods | used as-is (plus raw `/websocket` for native clients) |
| DDP publications w/ cursors + mergebox | mostly bypassed — Streamer writes raw frames |
| Oplog tailing / observe drivers | disabled and monkey-patched out; change streams instead |
| Mongo.Collection API | bypassed for models (raw driver); kept for `users` |
| allow/deny | unused (locked down) |
| accounts + OAuth | used, extended (SAML/CAS/cookie mirror) |
| autoupdate / hot code push | used as-is |
| dynamic-import | used aggressively (core of the client architecture) |
| Blaze/jQuery/Session | absent (React), `session` package loaded but vestigial |
