# 2. Server Boot: from `node main.js` to a Running Rocket.Chat

> Part of [The Meteor Bundle Report](INDEX.md). Previous: [Bundle Anatomy](01-bundle-anatomy.md) · Next: [Module System](03-module-system.md)

The entire server-side scaffolding funnels through one 445-line file, `programs/server/boot.js`. This chapter walks the boot sequence end to end, including the answer to *why Meteor uses `node:vm`*.

## 2.0 The sequence at a glance

```
node main.js
 ├─ argv[2] = "program.json"; chdir(programs/server)
 ├─ runtime.js  — patch Node's module system with Reify (ESM-in-CommonJS)
 └─ boot.js
     ├─ read program.json (via server-json.js), config.json, star.json
     ├─ create globals: __meteor_bootstrap__, __meteor_runtime_config__
     ├─ install source-map-support with all bundle maps pre-parsed
     ├─ create global.__METEOR_ASYNC_LOCAL_STORAGE (AsyncLocalStorage)
     ├─ loadServerBundles()
     │    for each of the 84 load units, in order:
     │      wrap code in  (function(Npm, Assets[, extras]){ … })
     │      vm.runInThisContext(wrapped)   ← compile in the shared global context
     │      call it with a per-unit Npm + Assets object
     │    → each package queues itself via Package["core-runtime"].queue(...)
     │    → await Package['core-runtime'].waitUntilAllLoaded()
     ├─ callStartupHooks()   — drain __meteor_bootstrap__.startupHooks (Meteor.startup)
     └─ runMain()            — find the one main() (exported by webapp), call it
          main() starts the HTTP listener and returns 'DAEMON' → process stays alive
```

## 2.1 Control files and globals

`boot.js` starts by resolving its control files (`boot.js:19-25`): `program.json` (through the trivial `server-json.js`, which just parses the file named by `argv[2]`), `config.json` (appId + client archs) and the top-level `star.json`. It then creates the two magic globals that all Meteor code assumes exist (`boot.js:28-37`):

```js
__meteor_bootstrap__ = {
  startupHooks: [],          // Meteor.startup() pushes here until boot completes
  serverDir: serverDir,
  configJson: configJson,
  isFibersDisabled: true     // Meteor 3: no more Fibers
};
__meteor_runtime_config__ = {
  meteorRelease: configJson.meteorRelease,
  gitCommitHash: starJson.gitCommitHash
};
```

`__meteor_runtime_config__` starts nearly empty; packages enrich it during load (ROOT_URL, PUBLIC_SETTINGS, autoupdate versions…) and its final form is serialized into the HTML sent to every browser — it is the *bridge between server environment and client configuration* (see [HTTP Server](04-http-server.md) §4.3).

Note that both are created as **implicit globals** — `boot.js` deliberately assigns without `var` so they land on `global` and are visible inside every `vm`-compiled unit.

## 2.2 Source maps

All 84 load units may carry a `.map` file. Rather than letting `source-map-support` discover maps lazily by scanning file contents, `boot.js:99-123` pre-parses every map listed in `program.json` into memory (dropping `sourcesContent` to save RAM) and installs a custom `retrieveSourceMap` hook. A `wrapCallSite` shim (`boot.js:124-140`) strips Meteor's cosmetic `meteor://💻app/` URL prefix[^meteorurl] from stack frames. The result: a stack trace from deep inside `app/app.js` points at `server/lib/whatever.ts:123` in the original monorepo.

## 2.3 `loadServerBundles()` — and why `node:vm`

The heart of the bootstrap (`boot.js:200-383`). For each load unit, in manifest order:

1. **Read the code** from disk as a buffer.
2. **Build the unit's `Npm.require`.** Each unit gets a private list of `node_modules` directories: the ones declared in its manifest entry (e.g. `npm/node_modules/meteor/webapp/node_modules` for `webapp`), plus the dev-bundle `node_modules`. `Npm.require(name)` (`boot.js:236-262`) walks those directories, `stat`s for the package, and delegates to Node's real `require` with an absolute path — falling back to Node's resolution for built-ins (`fs`, `http`, …).
3. **Build the unit's `Assets` object** (`boot.js:264-336`): `getTextAsync`/`getBinaryAsync`/`absoluteFilePath` closed over that unit's `assets` map from the manifest, so `Assets.getTextAsync("i18n/en.i18n.json")` inside app code resolves to `assets/app/i18n/en.i18n.json` while the same call inside a package would resolve inside `assets/packages/<pkg>/`. Namespacing by closure, not by path arithmetic.
4. **Wrap the code** in a function expression (`boot.js:337-346`):

   ```js
   (function(Npm, Assets){  …84,000 lines of package code…  \n})
   ```

5. **Compile with `vm.runInThisContext(wrapped, { filename: scriptPath })`** (`boot.js:357-360`) and immediately invoke the resulting function with `(Npm, Assets)` applied on `global`.

### Why `vm` instead of `require()` or `eval()`?

This is the most-asked question about Meteor's bundle format, and the answer is a combination of four requirements:

- **Shared global scope.** Meteor packages communicate through real globals (`Package`, `Meteor`, `__meteor_runtime_config__`, and every package's exported symbols like `WebApp`, `Mongo`, `Accounts`). `require()` gives each file its own module scope and would force explicit imports everywhere; `vm.runInThisContext` compiles the code *in the main context's global scope* — same `global`, same builtins — so a `var` at a unit's top level stays local to the wrapper function, while assignments without declaration (like `__meteor_bootstrap__`) become true globals shared by all units.[^contexts]
- **Injected pseudo-globals per unit.** The wrapper's parameters make `Npm` and `Assets` look like globals inside each unit while actually being *different objects for every unit* — this is how the same identifier `Assets` reads app assets in `app.js` but package assets in `webapp.js`. `eval` could do this too, but…
- **Accurate diagnostics.** `runInThisContext` takes a `filename` option, so V8 attributes the compiled script to `packages/webapp.js` (or an absolute path when a source map exists — `boot.js:350-356`), making stack traces, the inspector, and profilers point somewhere meaningful. `displayErrors: true` gives correct syntax-error locations. `eval` would attribute everything to the eval site.
- **No module-system side effects.** Unlike `require`, `vm` doesn't register anything in `Module._cache`, doesn't trigger extension handlers (which `runtime.js` has just monkey-patched for a different purpose!), and imposes no filename→module identity semantics. Each unit is compiled once, invoked once, and the closure lives on.

Two units get **extra injected parameters** via `specialArgPaths` (`boot.js:177-199`):

- `packages/modules-runtime.js` receives `npmRequire` and `Profile` — the bridge that lets the CommonJS-emulating module system fall back to real disk `node_modules` (see [Module System](03-module-system.md)).
- `packages/dynamic-import.js` receives `dynamicImportInfo` — the on-disk roots of each arch's `dynamic/` tree, so the server can serve lazy modules to clients (this bundle has no *server*-side dynamic modules; all 1,652 server modules are eager in `app.js`).

### Top-level await and `waitUntilAllLoaded`

Each executed unit doesn't *run* the package's modules directly — it calls `Package["core-runtime"].queue(name, runImage)` (see `packages/core-runtime.js:109-140`). The queue runs one package at a time, evaluating its eager modules in order; a module compiled from a file using **top-level await** returns a thenable, and the queue suspends until it resolves before evaluating the next module/package (`core-runtime.js:142-207`). Rocket.Chat's `/server/main.ts` is exactly such an async module. After the loop, `boot.js:379-381` awaits `Package['core-runtime'].waitUntilAllLoaded()`, which resolves only when the queue drains — this is how Meteor 3 sequences an entirely async boot without Fibers.[^fibers]

There is also a debug path: with `METEOR_INSPECT_BRK` set, units are compiled but *not* run until a debugger attaches; `boot.js:46-96` polls a `debugger;` statement (`debug.js`) and measures whether it actually paused — a self-calibrating "is an inspector client attached yet?" detector.

## 2.4 `callStartupHooks()`

Every `Meteor.startup(fn)` call executed during package/app load pushed `fn` onto `__meteor_bootstrap__.startupHooks` (`packages/meteor.js:1099-1103`). `boot.js:384-393` drains the array **in registration order**, awaiting each hook (hooks registered *by* hooks run too), then sets `startupHooks = null` — from then on `Meteor.startup(fn)` invokes `fn` immediately. Rocket.Chat registers dozens of startup hooks (settings initialization, cron, listeners) that all run here, after every module is loaded but before the HTTP server accepts connections.

## 2.5 `runMain()` — the `'DAEMON'` contract

`boot.js:394-427` scans `global.main` and every `Package[name].main` for exported `main` functions and requires **exactly one** to exist. In this bundle it is the `webapp` package's `main(argv)` (`packages/webapp.js:1248`), which generates the client boilerplate, binds the HTTP server to `PORT`/`BIND_IP`/`UNIX_SOCKET_PATH`, and returns the string `'DAEMON'`. Any other return value is treated as an exit code and the process exits — returning `'DAEMON'` is the protocol for "I started a server; keep the event loop alive."

Finally, if `METEOR_PARENT_PID` is set (the dev-mode `meteor run` supervisor), `boot.js:161-176` starts a 3-second `process.kill(pid, 0)` liveness probe and exits when the parent disappears.

## 2.6 The async context: `AsyncLocalStorage` replaces Fibers

Before anything loads, boot creates `global.__METEOR_ASYNC_LOCAL_STORAGE = new AsyncLocalStorage()` (`boot.js:428-434`). This single ALS instance is the Meteor 3 replacement for Fiber-local dynamic variables:

- `Meteor.EnvironmentVariable` (`packages/meteor.js:1436-1514`) allocates a slot in the ALS store's `dynamics` array; `withValue(v, fn)` runs `fn` inside `als.run({dynamics})`.
- `Meteor.bindEnvironment(fn)` (`meteor.js:1550`) snapshots the current `dynamics` and replays them whenever the wrapped callback fires.

This is the machinery that makes `Meteor.userId()`, `DDP._CurrentMethodInvocation`, and publication contexts work across `await` boundaries — DDP method calls run inside `withValue` scopes so any async callee can recover "which connection/method am I serving?" without threading arguments (see [DDP chapter](05-websockets-ddp.md)).

## 2.7 Profiling scaffolding

Every phase and every load unit is wrapped in `Profile(...)` (`profile.js`), inert unless `METEOR_PROFILE` (hierarchical startup timing printed to stdout) or `METEOR_INSPECT` (CPU profiles via `node:inspector` written to disk) is set. This is why `boot.js` names its phases `"Load server bundles"`, `"Call Meteor.startup hooks"`, `"Run main()"` — run the bundle with `METEOR_PROFILE=1` and you get a startup flame breakdown per package.

---

[^meteorurl]: The bundler emits `//# sourceURL=meteor://💻app/...` and sourcemap `sources` entries with the same scheme (visible at the end of `app/app.js`). In Chrome DevTools this groups all app sources under a separate `meteor://` origin in the Sources panel. On the server it is pure cosmetics, hence the strip in `wrapCallSite`.

[^contexts]: `vm.runInThisContext` is distinct from `vm.runInNewContext`: no new global object is created, so there is no cost of context isolation and no "instanceof across realms" hazards. The only isolation Meteor wants is *lexical* (a function wrapper), not *realm* isolation. This is essentially what Node's own module wrapper does — `Module.wrap` + `vm.runInThisContext` — Meteor just does it with its own parameter list.

[^fibers]: In Meteor ≤2.x, `boot.js` ran everything inside a Fiber and packages could block synchronously (`Meteor.wrapAsync`). Meteor 3 removed the `fibers` native dependency (which broke on modern Node); `isFibersDisabled: true` in `__meteor_bootstrap__` and `Meteor.isFibersDisabled` (`meteor.js:757-760`) exist so shared code can detect the new world. The load pipeline, method invocation, and Mongo API all became Promise-based; ordering that Fibers provided implicitly is now provided by the `core-runtime` queue and explicit `await`s.
