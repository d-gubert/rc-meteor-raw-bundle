Package["core-runtime"].queue("autoupdate",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var WebApp = Package.webapp.WebApp;
var WebAppInternals = Package.webapp.WebAppInternals;
var main = Package.webapp.main;
var check = Package.check.check;
var Match = Package.check.Match;
var ECMAScript = Package.ecmascript.ECMAScript;
var DDP = Package['ddp-client'].DDP;
var DDPServer = Package['ddp-server'].DDPServer;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

/* Package-scope variables */
var Autoupdate;

var require = meteorInstall({"node_modules":{"meteor":{"autoupdate":{"autoupdate_server.js":function module(require,exports,module){

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                  //
// packages/autoupdate/autoupdate_server.js                                                                         //
//                                                                                                                  //
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                    //
!module.wrapAsync(async function (module1, __reifyWaitForDeps__, __reify_async_result__) {
  "use strict";
  try {
    let _objectSpread;
    module1.link("@babel/runtime/helpers/objectSpread2", {
      default(v) {
        _objectSpread = v;
      }
    }, 0);
    module1.export({
      Autoupdate: () => Autoupdate
    });
    let Meteor;
    module1.link("meteor/meteor", {
      Meteor(v) {
        Meteor = v;
      }
    }, 0);
    let ClientVersions;
    module1.link("./client_versions.js", {
      ClientVersions(v) {
        ClientVersions = v;
      }
    }, 1);
    if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();
    const Autoupdate = __meteor_runtime_config__.autoupdate = {
      // Map from client architectures (web.browser, web.browser.legacy,
      // web.cordova) to version fields { version, versionRefreshable,
      // versionNonRefreshable, refreshable } that will be stored in
      // ClientVersions documents (whose IDs are client architectures). This
      // data gets serialized into the boilerplate because it's stored in
      // __meteor_runtime_config__.autoupdate.versions.
      versions: {}
    };
    // Stores acceptable client versions.
    const clientVersions = new ClientVersions();

    // The client hash includes __meteor_runtime_config__, so wait until
    // all packages have loaded and have had a chance to populate the
    // runtime config before using the client hash as our default auto
    // update version id.

    // Note: Tests allow people to override Autoupdate.autoupdateVersion before
    // startup.
    Autoupdate.autoupdateVersion = null;
    Autoupdate.autoupdateVersionRefreshable = null;
    Autoupdate.autoupdateVersionCordova = null;
    Autoupdate.appId = __meteor_runtime_config__.appId = process.env.APP_ID;
    var syncQueue = new Meteor._AsynchronousQueue();
    async function updateVersions(shouldReloadClientProgram) {
      // Step 1: load the current client program on the server
      if (shouldReloadClientProgram) {
        await WebAppInternals.reloadClientPrograms();
      }
      const {
        // If the AUTOUPDATE_VERSION environment variable is defined, it takes
        // precedence, but Autoupdate.autoupdateVersion is still supported as
        // a fallback. In most cases neither of these values will be defined.
        AUTOUPDATE_VERSION = Autoupdate.autoupdateVersion
      } = process.env;

      // Step 2: update __meteor_runtime_config__.autoupdate.versions.
      const clientArchs = Object.keys(WebApp.clientPrograms);
      clientArchs.forEach(arch => {
        Autoupdate.versions[arch] = {
          version: AUTOUPDATE_VERSION || WebApp.calculateClientHash(arch),
          versionRefreshable: AUTOUPDATE_VERSION || WebApp.calculateClientHashRefreshable(arch),
          versionNonRefreshable: AUTOUPDATE_VERSION || WebApp.calculateClientHashNonRefreshable(arch),
          versionReplaceable: AUTOUPDATE_VERSION || WebApp.calculateClientHashReplaceable(arch),
          versionHmr: WebApp.clientPrograms[arch].hmrVersion
        };
      });

      // Step 3: form the new client boilerplate which contains the updated
      // assets and __meteor_runtime_config__.
      if (shouldReloadClientProgram) {
        await WebAppInternals.generateBoilerplate();
      }

      // Step 4: update the ClientVersions collection.
      // We use `onListening` here because we need to use
      // `WebApp.getRefreshableAssets`, which is only set after
      // `WebApp.generateBoilerplate` is called by `main` in webapp.
      WebApp.onListening(() => {
        clientArchs.forEach(arch => {
          const payload = _objectSpread(_objectSpread({}, Autoupdate.versions[arch]), {}, {
            assets: WebApp.getRefreshableAssets(arch)
          });
          clientVersions.set(arch, payload);
        });
      });
    }
    Meteor.publish('meteor_autoupdate_clientVersions', function (appId) {
      // `null` happens when a client doesn't have an appId and passes
      // `undefined` to `Meteor.subscribe`. `undefined` is translated to
      // `null` as JSON doesn't have `undefined.
      check(appId, Match.OneOf(String, undefined, null));

      // Don't notify clients using wrong appId such as mobile apps built with a
      // different server but pointing at the same local url
      if (Autoupdate.appId && appId && Autoupdate.appId !== appId) return [];

      // Random value to delay the updates for 2-10 minutes
      const randomInterval = Meteor.isProduction ? (Math.floor(Math.random() * 8) + 2) * 1000 * 60 : 0;
      const stop = clientVersions.watch((version, isNew) => {
        setTimeout(() => {
          (isNew ? this.added : this.changed).call(this, 'meteor_autoupdate_clientVersions', version._id, version);
        }, randomInterval);
      });
      this.onStop(() => stop());
      this.ready();
    }, {
      is_auto: true
    });
    Meteor.startup(async function () {
      await updateVersions(false);

      // Force any connected clients that are still looking for these older
      // document IDs to reload.
      ['version', 'version-refreshable', 'version-cordova'].forEach(_id => {
        clientVersions.set(_id, {
          version: 'outdated'
        });
      });
    });
    function enqueueVersionsRefresh() {
      syncQueue.queueTask(async function () {
        await updateVersions(true);
      });
    }
    const setupListeners = () => {
      let onMessage;
      module1.link("meteor/inter-process-messaging", {
        onMessage(v) {
          onMessage = v;
        }
      }, 2);
      onMessage('client-refresh', enqueueVersionsRefresh);

      // Another way to tell the process to refresh: send SIGHUP signal
      process.on('SIGHUP', Meteor.bindEnvironment(function () {
        enqueueVersionsRefresh();
      }, 'handling SIGHUP signal for refresh'));
    };
    WebApp.onListening(function () {
      Promise.resolve(setupListeners());
    });
    __reify_async_result__();
  } catch (_reifyError) {
    return __reify_async_result__(_reifyError);
  }
  __reify_async_result__()
}, {
  self: this,
  async: false
});
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"client_versions.js":function module(require,exports,module){

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                  //
// packages/autoupdate/client_versions.js                                                                           //
//                                                                                                                  //
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                    //
module.export({ClientVersions:()=>ClientVersions});let _object_spread;module.link("@swc/helpers/_/_object_spread",{_(v){_object_spread=v}},0);let Tracker;module.link('meteor/tracker',{Tracker(v){Tracker=v}},1);

class ClientVersions {
    // Creates a Livedata store for use with `Meteor.connection.registerStore`.
    // After the store is registered, document updates reported by Livedata are
    // merged with the documents in this `ClientVersions` instance.
    createStore() {
        return {
            update: ({ id, msg, fields })=>{
                if (msg === 'added' || msg === 'changed') {
                    this.set(id, fields);
                }
            }
        };
    }
    hasVersions() {
        return this._versions.size > 0;
    }
    get(id) {
        return this._versions.get(id);
    }
    // Adds or updates a version document and invokes registered callbacks for the
    // added/updated document. If a document with the given ID already exists, its
    // fields are merged with `fields`.
    set(id, fields) {
        let version = this._versions.get(id);
        let isNew = false;
        if (version) {
            Object.assign(version, fields);
        } else {
            version = _object_spread({
                _id: id
            }, fields);
            isNew = true;
            this._versions.set(id, version);
        }
        this._watchCallbacks.forEach(({ fn, filter })=>{
            if (!filter || filter === version._id) {
                fn(version, isNew);
            }
        });
    }
    // Registers a callback that will be invoked when a version document is added
    // or changed. Calling the function returned by `watch` removes the callback.
    // If `skipInitial` is true, the callback isn't be invoked for existing
    // documents. If `filter` is set, the callback is only invoked for documents
    // with ID `filter`.
    watch(fn, { skipInitial, filter } = {}) {
        if (!skipInitial) {
            const resolved = Promise.resolve();
            this._versions.forEach((version)=>{
                if (!filter || filter === version._id) {
                    resolved.then(()=>fn(version, true));
                }
            });
        }
        const callback = {
            fn,
            filter
        };
        this._watchCallbacks.add(callback);
        return ()=>this._watchCallbacks.delete(callback);
    }
    // A reactive data source for `Autoupdate.newClientAvailable`.
    newClientAvailable(id, fields, currentVersion) {
        function isNewVersion(version) {
            return version._id === id && fields.some((field)=>version[field] !== currentVersion[field]);
        }
        const dependency = new Tracker.Dependency();
        const version = this.get(id);
        dependency.depend();
        const stop = this.watch((version)=>{
            if (isNewVersion(version)) {
                dependency.changed();
                stop();
            }
        }, {
            skipInitial: true
        });
        return !!version && isNewVersion(version);
    }
    constructor(){
        this._versions = new Map();
        this._watchCallbacks = new Set();
    }
}

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}}}}},{
  "extensions": [
    ".js",
    ".json"
  ]
});


/* Exports */
return {
  export: function () { return {
      Autoupdate: Autoupdate
    };},
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/autoupdate/autoupdate_server.js"
  ],
  mainModulePath: "/node_modules/meteor/autoupdate/autoupdate_server.js"
}});

//# sourceURL=meteor://💻app/packages/autoupdate.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvYXV0b3VwZGF0ZS9hdXRvdXBkYXRlX3NlcnZlci5qcyIsIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvYXV0b3VwZGF0ZS9jbGllbnRfdmVyc2lvbnMuanMiXSwibmFtZXMiOlsiX29iamVjdFNwcmVhZCIsIm1vZHVsZTEiLCJsaW5rIiwiZGVmYXVsdCIsInYiLCJleHBvcnQiLCJBdXRvdXBkYXRlIiwiTWV0ZW9yIiwiQ2xpZW50VmVyc2lvbnMiLCJfX3JlaWZ5V2FpdEZvckRlcHNfXyIsIl9fbWV0ZW9yX3J1bnRpbWVfY29uZmlnX18iLCJhdXRvdXBkYXRlIiwidmVyc2lvbnMiLCJjbGllbnRWZXJzaW9ucyIsImF1dG91cGRhdGVWZXJzaW9uIiwiYXV0b3VwZGF0ZVZlcnNpb25SZWZyZXNoYWJsZSIsImF1dG91cGRhdGVWZXJzaW9uQ29yZG92YSIsImFwcElkIiwicHJvY2VzcyIsImVudiIsIkFQUF9JRCIsInN5bmNRdWV1ZSIsIl9Bc3luY2hyb25vdXNRdWV1ZSIsInVwZGF0ZVZlcnNpb25zIiwic2hvdWxkUmVsb2FkQ2xpZW50UHJvZ3JhbSIsIldlYkFwcEludGVybmFscyIsInJlbG9hZENsaWVudFByb2dyYW1zIiwiQVVUT1VQREFURV9WRVJTSU9OIiwiY2xpZW50QXJjaHMiLCJPYmplY3QiLCJrZXlzIiwiV2ViQXBwIiwiY2xpZW50UHJvZ3JhbXMiLCJmb3JFYWNoIiwiYXJjaCIsInZlcnNpb24iLCJjYWxjdWxhdGVDbGllbnRIYXNoIiwidmVyc2lvblJlZnJlc2hhYmxlIiwiY2FsY3VsYXRlQ2xpZW50SGFzaFJlZnJlc2hhYmxlIiwidmVyc2lvbk5vblJlZnJlc2hhYmxlIiwiY2FsY3VsYXRlQ2xpZW50SGFzaE5vblJlZnJlc2hhYmxlIiwidmVyc2lvblJlcGxhY2VhYmxlIiwiY2FsY3VsYXRlQ2xpZW50SGFzaFJlcGxhY2VhYmxlIiwidmVyc2lvbkhtciIsImhtclZlcnNpb24iLCJnZW5lcmF0ZUJvaWxlcnBsYXRlIiwib25MaXN0ZW5pbmciLCJwYXlsb2FkIiwiYXNzZXRzIiwiZ2V0UmVmcmVzaGFibGVBc3NldHMiLCJzZXQiLCJwdWJsaXNoIiwiY2hlY2siLCJNYXRjaCIsIk9uZU9mIiwiU3RyaW5nIiwidW5kZWZpbmVkIiwicmFuZG9tSW50ZXJ2YWwiLCJpc1Byb2R1Y3Rpb24iLCJNYXRoIiwiZmxvb3IiLCJyYW5kb20iLCJzdG9wIiwid2F0Y2giLCJpc05ldyIsInNldFRpbWVvdXQiLCJhZGRlZCIsImNoYW5nZWQiLCJjYWxsIiwiX2lkIiwib25TdG9wIiwicmVhZHkiLCJpc19hdXRvIiwic3RhcnR1cCIsImVucXVldWVWZXJzaW9uc1JlZnJlc2giLCJxdWV1ZVRhc2siLCJzZXR1cExpc3RlbmVycyIsIm9uTWVzc2FnZSIsIm9uIiwiYmluZEVudmlyb25tZW50IiwiUHJvbWlzZSIsInJlc29sdmUiLCJfX3JlaWZ5X2FzeW5jX3Jlc3VsdF9fIiwiX3JlaWZ5RXJyb3IiLCJzZWxmIiwiYXN5bmMiLCJjcmVhdGVTdG9yZSIsInVwZGF0ZSIsImlkIiwibXNnIiwiZmllbGRzIiwiaGFzVmVyc2lvbnMiLCJfdmVyc2lvbnMiLCJzaXplIiwiZ2V0IiwiYXNzaWduIiwiX3dhdGNoQ2FsbGJhY2tzIiwiZm4iLCJmaWx0ZXIiLCJza2lwSW5pdGlhbCIsInJlc29sdmVkIiwidGhlbiIsImNhbGxiYWNrIiwiYWRkIiwiZGVsZXRlIiwibmV3Q2xpZW50QXZhaWxhYmxlIiwiY3VycmVudFZlcnNpb24iLCJpc05ld1ZlcnNpb24iLCJzb21lIiwiZmllbGQiLCJkZXBlbmRlbmN5IiwiVHJhY2tlciIsIkRlcGVuZGVuY3kiLCJkZXBlbmQiLCJNYXAiLCJTZXQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztJQUFBLElBQUlBLGFBQWE7SUFBQ0MsT0FBTyxDQUFDQyxJQUFJLENBQUMsc0NBQXNDLEVBQUM7TUFBQ0MsT0FBT0EsQ0FBQ0MsQ0FBQyxFQUFDO1FBQUNKLGFBQWEsR0FBQ0ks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SUFBSXdFLGFBQWF4RSxVQUFVO2dCQUMxQjJFLFdBQVczQyxPQUFPO2dCQUNsQkw7WUFDRDtRQUNELEdBQ0E7WUFBRXFDLGFBQWE7UUFBSztRQUdyQixPQUFPLENBQUMsQ0FBQ2hFLFdBQVd3RSxhQUFheEU7SUFDbEM7SUFoR0EsYUFBYztRQUNiLElBQUksQ0FBQ3lELFNBQVMsR0FBRyxJQUFJc0I7UUFDckIsSUFBSSxDQUFDbEIsZUFBZSxHQUFHLElBQUltQjtJQUM1QjtBQThGRCIsImZpbGUiOiIvcGFja2FnZXMvYXV0b3VwZGF0ZS5qcyIsInNvdXJjZXNDb250ZW50IjpbIi8vIFB1Ymxpc2ggdGhlIGN1cnJlbnQgY2xpZW50IHZlcnNpb25zIGZvciBlYWNoIGNsaWVudCBhcmNoaXRlY3R1cmVcbi8vICh3ZWIuYnJvd3Nlciwgd2ViLmJyb3dzZXIubGVnYWN5LCB3ZWIuY29yZG92YSkuIFdoZW4gYSBjbGllbnQgb2JzZXJ2ZXNcbi8vIGEgY2hhbmdlIGluIHRoZSB2ZXJzaW9ucyBhc3NvY2lhdGVkIHdpdGggaXRzIGNsaWVudCBhcmNoaXRlY3R1cmUsXG4vLyBpdCB3aWxsIHJlZnJlc2ggaXRzZWxmLCBlaXRoZXIgYnkgc3dhcHBpbmcgb3V0IENTUyBhc3NldHMgb3IgYnlcbi8vIHJlbG9hZGluZyB0aGUgcGFnZS4gQ2hhbmdlcyB0byB0aGUgcmVwbGFjZWFibGUgdmVyc2lvbiBhcmUgaWdub3JlZFxuLy8gYW5kIGhhbmRsZWQgYnkgdGhlIGhvdC1tb2R1bGUtcmVwbGFjZW1lbnQgcGFja2FnZS5cbi8vXG4vLyBUaGVyZSBhcmUgZm91ciB2ZXJzaW9ucyBmb3IgYW55IGdpdmVuIGNsaWVudCBhcmNoaXRlY3R1cmU6IGB2ZXJzaW9uYCxcbi8vIGB2ZXJzaW9uUmVmcmVzaGFibGVgLCBgdmVyc2lvbk5vblJlZnJlc2hhYmxlYCwgYW5kXG4vLyBgdmVyc2lvblJlcGxhY2VhYmxlYC4gVGhlIHJlZnJlc2hhYmxlIHZlcnNpb24gaXMgYSBoYXNoIG9mIGp1c3QgdGhlXG4vLyBjbGllbnQgcmVzb3VyY2VzIHRoYXQgYXJlIHJlZnJlc2hhYmxlLCBzdWNoIGFzIENTUy4gVGhlIHJlcGxhY2VhYmxlXG4vLyB2ZXJzaW9uIGlzIGEgaGFzaCBvZiBmaWxlcyB0aGF0IGNhbiBiZSB1cGRhdGVkIHdpdGggSE1SLiBUaGVcbi8vIG5vbi1yZWZyZXNoYWJsZSB2ZXJzaW9uIGlzIGEgaGFzaCBvZiB0aGUgcmVzdCBvZiB0aGUgY2xpZW50IGFzc2V0cyxcbi8vIGV4Y2x1ZGluZyB0aGUgcmVmcmVzaGFibGUgb25lczogSFRNTCwgSlMgdGhhdCBpcyBub3QgcmVwbGFjZWFibGUsIGFuZFxuLy8gc3RhdGljIGZpbGVzIGluIHRoZSBgcHVibGljYCBkaXJlY3RvcnkuIFRoZSBgdmVyc2lvbmAgdmVyc2lvbiBpcyBhXG4vLyBjb21iaW5lZCBoYXNoIG9mIGV2ZXJ5dGhpbmcuXG4vL1xuLy8gSWYgdGhlIGVudmlyb25tZW50IHZhcmlhYmxlIGBBVVRPVVBEQVRFX1ZFUlNJT05gIGlzIHNldCwgaXQgd2lsbCBiZVxuLy8gdXNlZCBpbiBwbGFjZSBvZiBhbGwgY2xpZW50IHZlcnNpb25zLiBZb3UgY2FuIHVzZSB0aGlzIHZhcmlhYmxlIHRvXG4vLyBjb250cm9sIHdoZW4gdGhlIGNsaWVudCByZWxvYWRzLiBGb3IgZXhhbXBsZSwgaWYgeW91IHdhbnQgdG8gZm9yY2UgYVxuLy8gcmVsb2FkIG9ubHkgYWZ0ZXIgbWFqb3IgY2hhbmdlcywgdXNlIGEgY3VzdG9tIEFVVE9VUERBVEVfVkVSU0lPTiBhbmRcbi8vIGNoYW5nZSBpdCBvbmx5IHdoZW4gc29tZXRoaW5nIHdvcnRoIHB1c2hpbmcgdG8gY2xpZW50cyBoYXBwZW5zLlxuLy9cbi8vIFRoZSBzZXJ2ZXIgcHVibGlzaGVzIGEgYG1ldGVvcl9hdXRvdXBkYXRlX2NsaWVudFZlcnNpb25zYCBjb2xsZWN0aW9uLlxuLy8gVGhlIElEIG9mIGVhY2ggZG9jdW1lbnQgaXMgdGhlIGNsaWVudCBhcmNoaXRlY3R1cmUsIGFuZCB0aGUgZmllbGRzIG9mXG4vLyB0aGUgZG9jdW1lbnQgYXJlIHRoZSB2ZXJzaW9ucyBkZXNjcmliZWQgYWJvdmUuXG5cbmltcG9ydCB7IE1ldGVvciB9IGZyb20gJ21ldGVvci9tZXRlb3InO1xuaW1wb3J0IHsgQ2xpZW50VmVyc2lvbnMgfSBmcm9tICcuL2NsaWVudF92ZXJzaW9ucy5qcyc7XG5cbmV4cG9ydCBjb25zdCBBdXRvdXBkYXRlID0gKF9fbWV0ZW9yX3J1bnRpbWVfY29uZmlnX18uYXV0b3VwZGF0ZSA9IHtcblx0Ly8gTWFwIGZyb20gY2xpZW50IGFyY2hpdGVjdHVyZXMgKHdlYi5icm93c2VyLCB3ZWIuYnJvd3Nlci5sZWdhY3ksXG5cdC8vIHdlYi5jb3Jkb3ZhKSB0byB2ZXJzaW9uIGZpZWxkcyB7IHZlcnNpb24sIHZlcnNpb25SZWZyZXNoYWJsZSxcblx0Ly8gdmVyc2lvbk5vblJlZnJlc2hhYmxlLCByZWZyZXNoYWJsZSB9IHRoYXQgd2lsbCBiZSBzdG9yZWQgaW5cblx0Ly8gQ2xpZW50VmVyc2lvbnMgZG9jdW1lbnRzICh3aG9zZSBJRHMgYXJlIGNsaWVudCBhcmNoaXRlY3R1cmVzKS4gVGhpc1xuXHQvLyBkYXRhIGdldHMgc2VyaWFsaXplZCBpbnRvIHRoZSBib2lsZXJwbGF0ZSBiZWNhdXNlIGl0J3Mgc3RvcmVkIGluXG5cdC8vIF9fbWV0ZW9yX3J1bnRpbWVfY29uZmlnX18uYXV0b3VwZGF0ZS52ZXJzaW9ucy5cblx0dmVyc2lvbnM6IHt9LFxufSk7XG5cbi8vIFN0b3JlcyBhY2NlcHRhYmxlIGNsaWVudCB2ZXJzaW9ucy5cbmNvbnN0IGNsaWVudFZlcnNpb25zID0gbmV3IENsaWVudFZlcnNpb25zKCk7XG5cbi8vIFRoZSBjbGllbnQgaGFzaCBpbmNsdWRlcyBfX21ldGVvcl9ydW50aW1lX2NvbmZpZ19fLCBzbyB3YWl0IHVudGlsXG4vLyBhbGwgcGFja2FnZXMgaGF2ZSBsb2FkZWQgYW5kIGhhdmUgaGFkIGEgY2hhbmNlIHRvIHBvcHVsYXRlIHRoZVxuLy8gcnVudGltZSBjb25maWcgYmVmb3JlIHVzaW5nIHRoZSBjbGllbnQgaGFzaCBhcyBvdXIgZGVmYXVsdCBhdXRvXG4vLyB1cGRhdGUgdmVyc2lvbiBpZC5cblxuLy8gTm90ZTogVGVzdHMgYWxsb3cgcGVvcGxlIHRvIG92ZXJyaWRlIEF1dG91cGRhdGUuYXV0b3VwZGF0ZVZlcnNpb24gYmVmb3JlXG4vLyBzdGFydHVwLlxuQXV0b3VwZGF0ZS5hdXRvdXBkYXRlVmVyc2lvbiA9IG51bGw7XG5BdXRvdXBkYXRlLmF1dG91cGRhdGVWZXJzaW9uUmVmcmVzaGFibGUgPSBudWxsO1xuQXV0b3VwZGF0ZS5hdXRvdXBkYXRlVmVyc2lvbkNvcmRvdmEgPSBudWxsO1xuQXV0b3VwZGF0ZS5hcHBJZCA9IF9fbWV0ZW9yX3J1bnRpbWVfY29uZmlnX18uYXBwSWQgPSBwcm9jZXNzLmVudi5BUFBfSUQ7XG5cbnZhciBzeW5jUXVldWUgPSBuZXcgTWV0ZW9yLl9Bc3luY2hyb25vdXNRdWV1ZSgpO1xuXG5hc3luYyBmdW5jdGlvbiB1cGRhdGVWZXJzaW9ucyhzaG91bGRSZWxvYWRDbGllbnRQcm9ncmFtKSB7XG5cdC8vIFN0ZXAgMTogbG9hZCB0aGUgY3VycmVudCBjbGllbnQgcHJvZ3JhbSBvbiB0aGUgc2VydmVyXG5cdGlmIChzaG91bGRSZWxvYWRDbGllbnRQcm9ncmFtKSB7XG5cdFx0YXdhaXQgV2ViQXBwSW50ZXJuYWxzLnJlbG9hZENsaWVudFByb2dyYW1zKCk7XG5cdH1cblxuXHRjb25zdCB7XG5cdFx0Ly8gSWYgdGhlIEFVVE9VUERBVEVfVkVSU0lPTiBlbnZpcm9ubWVudCB2YXJpYWJsZSBpcyBkZWZpbmVkLCBpdCB0YWtlc1xuXHRcdC8vIHByZWNlZGVuY2UsIGJ1dCBBdXRvdXBkYXRlLmF1dG91cGRhdGVWZXJzaW9uIGlzIHN0aWxsIHN1cHBvcnRlZCBhc1xuXHRcdC8vIGEgZmFsbGJhY2suIEluIG1vc3QgY2FzZXMgbmVpdGhlciBvZiB0aGVzZSB2YWx1ZXMgd2lsbCBiZSBkZWZpbmVkLlxuXHRcdEFVVE9VUERBVEVfVkVSU0lPTiA9IEF1dG91cGRhdGUuYXV0b3VwZGF0ZVZlcnNpb24sXG5cdH0gPSBwcm9jZXNzLmVudjtcblxuXHQvLyBTdGVwIDI6IHVwZGF0ZSBfX21ldGVvcl9ydW50aW1lX2NvbmZpZ19fLmF1dG91cGRhdGUudmVyc2lvbnMuXG5cdGNvbnN0IGNsaWVudEFyY2hzID0gT2JqZWN0LmtleXMoV2ViQXBwLmNsaWVudFByb2dyYW1zKTtcblx0Y2xpZW50QXJjaHMuZm9yRWFjaCgoYXJjaCkgPT4ge1xuXHRcdEF1dG91cGRhdGUudmVyc2lvbnNbYXJjaF0gPSB7XG5cdFx0XHR2ZXJzaW9uOiBBVVRPVVBEQVRFX1ZFUlNJT04gfHwgV2ViQXBwLmNhbGN1bGF0ZUNsaWVudEhhc2goYXJjaCksXG5cdFx0XHR2ZXJzaW9uUmVmcmVzaGFibGU6IEFVVE9VUERBVEVfVkVSU0lPTiB8fCBXZWJBcHAuY2FsY3VsYXRlQ2xpZW50SGFzaFJlZnJlc2hhYmxlKGFyY2gpLFxuXHRcdFx0dmVyc2lvbk5vblJlZnJlc2hhYmxlOiBBVVRPVVBEQVRFX1ZFUlNJT04gfHwgV2ViQXBwLmNhbGN1bGF0ZUNsaWVudEhhc2hOb25SZWZyZXNoYWJsZShhcmNoKSxcblx0XHRcdHZlcnNpb25SZXBsYWNlYWJsZTogQVVUT1VQREFURV9WRVJTSU9OIHx8IFdlYkFwcC5jYWxjdWxhdGVDbGllbnRIYXNoUmVwbGFjZWFibGUoYXJjaCksXG5cdFx0XHR2ZXJzaW9uSG1yOiBXZWJBcHAuY2xpZW50UHJvZ3JhbXNbYXJjaF0uaG1yVmVyc2lvbixcblx0XHR9O1xuXHR9KTtcblxuXHQvLyBTdGVwIDM6IGZvcm0gdGhlIG5ldyBjbGllbnQgYm9pbGVycGxhdGUgd2hpY2ggY29udGFpbnMgdGhlIHVwZGF0ZWRcblx0Ly8gYXNzZXRzIGFuZCBfX21ldGVvcl9ydW50aW1lX2NvbmZpZ19fLlxuXHRpZiAoc2hvdWxkUmVsb2FkQ2xpZW50UHJvZ3JhbSkge1xuXHRcdGF3YWl0IFdlYkFwcEludGVybmFscy5nZW5lcmF0ZUJvaWxlcnBsYXRlKCk7XG5cdH1cblxuXHQvLyBTdGVwIDQ6IHVwZGF0ZSB0aGUgQ2xpZW50VmVyc2lvbnMgY29sbGVjdGlvbi5cblx0Ly8gV2UgdXNlIGBvbkxpc3RlbmluZ2AgaGVyZSBiZWNhdXNlIHdlIG5lZWQgdG8gdXNlXG5cdC8vIGBXZWJBcHAuZ2V0UmVmcmVzaGFibGVBc3NldHNgLCB3aGljaCBpcyBvbmx5IHNldCBhZnRlclxuXHQvLyBgV2ViQXBwLmdlbmVyYXRlQm9pbGVycGxhdGVgIGlzIGNhbGxlZCBieSBgbWFpbmAgaW4gd2ViYXBwLlxuXHRXZWJBcHAub25MaXN0ZW5pbmcoKCkgPT4ge1xuXHRcdGNsaWVudEFyY2hzLmZvckVhY2goKGFyY2gpID0+IHtcblx0XHRcdGNvbnN0IHBheWxvYWQgPSB7XG5cdFx0XHRcdC4uLkF1dG91cGRhdGUudmVyc2lvbnNbYXJjaF0sXG5cdFx0XHRcdGFzc2V0czogV2ViQXBwLmdldFJlZnJlc2hhYmxlQXNzZXRzKGFyY2gpLFxuXHRcdFx0fTtcblxuXHRcdFx0Y2xpZW50VmVyc2lvbnMuc2V0KGFyY2gsIHBheWxvYWQpO1xuXHRcdH0pO1xuXHR9KTtcbn1cblxuTWV0ZW9yLnB1Ymxpc2goXG5cdCdtZXRlb3JfYXV0b3VwZGF0ZV9jbGllbnRWZXJzaW9ucycsXG5cdGZ1bmN0aW9uIChhcHBJZCkge1xuXHRcdC8vIGBudWxsYCBoYXBwZW5zIHdoZW4gYSBjbGllbnQgZG9lc24ndCBoYXZlIGFuIGFwcElkIGFuZCBwYXNzZXNcblx0XHQvLyBgdW5kZWZpbmVkYCB0byBgTWV0ZW9yLnN1YnNjcmliZWAuIGB1bmRlZmluZWRgIGlzIHRyYW5zbGF0ZWQgdG9cblx0XHQvLyBgbnVsbGAgYXMgSlNPTiBkb2Vzbid0IGhhdmUgYHVuZGVmaW5lZC5cblx0XHRjaGVjayhhcHBJZCwgTWF0Y2guT25lT2YoU3RyaW5nLCB1bmRlZmluZWQsIG51bGwpKTtcblxuXHRcdC8vIERvbid0IG5vdGlmeSBjbGllbnRzIHVzaW5nIHdyb25nIGFwcElkIHN1Y2ggYXMgbW9iaWxlIGFwcHMgYnVpbHQgd2l0aCBhXG5cdFx0Ly8gZGlmZmVyZW50IHNlcnZlciBidXQgcG9pbnRpbmcgYXQgdGhlIHNhbWUgbG9jYWwgdXJsXG5cdFx0aWYgKEF1dG91cGRhdGUuYXBwSWQgJiYgYXBwSWQgJiYgQXV0b3VwZGF0ZS5hcHBJZCAhPT0gYXBwSWQpIHJldHVybiBbXTtcblxuXHRcdC8vIFJhbmRvbSB2YWx1ZSB0byBkZWxheSB0aGUgdXBkYXRlcyBmb3IgMi0xMCBtaW51dGVzXG5cdFx0Y29uc3QgcmFuZG9tSW50ZXJ2YWwgPSBNZXRlb3IuaXNQcm9kdWN0aW9uID8gKE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDgpICsgMikgKiAxMDAwICogNjAgOiAwO1xuXG5cdFx0Y29uc3Qgc3RvcCA9IGNsaWVudFZlcnNpb25zLndhdGNoKCh2ZXJzaW9uLCBpc05ldykgPT4ge1xuXHRcdFx0c2V0VGltZW91dCgoKSA9PiB7XG5cdFx0XHRcdChpc05ldyA/IHRoaXMuYWRkZWQgOiB0aGlzLmNoYW5nZWQpLmNhbGwodGhpcywgJ21ldGVvcl9hdXRvdXBkYXRlX2NsaWVudFZlcnNpb25zJywgdmVyc2lvbi5faWQsIHZlcnNpb24pO1xuXHRcdFx0fSwgcmFuZG9tSW50ZXJ2YWwpO1xuXHRcdH0pO1xuXG5cdFx0dGhpcy5vblN0b3AoKCkgPT4gc3RvcCgpKTtcblx0XHR0aGlzLnJlYWR5KCk7XG5cdH0sXG5cdHsgaXNfYXV0bzogdHJ1ZSB9LFxuKTtcblxuTWV0ZW9yLnN0YXJ0dXAoYXN5bmMgZnVuY3Rpb24gKCkge1xuXHRhd2FpdCB1cGRhdGVWZXJzaW9ucyhmYWxzZSk7XG5cblx0Ly8gRm9yY2UgYW55IGNvbm5lY3RlZCBjbGllbnRzIHRoYXQgYXJlIHN0aWxsIGxvb2tpbmcgZm9yIHRoZXNlIG9sZGVyXG5cdC8vIGRvY3VtZW50IElEcyB0byByZWxvYWQuXG5cdFsndmVyc2lvbicsICd2ZXJzaW9uLXJlZnJlc2hhYmxlJywgJ3ZlcnNpb24tY29yZG92YSddLmZvckVhY2goKF9pZCkgPT4ge1xuXHRcdGNsaWVudFZlcnNpb25zLnNldChfaWQsIHtcblx0XHRcdHZlcnNpb246ICdvdXRkYXRlZCcsXG5cdFx0fSk7XG5cdH0pO1xufSk7XG5cbmZ1bmN0aW9uIGVucXVldWVWZXJzaW9uc1JlZnJlc2goKSB7XG5cdHN5bmNRdWV1ZS5xdWV1ZVRhc2soYXN5bmMgZnVuY3Rpb24gKCkge1xuXHRcdGF3YWl0IHVwZGF0ZVZlcnNpb25zKHRydWUpO1xuXHR9KTtcbn1cblxuY29uc3Qgc2V0dXBMaXN0ZW5lcnMgPSAoKSA9PiB7XG5cdC8vIExpc3RlbiBmb3IgbWVzc2FnZXMgcGVydGFpbmluZyB0byB0aGUgY2xpZW50LXJlZnJlc2ggdG9waWMuXG5cdGltcG9ydCB7IG9uTWVzc2FnZSB9IGZyb20gJ21ldGVvci9pbnRlci1wcm9jZXNzLW1lc3NhZ2luZyc7XG5cdG9uTWVzc2FnZSgnY2xpZW50LXJlZnJlc2gnLCBlbnF1ZXVlVmVyc2lvbnNSZWZyZXNoKTtcblxuXHQvLyBBbm90aGVyIHdheSB0byB0ZWxsIHRoZSBwcm9jZXNzIHRvIHJlZnJlc2g6IHNlbmQgU0lHSFVQIHNpZ25hbFxuXHRwcm9jZXNzLm9uKFxuXHRcdCdTSUdIVVAnLFxuXHRcdE1ldGVvci5iaW5kRW52aXJvbm1lbnQoZnVuY3Rpb24gKCkge1xuXHRcdFx0ZW5xdWV1ZVZlcnNpb25zUmVmcmVzaCgpO1xuXHRcdH0sICdoYW5kbGluZyBTSUdIVVAgc2lnbmFsIGZvciByZWZyZXNoJyksXG5cdCk7XG59O1xuXG5XZWJBcHAub25MaXN0ZW5pbmcoZnVuY3Rpb24gKCkge1xuXHRQcm9taXNlLnJlc29sdmUoc2V0dXBMaXN0ZW5lcnMoKSk7XG59KTtcbiIsImltcG9ydCB7IFRyYWNrZXIgfSBmcm9tICdtZXRlb3IvdHJhY2tlcic7XG5cbmV4cG9ydCBjbGFzcyBDbGllbnRWZXJzaW9ucyB7XG5cdGNvbnN0cnVjdG9yKCkge1xuXHRcdHRoaXMuX3ZlcnNpb25zID0gbmV3IE1hcCgpO1xuXHRcdHRoaXMuX3dhdGNoQ2FsbGJhY2tzID0gbmV3IFNldCgpO1xuXHR9XG5cblx0Ly8gQ3JlYXRlcyBhIExpdmVkYXRhIHN0b3JlIGZvciB1c2Ugd2l0aCBgTWV0ZW9yLmNvbm5lY3Rpb24ucmVnaXN0ZXJTdG9yZWAuXG5cdC8vIEFmdGVyIHRoZSBzdG9yZSBpcyByZWdpc3RlcmVkLCBkb2N1bWVudCB1cGRhdGVzIHJlcG9ydGVkIGJ5IExpdmVkYXRhIGFyZVxuXHQvLyBtZXJnZWQgd2l0aCB0aGUgZG9jdW1lbnRzIGluIHRoaXMgYENsaWVudFZlcnNpb25zYCBpbnN0YW5jZS5cblx0Y3JlYXRlU3RvcmUoKSB7XG5cdFx0cmV0dXJuIHtcblx0XHRcdHVwZGF0ZTogKHsgaWQsIG1zZywgZmllbGRzIH0pID0+IHtcblx0XHRcdFx0aWYgKG1zZyA9PT0gJ2FkZGVkJyB8fCBtc2cgPT09ICdjaGFuZ2VkJykge1xuXHRcdFx0XHRcdHRoaXMuc2V0KGlkLCBmaWVsZHMpO1xuXHRcdFx0XHR9XG5cdFx0XHR9LFxuXHRcdH07XG5cdH1cblxuXHRoYXNWZXJzaW9ucygpIHtcblx0XHRyZXR1cm4gdGhpcy5fdmVyc2lvbnMuc2l6ZSA+IDA7XG5cdH1cblxuXHRnZXQoaWQpIHtcblx0XHRyZXR1cm4gdGhpcy5fdmVyc2lvbnMuZ2V0KGlkKTtcblx0fVxuXG5cdC8vIEFkZHMgb3IgdXBkYXRlcyBhIHZlcnNpb24gZG9jdW1lbnQgYW5kIGludm9rZXMgcmVnaXN0ZXJlZCBjYWxsYmFja3MgZm9yIHRoZVxuXHQvLyBhZGRlZC91cGRhdGVkIGRvY3VtZW50LiBJZiBhIGRvY3VtZW50IHdpdGggdGhlIGdpdmVuIElEIGFscmVhZHkgZXhpc3RzLCBpdHNcblx0Ly8gZmllbGRzIGFyZSBtZXJnZWQgd2l0aCBgZmllbGRzYC5cblx0c2V0KGlkLCBmaWVsZHMpIHtcblx0XHRsZXQgdmVyc2lvbiA9IHRoaXMuX3ZlcnNpb25zLmdldChpZCk7XG5cdFx0bGV0IGlzTmV3ID0gZmFsc2U7XG5cblx0XHRpZiAodmVyc2lvbikge1xuXHRcdFx0T2JqZWN0LmFzc2lnbih2ZXJzaW9uLCBmaWVsZHMpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHR2ZXJzaW9uID0ge1xuXHRcdFx0XHRfaWQ6IGlkLFxuXHRcdFx0XHQuLi5maWVsZHMsXG5cdFx0XHR9O1xuXG5cdFx0XHRpc05ldyA9IHRydWU7XG5cdFx0XHR0aGlzLl92ZXJzaW9ucy5zZXQoaWQsIHZlcnNpb24pO1xuXHRcdH1cblxuXHRcdHRoaXMuX3dhdGNoQ2FsbGJhY2tzLmZvckVhY2goKHsgZm4sIGZpbHRlciB9KSA9PiB7XG5cdFx0XHRpZiAoIWZpbHRlciB8fCBmaWx0ZXIgPT09IHZlcnNpb24uX2lkKSB7XG5cdFx0XHRcdGZuKHZlcnNpb24sIGlzTmV3KTtcblx0XHRcdH1cblx0XHR9KTtcblx0fVxuXG5cdC8vIFJlZ2lzdGVycyBhIGNhbGxiYWNrIHRoYXQgd2lsbCBiZSBpbnZva2VkIHdoZW4gYSB2ZXJzaW9uIGRvY3VtZW50IGlzIGFkZGVkXG5cdC8vIG9yIGNoYW5nZWQuIENhbGxpbmcgdGhlIGZ1bmN0aW9uIHJldHVybmVkIGJ5IGB3YXRjaGAgcmVtb3ZlcyB0aGUgY2FsbGJhY2suXG5cdC8vIElmIGBza2lwSW5pdGlhbGAgaXMgdHJ1ZSwgdGhlIGNhbGxiYWNrIGlzbid0IGJlIGludm9rZWQgZm9yIGV4aXN0aW5nXG5cdC8vIGRvY3VtZW50cy4gSWYgYGZpbHRlcmAgaXMgc2V0LCB0aGUgY2FsbGJhY2sgaXMgb25seSBpbnZva2VkIGZvciBkb2N1bWVudHNcblx0Ly8gd2l0aCBJRCBgZmlsdGVyYC5cblx0d2F0Y2goZm4sIHsgc2tpcEluaXRpYWwsIGZpbHRlciB9ID0ge30pIHtcblx0XHRpZiAoIXNraXBJbml0aWFsKSB7XG5cdFx0XHRjb25zdCByZXNvbHZlZCA9IFByb21pc2UucmVzb2x2ZSgpO1xuXG5cdFx0XHR0aGlzLl92ZXJzaW9ucy5mb3JFYWNoKCh2ZXJzaW9uKSA9PiB7XG5cdFx0XHRcdGlmICghZmlsdGVyIHx8IGZpbHRlciA9PT0gdmVyc2lvbi5faWQpIHtcblx0XHRcdFx0XHRyZXNvbHZlZC50aGVuKCgpID0+IGZuKHZlcnNpb24sIHRydWUpKTtcblx0XHRcdFx0fVxuXHRcdFx0fSk7XG5cdFx0fVxuXG5cdFx0Y29uc3QgY2FsbGJhY2sgPSB7IGZuLCBmaWx0ZXIgfTtcblx0XHR0aGlzLl93YXRjaENhbGxiYWNrcy5hZGQoY2FsbGJhY2spO1xuXG5cdFx0cmV0dXJuICgpID0+IHRoaXMuX3dhdGNoQ2FsbGJhY2tzLmRlbGV0ZShjYWxsYmFjayk7XG5cdH1cblxuXHQvLyBBIHJlYWN0aXZlIGRhdGEgc291cmNlIGZvciBgQXV0b3VwZGF0ZS5uZXdDbGllbnRBdmFpbGFibGVgLlxuXHRuZXdDbGllbnRBdmFpbGFibGUoaWQsIGZpZWxkcywgY3VycmVudFZlcnNpb24pIHtcblx0XHRmdW5jdGlvbiBpc05ld1ZlcnNpb24odmVyc2lvbikge1xuXHRcdFx0cmV0dXJuIHZlcnNpb24uX2lkID09PSBpZCAmJiBmaWVsZHMuc29tZSgoZmllbGQpID0+IHZlcnNpb25bZmllbGRdICE9PSBjdXJyZW50VmVyc2lvbltmaWVsZF0pO1xuXHRcdH1cblxuXHRcdGNvbnN0IGRlcGVuZGVuY3kgPSBuZXcgVHJhY2tlci5EZXBlbmRlbmN5KCk7XG5cdFx0Y29uc3QgdmVyc2lvbiA9IHRoaXMuZ2V0KGlkKTtcblxuXHRcdGRlcGVuZGVuY3kuZGVwZW5kKCk7XG5cblx0XHRjb25zdCBzdG9wID0gdGhpcy53YXRjaChcblx0XHRcdCh2ZXJzaW9uKSA9PiB7XG5cdFx0XHRcdGlmIChpc05ld1ZlcnNpb24odmVyc2lvbikpIHtcblx0XHRcdFx0XHRkZXBlbmRlbmN5LmNoYW5nZWQoKTtcblx0XHRcdFx0XHRzdG9wKCk7XG5cdFx0XHRcdH1cblx0XHRcdH0sXG5cdFx0XHR7IHNraXBJbml0aWFsOiB0cnVlIH0sXG5cdFx0KTtcblxuXHRcdHJldHVybiAhIXZlcnNpb24gJiYgaXNOZXdWZXJzaW9uKHZlcnNpb24pO1xuXHR9XG59XG4iXX0=
