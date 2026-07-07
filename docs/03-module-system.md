# 3. The Module System: How Your Authored Files Are Wired In

> Part of [The Meteor Bundle Report](INDEX.md). Previous: [Server Boot](02-server-boot.md) · Next: [HTTP Server](04-http-server.md)

Meteor predates both ES modules and the current npm ecosystem, and the bundle shows the resulting layered design: a **virtual CommonJS filesystem** (`modules-runtime`), an **ESM-to-CommonJS compiler runtime** (Reify), and **escape hatches to real Node modules** (`Npm.require`, `useNode`). This chapter explains how the 1,652 Rocket.Chat source files you authored end up executing.

## 3.1 Three module worlds

At runtime the server juggles three module systems simultaneously:

| World | Loader | What lives there |
|---|---|---|
| Load units (the 84 files in `program.json`) | `boot.js` + `vm.runInThisContext` | Meteor packages and the app image; communicate via globals and `Package[name]` |
| The virtual module tree | `meteorInstall` (package `modules-runtime`) | Every *file* inside a package or the app; `require('/server/main.ts')` works against an in-memory tree |
| Real disk `node_modules` | Node's `require`, patched by `runtime.js` | npm dependencies (`mongodb`, `express`, all 73 `@rocket.chat/*` workspace packages…) |

## 3.2 The virtual filesystem: `meteorInstall`

`modules-runtime` embeds Ben Newman's `install` npm package (`packages/modules-runtime.js:18-...`): `makeInstaller()` returns an `install(tree)` function which merges a nested object of directories and **module factory functions** into an in-memory root, and returns a `require` rooted at `/`.

`app/app.js` is one giant call to it:

```js
var require = meteorInstall({
  "ee":     { "app": { "livechat-enterprise": { "server": { ... } } }, ... },
  "server": { ..., "main.ts": function module(require, exports, module) { ...your code... } },
  "app":    { ... }, "lib": { ... }, "imports": { ... }, ...
}, {
  extensions: [".js", ".json", ".d.ts", ".d.ts.map", ".ts", ".mjs", ".jsx", ".tsx", ".info"]
});
```

Each authored file becomes one factory function keyed by its repo-relative path. Nothing runs at install time — a factory executes the first time something `require`s its path, with full CommonJS semantics (cached `module.exports`, cycles allowed). The directory tree mirrors the monorepo exactly, which is why stack traces and `module.id` values look like `/server/lib/...` paths.[^install]

At the end of the app image (see the tail of `app/app.js`):

```js
return { require: require, eagerModulePaths: [ "/server/main.ts" ] }
```

Only `/server/main.ts` is evaluated eagerly by the `core-runtime` queue; every other module runs on demand when imported (directly or transitively) from it. Meteor packages have the same shape internally — e.g. the `mongo` package's image installs `mongo_driver.js`, `oplog_tailing.ts`, etc. into `/node_modules/meteor/mongo/` and lists them all as eager.

### Falling through to real `node_modules`

When a `require('mongodb')` misses the virtual tree, the installer's `fallback` fires (`modules-runtime.js:694-727`): top-level identifiers are delegated to **`Npm.require`** — the per-load-unit function `boot.js` injected (see [Server Boot](02-server-boot.md) §2.3), which resolves against that unit's real on-disk `node_modules` directories. A `require('meteor/xyz')` miss produces the friendly `Cannot find package "xyz". Try "meteor add xyz"` error instead.

There is a second bridge in the opposite direction: heavy npm packages are not copied into the virtual tree at all. Instead the bundle contains a *stub* module whose body is `module.useNode()` (`modules-runtime.js:731-750`), which swaps in `npmRequire(this.id)` — a require by *virtual absolute path*. `npm-require.js` maintains the mapping from virtual ids like `/node_modules/meteor/webapp/node_modules/express` to real disk paths, built by scanning every load unit's `node_modules` manifest field (`npm-require.js:36-...`). This is how `import express from 'express'` inside the webapp package ultimately reaches `programs/server/npm/node_modules/meteor/webapp/node_modules/express` on disk.

## 3.3 Reify: ESM syntax without ESM loading

None of the code in this bundle uses native ES modules — every file is CommonJS. Yet the sources were written with `import`/`export`. The build compiles ESM syntax into calls against the **Reify runtime** (`@meteorjs/reify`), and the result is visible in every module of `app.js`:

```js
// import { LivechatBusinessHours } from '@rocket.chat/models';
let LivechatBusinessHours;
module.link('@rocket.chat/models', {
  LivechatBusinessHours(v) { LivechatBusinessHours = v }
}, 0);

// export const findBusinessHours = ...
module.export({ findBusinessHours: () => findBusinessHours });
```

`module.link(id, setters)` requires `id` and registers *setter callbacks*, giving CommonJS the two ESM behaviors it lacks: **live bindings** (if the exporting module reassigns an exported `let`, importers see the new value via re-run setters) and **hoisting** (all `module.link` calls run before the module body). `module.export` registers getters symmetrically.[^reify]

### Top-level await

Meteor 3 supports TLA in any module. The compiler wraps such modules (and, conservatively, most Rocket.Chat modules — 1,499 of 1,652 here) in:

```js
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {
  "use strict";
  try {
    module.link(...); module.link(...);
    if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();
    ...module body, may contain await...
    __reifyAsyncResult__();
  } catch (e) { __reifyAsyncResult__(e); }
}, { self: this, async: true });
```

`require()` of such a module returns a thenable marked `__reifyAsyncModule`; the `core-runtime` queue and `__reifyWaitForDeps__` propagate asynchrony up the dependency graph, so an `await` deep inside `server/settings.ts` correctly delays everything importing it. Once settled, Reify's `_requireAsSync` flips the module to look synchronous so later `require`s get plain exports (`core-runtime.js:154-161`). Rocket.Chat's boot depends on this: `/server/main.ts` is `async: true` and top-level `await`s `configureServer/registerServices/startup` before `startRocketChat()`.

### `runtime.js`: Reify for *disk* modules too

The `meteorInstall` tree only covers bundled files. Files loaded from real `node_modules` go through Node's own loader — which is why `main.js` first calls `runtime.js`. It patches `Module.prototype._compile` so that **any** `.js` file whose source contains `import/export` is transparently compiled by Reify (acorn first, Babel parser as fallback) before Node compiles it (`runtime.js:83-90`), and adds `Module.prototype.dynamicImport`. With `METEOR_REIFY_CACHE_DIR` set, compiled output is cached on disk keyed by `sha1(reifyVersion + filename + mtime + inode + size)`, with an `-identical` marker for files needing no transform (`runtime.js:91-121`). This is what lets Rocket.Chat's workspace packages under `npm/node_modules/@rocket.chat/*` ship ESM-flavored code loaded via CommonJS `require`.

## 3.4 `modules` vs `modules-runtime`

`modules-runtime` provides the machinery above; the `modules` package layers process-level polyfills over it and re-exports `meteorInstall` as a package export (which `app.js` picks up in its import preamble). Together they present the illusion that "Meteor has a module system" while remaining a CommonJS emulation carefully tuned for bundling.

## 3.5 Dynamic imports

The `dynamic-import` package (loaded early, and given the `dynamicImportInfo` special argument by `boot.js`) handles `import()` expressions:

- **On the server**, all Rocket.Chat modules are eager in `app.js`, so `import()` resolves from the already-installed tree (`Module.prototype.dynamicImport` is `Promise.resolve().then(() => require(id))`). The server's `dynamic/` root configured by boot doesn't even exist in this bundle.
- **For clients**, the same package registers an HTTP endpoint (`/__dynamicImport`) on the webapp's internal handler stack and serves the 5,811 files under `programs/web.browser/dynamic/` to browsers on demand. Details in [Client Runtime](08-client-runtime.md).

## 3.6 How a Rocket.Chat request for a symbol actually resolves — worked example

Take the first module of `app.js`, `ee/app/livechat-enterprise/server/business-hour/lib/business-hour.ts`, which imports `{ LivechatBusinessHours } from '@rocket.chat/models'`:

1. `module.link('@rocket.chat/models', ...)` → virtual `require('@rocket.chat/models')` from `/ee/app/...`.
2. The installer walks up the virtual tree looking for `node_modules/@rocket.chat/models` — misses (the app tree has no `node_modules`).
3. `fallback('@rocket.chat/models', parentId)` → `Npm.require('@rocket.chat/models')` using the *app unit's* node_modules list → `programs/server/npm/node_modules/@rocket.chat/models` on disk.
4. Node loads it; since that workspace package's files contain ESM syntax, the `runtime.js` `_compile` patch reify-compiles them on the fly.
5. The setter fires, `LivechatBusinessHours` is bound, live.

Five mechanisms — manifest `node_modules` lists, injected `Npm`, installer fallback, npm-require's virtual-path registry, and the Reify loader patch — collaborate so that a single `import` statement written in the monorepo works unchanged in the bundle.

---

[^install]: The `install` package (npm: `install`) was written for exactly this purpose — it is ~700 lines, dependency-free, and works in browsers too; the client bundle uses the identical machinery with `options.browser = true` so `package.json` `"browser"` fields are honored. `filesByModuleId`, `File` nodes, and extension resolution (`.js`, `.json`, plus the app-configured `.ts`/`.tsx`/`.mjs`…) give it Node-compatible resolution semantics against the in-memory tree.

[^reify]: Reify ("reified ES modules") was Ben Newman's Meteor-era compiler, later the basis of his Node ESM work. The transform is deliberately minimal — it does not transpile any other syntax (that's the job of `ecmascript`/Babel/SWC at build time); it only rewrites the module boundary: `import` → `module.link`, `export` → `module.export`/`module.exportDefault`, and re-export forms. Because setters re-run on export changes, circular imports behave like real ESM (temporal dead zones aside): each side sees the other's exports as they become available, rather than a frozen snapshot.
