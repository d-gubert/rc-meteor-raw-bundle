# 1. Anatomy of the Bundle

> Part of [The Meteor Bundle Report](INDEX.md). Previous: [Index](INDEX.md) · Next: [Server Boot](02-server-boot.md)

This bundle is the output of:

```
METEOR_DEBUG_BUILD=1 METEOR_DISABLE_OPTIMISTIC_CACHING=1 meteor build --verbose --server-only --directory /tmp/dist
```

run against the Rocket.Chat monorepo. `meteor build --directory` produces what Meteor internally calls a **star** (a "site archive"): a self-describing tree containing one *program* per target architecture, plus a tiny launcher. Because `METEOR_DEBUG_BUILD=1` was set, the server-side code is unminified and keeps its original file banners and source maps, which is what makes this analysis possible.[^star]

```
/                              ← the "star"
├── main.js                    ← 4-line launcher (what `node main.js` runs)
├── README                     ← generic Meteor deploy instructions
├── star.json                  ← star manifest: list of programs, versions
├── .node_version.txt          ← v22.22.1
├── server/                    ← (empty here; legacy location)
└── programs/
    ├── server/                ← the "os" program: everything the backend needs (1.4 GB)
    └── web.browser/           ← the "web.browser" program: everything served to browsers (130 MB)
```

## 1.1 `star.json` — the top-level manifest

```json
{
  "format": "site-archive-pre1",
  "builtBy": "Meteor METEOR@3.4.1",
  "programs": [
    { "name": "web.browser", "arch": "web.browser", "path": "programs/web.browser/program.json" },
    { "name": "server",      "arch": "os",          "path": "programs/server/boot.js" }
  ],
  "meteorRelease": "METEOR@3.4.1",
  "nodeVersion": "22.22.1",
  "npmVersion": "10.1.0",
  "gitCommitHash": "31249c3bdb6a6a60c46eccdda80827af88bf055c"
}
```

Points worth noting:

- Each **program** is an independently loadable artifact. The server program's entry point is executable code (`boot.js`); a client program's entry point is a *manifest* (`program.json`) that the server reads at startup in order to know what to serve.
- There is only one client arch, `web.browser`. A default Meteor 3 build would also contain `web.browser.legacy` (a second, ES5-compatible copy of the whole client bundle for old browsers); Rocket.Chat disables it, halving client build size.[^legacy]
- `gitCommitHash` is the Rocket.Chat repo commit the build was made from. It is exposed to running code as `__meteor_runtime_config__.gitCommitHash` (see [Server Boot](02-server-boot.md)).

## 1.2 The launcher: `main.js`

The file executed by `node main.js` is four lines:

```js
process.argv.splice(2, 0, 'program.json');
process.chdir(require('path').join(__dirname, 'programs', 'server'));
require("./programs/server/runtime.js")({ cachePath: process.env.METEOR_REIFY_CACHE_DIR });
require('./programs/server/boot.js');
```

1. It injects `program.json` as `process.argv[2]` — everything downstream locates the server manifest through that argv slot, a relic of the days when programs could be started individually.
2. It makes `programs/server` the working directory.
3. `runtime.js` monkey-patches Node's CommonJS module system with the **Reify** runtime so that files loaded with plain `require()` can still contain ESM `import/export` syntax (see [Module System](03-module-system.md)).
4. `boot.js` — the real bootstrap — takes over (see [Server Boot](02-server-boot.md)).

## 1.3 `programs/server/` — the server program

```
programs/server/
├── boot.js, boot-utils.js       ← Meteor's bootstrap (loads packages into node:vm)
├── runtime.js                   ← installs the Reify import/export runtime into Node
├── npm-require.js               ← maps virtual /node_modules paths → real disk paths
├── mini-files.js                ← path normalization helpers (Windows/POSIX)
├── server-json.js               ← reads program.json (the file named by argv[2])
├── profile.js                   ← METEOR_PROFILE startup profiler + METEOR_INSPECT CPU profiles
├── debug.js                     ← the `debugger;` pause helper for METEOR_INSPECT_BRK
├── npm-rebuild.js, npm-rebuild-args.js, npm-rebuilds.json
│                                ← what `npm install` in this dir actually does (rebuild binaries)
├── package.json                 ← the "meteor-dev-bundle" deps (reify, source-map-support, …)
├── npm-shrinkwrap.json          ← pins those deps
├── config.json                  ← appId + list of client archs (["web.browser"])
├── program.json                 ← THE server manifest: ordered list of 84 JS "load units"
├── node_modules/                ← 25 MB: dev-bundle deps ONLY (reify, semver, source-map-support…)
├── npm/node_modules/            ← 1.3 GB: the app's real npm dependency tree (937 top-level pkgs)
│   └── meteor/<pkg>/node_modules/ ← per-Meteor-package npm deps (e.g. meteor/webapp/node_modules)
├── packages/                    ← 83 built Meteor packages as single .js files (+ source maps)
├── app/app.js                   ← ALL Rocket.Chat server code, linked into one 19 MB file
└── assets/                      ← private assets, addressable via the Assets API
    ├── app/                     ← Rocket.Chat's /private dir (i18n JSON, avatars, moment locales…)
    └── packages/                ← per-package private assets
```

### The three `node_modules` trees

A common point of confusion — there are three distinct dependency trees:

| Path | Size | Contents | Installed by |
|---|---|---|---|
| `programs/server/node_modules` | 25 MB | The *dev bundle*: `@meteorjs/reify`, `source-map-support`, `semver`, `underscore`, `promise`, `node-gyp` — things `boot.js`/`runtime.js` themselves need before any package code runs | `(cd programs/server && npm install)` per the README |
| `programs/server/npm/node_modules` | 1.3 GB | The application's npm dependencies, copied from the monorepo at build time (including all 73 `@rocket.chat/*` workspace packages, `mongodb`, `express`, AWS SDK, etc.) | the build itself |
| `programs/server/npm/node_modules/meteor/<name>/node_modules` | — | npm deps declared by individual Meteor packages via `Npm.depends()` (e.g. `webapp`'s `send`, `ddp-server`'s `sockjs`) | the build itself |

`npm-rebuild.js` is the `install` script of `package.json`: on deploy, `npm install` inside `programs/server` installs the dev bundle and then runs `npm rebuild` inside the directories listed in `npm-rebuilds.json` (packages with native/binary components such as `accounts-password`'s bcrypt) so binaries match the host architecture.[^rebuild]

### `program.json` — the load plan

`programs/server/program.json` (`"format": "javascript-image-pre1"`) is an ordered array of 84 *load units*. Each entry looks like:

```json
{
  "path": "packages/webapp.js",
  "node_modules": "npm/node_modules/meteor/webapp/node_modules",
  "sourceMap": "packages/webapp.js.map",
  "assets": { ... }
}
```

`boot.js` iterates this array in order, compiling and executing each file (details in [Server Boot](02-server-boot.md)). The order is a topological sort of package dependencies computed at build time — there is no runtime dependency resolution between packages, only load order. The full order for this bundle:

```
core-runtime → meteor → modules-runtime → modules → react-fast-refresh → ecmascript →
npm-mongo → ecmascript-runtime → babel-runtime → modern-browsers → promise → fetch →
inter-process-messaging → dynamic-import → es5-shim → ecmascript-runtime-client →
ecmascript-runtime-server → base64 → ejson → diff-sequence → geojson-utils → id-map →
random → mongo-id → ordered-dict → tracker → mongo-decimal → minimongo → check → retry →
callback-hook → ddp-common → reload → socket-stream-client → ddp-client → rate-limit →
ddp-rate-limiter → logging → routepolicy → boilerplate-generator → webapp-hashing →
webapp → ddp-server → ddp → allow-deny → binary-heap → facts-base → mongo → email →
url → http → rocketchat_mongo-config → rocketchat_livechat → rocketchat_version →
accounts-base → localstorage → service-configuration → oauth → accounts-oauth → oauth2 →
facebook-oauth → accounts-facebook → google-oauth → accounts-google →
meteor-developer-oauth → accounts-meteor-developer → sha → accounts-password → oauth1 →
twitter-oauth → accounts-twitter → meteor-base → session → underscore →
dispatch_run-as-user → ostrio_cookies → meteorhacks_inject-initial → reactive-dict →
reactive-var → minifier-css → autoupdate → zodern_types → hot-code-push → app/app
```

Reading this list top to bottom is itself a summary of the architecture: runtime kernel first (`core-runtime`, `meteor`, module system), then data plumbing (EJSON, minimongo), then the network stack (DDP), then the web server (`webapp`), then Mongo, then accounts/OAuth, then community packages Rocket.Chat depends on (`dispatch:run-as-user`, `ostrio:cookies`, `meteorhacks:inject-initial`), and finally — always last — the application itself, `app/app.js`.

Interesting inclusions for a server-only build: `socket-stream-client`, `ddp-client`, `reload`, `hot-code-push`, `session`, `localstorage`, `es5-shim` are nominally client-side concerns, but every package with a server arch gets loaded; `ddp-client` in particular is fully functional on the server (Rocket.Chat uses server-to-server DDP for its microservices mode), while `localstorage`/`reload` server builds are mostly empty shells.

### `app/app.js` — the application image

All of Rocket.Chat's authored server code — 1,652 modules from `server/`, `app/`, `ee/`, `lib/`, `imports/` — is linked into this single 19 MB file (about half of which is an inline source map). It is *not* a giant concatenation of statements: each source file becomes a **module factory function** registered into a virtual filesystem tree, and only the entry point `/server/main.ts` is evaluated eagerly. See [Module System](03-module-system.md).

### `assets/`

Files from the app's `private/` directory and from packages' private assets, exposed at runtime through the `Assets` API (`Assets.getTextAsync`, `Assets.getBinaryAsync`, `Assets.absoluteFilePath`) — 231 files here: Rocket.Chat's i18n catalogs, default avatars (`rocketcat.png`), moment.js locales, livechat assets. The mapping from logical asset path → disk path ships inside each load unit's `assets` field in `program.json`, so assets are namespaced per package/app (see [Server Boot](02-server-boot.md) for how the API is synthesized).

## 1.4 `programs/web.browser/` — the client program

```
programs/web.browser/
├── program.json                                   ← manifest of 6,171 entries (format web-program-pre1)
├── b14d803f…42.js                                 ← THE eager client bundle (2.8 MB, content-hashed name)
├── b14d803f…42.stats.json                         ← per-package size breakdown of that bundle
├── 17abc8cd…5b.css                                ← THE merged CSS bundle (714 KB)
├── app/                                           ← 80 MB static assets from /public (fonts, sounds, images,
│   ├── workers/ (mp3-encoder…)                    │   web workers, livechat widget, manifest.webapp, enc.js…)
│   └── …
├── dynamic/                                       ← 37 MB: 5,811 individually addressable lazy modules
│   ├── app/…, client/…, ee/…, lib/…, definition/… ← Rocket.Chat source tree mirrored, incl. .ts names
│   └── node_modules/…                             ← lazily-loaded npm deps (codemirror, katex, highlight.js…)
└── packages/                                      ← package-provided public assets (emojione sprites,
                                                       livechat widget, oauth end-of-login page…)
```

The manifest classifies every entry as `js` (exactly 1), `css` (exactly 1), `json` (the stats file), `asset` (357), or `dynamic js` (5,811). Every entry carries a `url` (with cache-busting `?hash=` or `?meteor_js_resource=true` query), a SHA-1 `hash`, an SRI hash, and a `cacheable` flag. The server program reads this manifest at boot and becomes a static file server + HTML boilerplate generator for it — the client program is pure data.

Two numbers tell the Rocket.Chat-specific story: the eager JS is only 2.8 MB *because* 5,811 modules (37 MB) were pushed behind `import()` dynamic imports. Rocket.Chat aggressively code-splits; Meteor's `dynamic-import` package turns each lazy module into an individually cached, hash-addressed HTTP resource (see [Client Runtime](08-client-runtime.md)).

Detailed walk-throughs: [Client Bundle](07-client-bundle.md) and [Client Runtime](08-client-runtime.md).

---

[^star]: "Star" is Meteor's internal name (see `tools/isobuild/bundler.js` in the meteor/meteor repo) for the whole deployable unit — the format string is `site-archive-pre1`. The idea, dating back to Galaxy/meteor-deploy, was that one archive could contain programs for several architectures, and a controller process would pick which to run. In practice modern bundles always contain exactly one server program and one or more web programs. `METEOR_DISABLE_OPTIMISTIC_CACHING=1` only affects build speed/determinism (it disables the build tool's in-memory file cache); it does not change bundle content.

[^legacy]: Meteor decides modern vs. legacy per request using the `modern-browsers` package: each browser's user agent is matched against a min-version table populated by `setMinimumBrowserVersions` calls; browsers that pass get `web.browser`, others get `web.browser.legacy`. With the legacy arch excluded from the build (Rocket.Chat's `.meteor` config drops it), all browsers receive the modern bundle. The `modern-browsers` package is still present on the server because `webapp` uses it to classify requests.

[^rebuild]: This is why the README says the only external dependency is Node itself: any native addon compiled on the build machine (whose OS/arch may differ from production) is recompiled on the deployment machine by the `install` hook, using the `node-gyp` shipped in the dev bundle. `METEOR_SKIP_NPM_REBUILD=1` skips this when build and deploy architectures are known to match.
