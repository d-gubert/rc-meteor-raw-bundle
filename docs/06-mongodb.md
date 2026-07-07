# 6. The MongoDB Layer

> Part of [The Meteor Bundle Report](INDEX.md). Previous: [WebSockets & DDP](05-websockets-ddp.md) · Next: [Client Bundle](07-client-bundle.md)

Meteor's Mongo integration (`packages/mongo.js`, 5,704 lines in this bundle) does three jobs: wrap the official driver behind `Mongo.Collection`, translate between EJSON and BSON, and — its raison d'être — turn Mongo queries into **live queries** that feed DDP publications. This chapter covers all of it, ending with the twist: Rocket.Chat switches most of this machinery *off*.

## 6.1 Driver and connection

`packages/npm-mongo.js` wraps the official npm driver: `Npm.require('mongodb')` resolves to the package-local copy at `npm/node_modules/meteor/npm-mongo/node_modules/mongodb` — **mongodb 6.16.0**. (A second copy, 6.10.0, sits in the app's own `npm/node_modules` for Rocket.Chat's direct dependency; the two coexist.)

`MongoConnection` (`mongo.js:2503-2554`, module `mongo_connection.js`) wraps one `MongoClient`:

- Options merge, in increasing precedence: `{ignoreUndefined: true}` ← `Mongo._connectionOptions` (set via `Mongo.setConnectionOptions()`) ← `Meteor.settings.packages.mongo.options`. Pooling is delegated entirely to the driver; the only Meteor-side knobs are `maxPoolSize`/`minPoolSize` passthroughs (used to force pool-size 1 for oplog connections).
- `driverInfo: {name: 'Meteor', version: Meteor.release}` is sent so Mongo server logs identify Meteor clients.
- A `serverDescriptionChanged` listener fires an `_onFailoverHook` when a replica-set node becomes primary — observe drivers use it to re-poll after failover.

The default connection is created **lazily** by `MongoInternals.defaultRemoteCollectionDriver()` (`mongo.js:3959-3974`): first use reads `MONGO_URL` (throws if unset) and `MONGO_OPLOG_URL`, builds a `RemoteCollectionDriver`, and schedules the actual `client.connect()` for `Meteor.startup`. `RemoteCollectionDriver.open(name)` yields a per-collection façade whose methods are `MongoConnection` methods bound to the collection name (`mongo.js:3915-3939`).

## 6.2 `Mongo.Collection` and the Meteor 3 async API

`new Mongo.Collection(name)` (`mongo.js:4142-4160`) resolves its connection (server default: `Meteor.server`), picks the driver (remote vs. minimongo `LocalCollectionDriver` for unnamed collections), computes `_makeNewID`, and registers mutation methods. The API surface is the post-Fibers async one:

- `findOneAsync` → `find(sel, {limit:1}).fetch()[0]`.
- `insertAsync` → driver `insertOne` with EJSON→BSON translation (`replaceTypes(doc, replaceMeteorAtomWithMongo)`) and write-fence bookkeeping (`mongo_connection.js:2613-2643`).
- `updateAsync` → dynamically `replaceOne` (replacement doc) / `updateOne` / `updateMany` (`multi:true`) (`mongo_connection.js:2834-2836`); results normalized for Mongo 5+'s removal of `n`.
- `removeAsync` → `deleteMany`; `upsertAsync` → update with `{upsert:true}` plus a client-controlled-`_id` retry loop (`simulateUpsertWithInsertedId`).
- The legacy sync names still exist on the prototype but the server-side sync paths throw pointing at the async variant.

**`_id` generation** (`mongo.js:4439-4452`): default `'STRING'` → `Random.id()` 17-char strings; `'MONGO'` → `Mongo.ObjectID` (which is *random-based*, not time-ordered — `mongo-id.js:52-64`). Named collections draw from `DDP.randomStream('/collection/'+name)` so client stubs and server generate identical ids for the same method call (the optimistic-UI id agreement described in [DDP](05-websockets-ddp.md) fn. 3).

## 6.3 Live queries: the observe stack

The reactive pipeline that makes `Meteor.publish(() => Coll.find(...))` live:

```
cursor.observeChanges(callbacks)
  → MongoConnection._observeChanges          (mongo_connection.js:3174)
    → ObserveMultiplexer  (one per distinct query; handles fan-out & caching)
      → OplogObserveDriver | PollingObserveDriver   (one per multiplexer)
```

- **De-duplication**: observers keyed by `EJSON.stringify({ordered, …cursorDescription})` share one multiplexer and one driver (`mongo_connection.js:3188-3208`) — a thousand subscribers to the same query cost one Mongo watcher.
- **`ObserveMultiplexer`** (`mongo.js:739-908`) serializes all changes through an `_AsynchronousQueue`, maintains a `_CachingChangeObserver` (a minimongo doc-set replica of the query result), and streams initial `added`s to late-joining handles from that cache.
- **`PollingObserveDriver`** (`mongo.js:1071-1206`): re-runs the query and diffs (`LocalCollection._diffQueryChanges`) — every 10 s (`METEOR_POLLING_INTERVAL_MS`) *and*, throttled to 50 ms, immediately after any potentially-relevant write signaled through the invalidation crossbar.
- **`OplogObserveDriver`** (`mongo.js:1330-2202`): the scalable path. Instead of polling, it evaluates the replica-set **oplog** against the query using *minimongo's* `Matcher`/`Sorter` — the same query engine the browser uses — applying inserts/deletes directly, applying update modifiers to cached docs via `LocalCollection._modify`, converting Mongo 5+ `$v:2` diff-format oplog entries back to `$set/$unset` form (`oplog_v2_converter.ts`), and fetching the authoritative doc only when the modifier is inscrutable. It runs a QUERYING/FETCHING/STEADY phase machine and falls back to a full re-query on drops, failovers, or when the oplog tail falls `METEOR_OPLOG_TOO_FAR_BEHIND` (2,000) entries behind.

## 6.4 Oplog tailing

`OplogHandle` (`mongo.js:164-654`) exists only when `MONGO_OPLOG_URL` is set (it must point at the `local` database of a replica set) *and* no `disable-oplog` package is loaded. It opens two dedicated single-connection clients — one holding a tailable/`awaitData`/`oplogReplay` cursor on `local.oplog.rs`, one for catch-up point reads — filters ops (`i`/`u`/`d`, drops, `applyOps` transactions, optional include/exclude collection lists), and fans matching entries out through a dedicated crossbar to observe drivers. `waitUntilCaughtUp()` (`mongo.js:366-419`) lets a caller block until the tail has processed everything the server had written at call time — the primitive the write fence builds on. There is **no change-streams support in Meteor's package** at this version; `oplog.rs` tailing is the only reactive source.

## 6.5 The write fence: why method `updated` means what it means

A DDP method's `updated` message must not fire until the method's writes are reflected in the client's subscriptions. The pieces:

1. Each method call creates a `DDPServer._WriteFence` and stores it in the `_CurrentWriteFence` environment variable ([DDP](05-websockets-ddp.md) §5.4).
2. Every `MongoConnection` write inside the method calls `fence.beginWrite()`, performs the driver write, fires `Meteor.refresh(...)` on the **invalidation crossbar** (`DDPServer._Crossbar`, `ddp-server.js:1957-2094` — a collection/id-keyed pub/sub), and only then marks its write committed.
3. Observe drivers listening on the crossbar react: the polling driver enrolls the fence in its next poll cycle; the oplog driver registers an `onBeforeFire` hook that `waitUntilCaughtUp()`s and holds until it is back in STEADY phase with all changes flushed through the multiplexer.
4. When the handler finishes, the fence is `arm()`ed; once `outstanding_writes === 0` and all before-fire hooks resolve, the completion callback sends `{msg:'updated'}`.

Net guarantee: by the time the client's method callback fires (after both `result` and `updated`), every affected subscription on that connection has received the resulting `added/changed/removed` messages.

## 6.6 allow/deny and client-originated writes

For every named collection, `_defineMutationMethods` (`allow-deny.js:95-251`) registers DDP methods `/<collection>/insert|update|remove(Async)`. Client-side `Coll.insertAsync()` on a remote collection is *just a DDP method call* to these endpoints. Server-side handling: restricted collections (any `allow`/`deny` declared) run deny-then-allow validator chains with operator whitelists (no `$rename`, no replacement docs, id-only selectors); unrestricted collections 403 unless the `insecure` package is present (it isn't, in Rocket.Chat). Rocket.Chat exposes almost nothing through this path — its writes go through its own methods and REST API.

## 6.7 `facts-base`: observability

The observe stack self-reports through `Facts.incrementServerFact('mongo-livedata', …)` counters — `observe-multiplexers`, `observe-handles`, `observe-drivers-polling|oplog`, `oplog-watchers`, `time-spent-in-<PHASE>-phase` — published (to admins only, effectively to nobody without configuration) via the `meteor_facts` publication (`facts-base.js:41-60`).

## 6.8 What Rocket.Chat actually does with all this

Two Rocket.Chat decisions reshape this entire layer; both are visible in the bundle:

**First: oplog tailing is force-disabled.** `rocketchat:mongo-config` (`packages/rocketchat_mongo-config.js:110-161`, loaded before `accounts-base`) executes:

```js
Package['disable-oplog'] = {};   // "we always want Meteor to disable oplog tailing"
```

Since `MongoConnection` only builds an `OplogHandle` `if (options.oplogUrl && !Package['disable-oplog'])`, no oplog machinery ever starts regardless of `MONGO_OPLOG_URL`. The same file sets driver options via `Mongo.setConnectionOptions`: `retryWrites: false` (unless the URL overrides), `ignoreUndefined: false` (reversing Meteor's default), `monitorCommands` when tracing, and merges the `MONGO_OPTIONS` env JSON. It also defaults `HTTP_FORWARDED_COUNT=1` and stubs `Email.sendAsync` in dev/test.

**Second: Meteor's observe pipeline is monkey-patched away.** In app code (`app/app.js:114727-114760`), Rocket.Chat replaces the heart of the reactive stack:

```js
MongoInternals.Connection.prototype._observeChanges = async function ({ collectionName, options = {}, selector }, _ordered, callbacks) {
  // one-shot find().toArray() → emit added once → return { stop: noop }
  ...
}
```

The override performs a single initial query and never watches again — except for two special cases it re-implements by hand (login-token invalidation on the `users` collection and `meteor_accounts_loginServiceConfiguration`), because `accounts-base` genuinely depends on them. Real-time updates in Rocket.Chat flow instead through its own **MongoDB change-streams watcher** (`@rocket.chat/models`, the `Watcher`/broker infrastructure in `app.js`), which broadcasts entity changes to its own `stream` DDP messages and microservice event bus — not through Meteor cursors.[^whychangestreams]

Consistent with that, Rocket.Chat's data access barely touches `Mongo.Collection`: models are built directly on the raw driver — `const { db } = MongoInternals.defaultRemoteCollectionDriver().mongo` (`app.js:14620`), `new UsersRaw(db, trash)` etc. (`app.js:162889-162916`), with native `this.col.find/updateOne/deleteOne/aggregate` calls throughout and a `GridFSBucket` created straight on the `Db` (`app.js:14621`). These bypass write fences, allow/deny, EJSON atom translation, and Meteor `_id` generation entirely. Meteor's Mongo layer remains load-bearing only for what the framework itself needs: the `users` collection wiring of `accounts-base`, `meteor_accounts_loginServiceConfiguration`, and the small set of collections Rocket.Chat still reads through Meteor APIs.

---

[^whychangestreams]: The trade-offs that motivated this: oplog tailing requires every app instance to decode *every* write to the whole database (Rocket.Chat instances at scale melted doing this), offers no server-side filtering, and requires `local`-db access that managed Mongo providers dislike granting. Change streams (`db.watch()`) push filtering into mongod, work through connection strings without `local` access, and deliver resumable, ordered events. Rocket.Chat funnels one watcher's events through its own in-process broadcast (and, in clustered deployments, its NATS/moleculer service bus), then fans out to clients over its custom `stream-*` DDP messages — replacing both the oplog driver *and* most cursor-publication usage in one architectural move.
