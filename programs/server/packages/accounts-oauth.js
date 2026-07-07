Package["core-runtime"].queue("accounts-oauth",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var check = Package.check.check;
var Match = Package.check.Match;
var WebApp = Package.webapp.WebApp;
var WebAppInternals = Package.webapp.WebAppInternals;
var main = Package.webapp.main;
var Accounts = Package['accounts-base'].Accounts;
var ECMAScript = Package.ecmascript.ECMAScript;
var OAuth = Package.oauth.OAuth;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

var require = meteorInstall({"node_modules":{"meteor":{"accounts-oauth":{"oauth_common.js":function module(require,exports,module){

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                    //
// packages/accounts-oauth/oauth_common.js                                                                            //
//                                                                                                                    //
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                      //
let Meteor;module.link('meteor/meteor',{Meteor(v){Meteor=v}},0);
Accounts.oauth = {};
const services = {};
const hasOwn = Object.prototype.hasOwnProperty;
// Helper for registering OAuth based accounts packages.
// On the server, adds an index to the user collection.
Accounts.oauth.registerService = (name)=>{
    if (hasOwn.call(services, name)) throw new Error(`Duplicate service: ${name}`);
    services[name] = true;
    if (Meteor.server) {
        // Accounts.updateOrCreateUserFromExternalService does a lookup by this id,
        // so this should be a unique index. You might want to add indexes for other
        // fields returned by your service (eg services.github.login) but you can do
        // that in your app.
        Meteor.users.createIndexAsync(`services.${name}.id`, {
            unique: true,
            sparse: true
        });
    }
};
// Removes a previously registered service.
// This will disable logging in with this service, and serviceNames() will not
// contain it.
// It's worth noting that already logged in users will remain logged in unless
// you manually expire their sessions.
Accounts.oauth.unregisterService = (name)=>{
    if (!hasOwn.call(services, name)) throw new Error(`Service not found: ${name}`);
    delete services[name];
};
Accounts.oauth.serviceNames = ()=>Object.keys(services);
// loginServiceConfiguration and ConfigError are maintained for backwards compatibility
Meteor.startup(()=>{
    var _Meteor_settings_packages, _Meteor_settings;
    const { ServiceConfiguration } = Package['service-configuration'];
    Accounts.loginServiceConfiguration = ServiceConfiguration.configurations;
    Accounts.ConfigError = ServiceConfiguration.ConfigError;
    const settings = (_Meteor_settings = Meteor.settings) === null || _Meteor_settings === void 0 ? void 0 : (_Meteor_settings_packages = _Meteor_settings.packages) === null || _Meteor_settings_packages === void 0 ? void 0 : _Meteor_settings_packages['accounts-base'];
    if (settings) {
        if (settings.oauthSecretKey) {
            if (!Package['oauth-encryption']) {
                throw new Error('The oauth-encryption package must be loaded to set oauthSecretKey');
            }
            Package['oauth-encryption'].OAuthEncryption.loadKey(settings.oauthSecretKey);
            delete settings.oauthSecretKey;
        }
    }
});

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"oauth_server.js":function module(require,exports,module){

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                    //
// packages/accounts-oauth/oauth_server.js                                                                            //
//                                                                                                                    //
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                      //
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {"use strict"; try {let Meteor;module.link('meteor/meteor',{Meteor(v){Meteor=v}},0);if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
    try {
        var info = gen[key](arg);
        var value = info.value;
    } catch (error) {
        reject(error);
        return;
    }
    if (info.done) {
        resolve(value);
    } else {
        Promise.resolve(value).then(_next, _throw);
    }
}
function _async_to_generator(fn) {
    return function() {
        var self = this, args = arguments;
        return new Promise(function(resolve, reject) {
            var gen = fn.apply(self, args);
            function _next(value) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "next", value);
            }
            function _throw(err) {
                asyncGeneratorStep(gen, resolve, reject, _next, _throw, "throw", err);
            }
            _next(undefined);
        });
    };
}
var _Package_oauthencryption;

// Listen to calls to `login` with an oauth option set. This is where
// users actually get logged in to meteor via oauth.
Accounts.registerLoginHandler((options)=>_async_to_generator(function*() {
        if (!options.oauth) return undefined; // don't handle
        check(options.oauth, {
            credentialToken: String,
            // When an error occurs while retrieving the access token, we store
            // the error in the pending credentials table, with a secret of
            // null. The client can call the login method with a secret of null
            // to retrieve the error.
            credentialSecret: Match.OneOf(null, String)
        });
        const result = yield OAuth.retrieveCredential(options.oauth.credentialToken, options.oauth.credentialSecret);
        if (!result) {
            // OAuth credentialToken is not recognized, which could be either
            // because the popup was closed by the user before completion, or
            // some sort of error where the oauth provider didn't talk to our
            // server correctly and closed the popup somehow.
            //
            // We assume it was user canceled and report it as such, using a
            // numeric code that the client recognizes (XXX this will get
            // replaced by a symbolic error code at some point
            // https://trello.com/c/kMkw800Z/53-official-ddp-specification). This
            // will mask failures where things are misconfigured such that the
            // server doesn't see the request but does close the window. This
            // seems unlikely.
            //
            // XXX we want `type` to be the service name such as "facebook"
            return {
                type: "oauth",
                error: new Meteor.Error(Accounts.LoginCancelledError.numericError, "No matching login attempt found")
            };
        }
        if (result instanceof Error) // We tried to login, but there was a fatal error. Report it back
        // to the user.
        throw result;
        else {
            if (!Accounts.oauth.serviceNames().includes(result.serviceName)) {
                // serviceName was not found in the registered services list.
                // This could happen because the service never registered itself or
                // unregisterService was called on it.
                return {
                    type: "oauth",
                    error: new Meteor.Error(Accounts.LoginCancelledError.numericError, `No registered oauth service found for: ${result.serviceName}`)
                };
            }
            return Accounts.updateOrCreateUserFromExternalService(result.serviceName, result.serviceData, result.options);
        }
    })());
///
/// OAuth Encryption Support
///
const OAuthEncryption = (_Package_oauthencryption = Package["oauth-encryption"]) === null || _Package_oauthencryption === void 0 ? void 0 : _Package_oauthencryption.OAuthEncryption;
const usingOAuthEncryption = ()=>{
    return OAuthEncryption === null || OAuthEncryption === void 0 ? void 0 : OAuthEncryption.keyIsLoaded();
};
// Encrypt unencrypted login service secrets when oauth-encryption is
// added.
//
// XXX For the oauthSecretKey to be available here at startup, the
// developer must call Accounts.config({oauthSecretKey: ...}) at load
// time, instead of in a Meteor.startup block, because the startup
// block in the app code will run after this accounts-base startup
// block.  Perhaps we need a post-startup callback?
Meteor.startup(()=>{
    if (!usingOAuthEncryption()) {
        return;
    }
    const { ServiceConfiguration } = Package['service-configuration'];
    ServiceConfiguration.configurations.find({
        $and: [
            {
                secret: {
                    $exists: true
                }
            },
            {
                "secret.algorithm": {
                    $exists: false
                }
            }
        ]
    }).forEachAsync((config)=>_async_to_generator(function*() {
            yield ServiceConfiguration.configurations.updateAsync(config._id, {
                $set: {
                    secret: OAuthEncryption.seal(config.secret)
                }
            });
        })());
});
//*/
__reifyAsyncResult__();} catch (_reifyError) { __reifyAsyncResult__(_reifyError); }}, { self: this, async: false });
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}}}}},{
  "extensions": [
    ".js",
    ".json"
  ]
});


/* Exports */
return {
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/accounts-oauth/oauth_common.js",
    "/node_modules/meteor/accounts-oauth/oauth_server.js"
  ]
}});

//# sourceURL=meteor://💻app/packages/accounts-oauth.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvYWNjb3VudHMtb2F1dGgvb2F1dGhfY29tbW9uLmpzIiwibWV0ZW9yOi8v8J+Su2FwcC9wYWNrYWdlcy9hY2NvdW50cy1vYXV0aC9vYXV0aF9zZXJ2ZXIuanMiXSwibmFtZXMiOlsiTWV0ZW9yIiwiQWNjb3VudHMiLCJvYXV0aCIsInNlcnZpY2VzIiwiaGFzT3duIiwiT2JqZWN0IiwicHJvdG90eXBlIiwiaGFzT3duUHJvcGVydHkiLCJyZWdpc3RlclNlcnZpY2UiLCJuYW1lIiwiY2FsbCIsIkVycm9yIiwic2VydmVyIiwidXNlcnMiLCJjcmVhdGVJbmRleEFzeW5jIiwidW5pcXVlIiwic3BhcnNlIiwidW5yZWdpc3RlclNlcnZpY2UiLCJzZXJ2aWNlTmFtZXMiLCJrZXlzIiwic3RhcnR1cCIsIlNlcnZpY2VDb25maWd1cmF0aW9uIiwiUGFja2FnZSIsImxvZ2luU2VydmljZUNvbmZpZ3VyYXRpb24iLCJjb25maWd1cmF0aW9ucyIsIkNvbmZpZ0Vycm9yIiwic2V0dGluZ3MiLCJwYWNrYWdlcyIsIm9hdXRoU2VjcmV0S2V5IiwiT0F1dGhFbmNyeXB0aW9uIiwibG9hZEtleSIsInJlZ2lzdGVyTG9naW5IYW5kbGVyIiwib3B0aW9ucyIsInVuZGVmaW5lZCIsImNoZWNrIiwiY3JlZGVudGlhbFRva2VuIiwiU3RyaW5nIiwiY3JlZGVudGlhbFNlY3JldCIsIk1hdGNoIiwiT25lT2YiLCJyZXN1bHQiLCJPQXV0aCIsInJldHJpZXZlQ3JlZGVudGlhbCIsInR5cGUiLCJlcnJvciIsIkxvZ2luQ2FuY2VsbGVkRXJyb3IiLCJudW1lcmljRXJyb3IiLCJpbmNsdWRlcyIsInNlcnZpY2VOYW1lIiwidXBkYXRlT3JDcmVhdGVVc2VyRnJvbUV4dGVybmFsU2VydmljZSIsInNlcnZpY2VEYXRhIiwidXNpbmdPQXV0aEVuY3J5cHRpb24iLCJrZXlJc0xvYWRlZCIsImZpbmQiLCIkYW5kIiwic2VjcmV0IiwiJGV4aXN0cyIsImZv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K0Isd0JBQXdCO1FBQzVCO0lBQ0Y7SUFFQSxNQUFNLEVBQUU5QixvQkFBb0IsRUFBRSxHQUFHQyxPQUFPLENBQUMsd0JBQXdCO0lBRWpFRCxxQkFBcUJHLGNBQWMsQ0FBQzZCLElBQUksQ0FBQztRQUN2Q0MsTUFBTTtZQUFDO2dCQUNMQyxRQUFRO29CQUFFQyxTQUFTO2dCQUFLO1lBQzFCO1lBQUc7Z0JBQ0Qsb0JBQW9CO29CQUFFQSxTQUFTO2dCQUFNO1lBQ3ZDO1NBQUU7SUFDSixHQUFHQyxZQUFZLENBQUMsQ0FBT0M7WUFDckIsTUFBTXJDLHFCQUFxQkcsY0FBYyxDQUFDbUMsV0FBVyxDQUFDRCxPQUFPRSxHQUFHLEVBQUU7Z0JBQ2hFQyxNQUFNO29CQUNKTixRQUFRMUIsZ0JBQWdCaUMsSUFBSSxDQUFDSixPQUFPSCxNQUFNO2dCQUM1QztZQUNGO1FBQ0Y7QUFDRiIsImZpbGUiOiIvcGFja2FnZXMvYWNjb3VudHMtb2F1dGguanMiLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBNZXRlb3IgfSBmcm9tICdtZXRlb3IvbWV0ZW9yJztcblxuQWNjb3VudHMub2F1dGggPSB7fTtcblxuY29uc3Qgc2VydmljZXMgPSB7fTtcbmNvbnN0IGhhc093biA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHk7XG5cbi8vIEhlbHBlciBmb3IgcmVnaXN0ZXJpbmcgT0F1dGggYmFzZWQgYWNjb3VudHMgcGFja2FnZXMuXG4vLyBPbiB0aGUgc2VydmVyLCBhZGRzIGFuIGluZGV4IHRvIHRoZSB1c2VyIGNvbGxlY3Rpb24uXG5BY2NvdW50cy5vYXV0aC5yZWdpc3RlclNlcnZpY2UgPSBuYW1lID0+IHtcbiAgaWYgKGhhc093bi5jYWxsKHNlcnZpY2VzLCBuYW1lKSlcbiAgICB0aHJvdyBuZXcgRXJyb3IoYER1cGxpY2F0ZSBzZXJ2aWNlOiAke25hbWV9YCk7XG4gIHNlcnZpY2VzW25hbWVdID0gdHJ1ZTtcblxuICBpZiAoTWV0ZW9yLnNlcnZlcikge1xuICAgIC8vIEFjY291bnRzLnVwZGF0ZU9yQ3JlYXRlVXNlckZyb21FeHRlcm5hbFNlcnZpY2UgZG9lcyBhIGxvb2t1cCBieSB0aGlzIGlkLFxuICAgIC8vIHNvIHRoaXMgc2hvdWxkIGJlIGEgdW5pcXVlIGluZGV4LiBZb3UgbWlnaHQgd2FudCB0byBhZGQgaW5kZXhlcyBmb3Igb3RoZXJcbiAgICAvLyBmaWVsZHMgcmV0dXJuZWQgYnkgeW91ciBzZXJ2aWNlIChlZyBzZXJ2aWNlcy5naXRodWIubG9naW4pIGJ1dCB5b3UgY2FuIGRvXG4gICAgLy8gdGhhdCBpbiB5b3VyIGFwcC5cbiAgICBNZXRlb3IudXNlcnMuY3JlYXRlSW5kZXhBc3luYyhgc2VydmljZXMuJHtuYW1lfS5pZGAsIHt1bmlxdWU6IHRydWUsIHNwYXJzZTogdHJ1ZX0pO1xuICB9XG59O1xuXG4vLyBSZW1vdmVzIGEgcHJldmlvdXNseSByZWdpc3RlcmVkIHNlcnZpY2UuXG4vLyBUaGlzIHdpbGwgZGlzYWJsZSBsb2dnaW5nIGluIHdpdGggdGhpcyBzZXJ2aWNlLCBhbmQgc2VydmljZU5hbWVzKCkgd2lsbCBub3Rcbi8vIGNvbnRhaW4gaXQuXG4vLyBJdCdzIHdvcnRoIG5vdGluZyB0aGF0IGFscmVhZHkgbG9nZ2VkIGluIHVzZXJzIHdpbGwgcmVtYWluIGxvZ2dlZCBpbiB1bmxlc3Ncbi8vIHlvdSBtYW51YWxseSBleHBpcmUgdGhlaXIgc2Vzc2lvbnMuXG5BY2NvdW50cy5vYXV0aC51bnJlZ2lzdGVyU2VydmljZSA9IG5hbWUgPT4ge1xuICBpZiAoIWhhc093bi5jYWxsKHNlcnZpY2VzLCBuYW1lKSlcbiAgICB0aHJvdyBuZXcgRXJyb3IoYFNlcnZpY2Ugbm90IGZvdW5kOiAke25hbWV9YCk7XG4gIGRlbGV0ZSBzZXJ2aWNlc1tuYW1lXTtcbn07XG5cbkFjY291bnRzLm9hdXRoLnNlcnZpY2VOYW1lcyA9ICgpID0+IE9iamVjdC5rZXlzKHNlcnZpY2VzKTtcblxuLy8gbG9naW5TZXJ2aWNlQ29uZmlndXJhdGlvbiBhbmQgQ29uZmlnRXJyb3IgYXJlIG1haW50YWluZWQgZm9yIGJhY2t3YXJkcyBjb21wYXRpYmlsaXR5XG5NZXRlb3Iuc3RhcnR1cCgoKSA9PiB7XG4gIGNvbnN0IHsgU2VydmljZUNvbmZpZ3VyYXRpb24gfSA9IFBhY2thZ2VbJ3NlcnZpY2UtY29uZmlndXJhdGlvbiddO1xuICBBY2NvdW50cy5sb2dpblNlcnZpY2VDb25maWd1cmF0aW9uID0gU2VydmljZUNvbmZpZ3VyYXRpb24uY29uZmlndXJhdGlvbnM7XG4gIEFjY291bnRzLkNvbmZpZ0Vycm9yID0gU2VydmljZUNvbmZpZ3VyYXRpb24uQ29uZmlnRXJyb3I7XG5cbiAgY29uc3Qgc2V0dGluZ3MgPSBNZXRlb3Iuc2V0dGluZ3M/LnBhY2thZ2VzPy5bJ2FjY291bnRzLWJhc2UnXTtcbiAgaWYgKHNldHRpbmdzKSB7XG4gICAgaWYgKHNldHRpbmdzLm9hdXRoU2VjcmV0S2V5KSB7XG4gICAgICBpZiAoIVBhY2thZ2VbJ29hdXRoLWVuY3J5cHRpb24nXSkge1xuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoXG4gICAgICAgICAgJ1RoZSBvYXV0aC1lbmNyeXB0aW9uIHBhY2thZ2UgbXVzdCBiZSBsb2FkZWQgdG8gc2V0IG9hdXRoU2VjcmV0S2V5J1xuICAgICAgICApO1xuICAgICAgfVxuICAgICAgUGFja2FnZVsnb2F1dGgtZW5jcnlwdGlvbiddLk9BdXRoRW5jcnlwdGlvbi5sb2FkS2V5KFxuICAgICAgICBzZXR0aW5ncy5vYXV0aFNlY3JldEtleVxuICAgICAgKTtcbiAgICAgIGRlbGV0ZSBzZXR0aW5ncy5vYXV0aFNlY3JldEtleTtcbiAgICB9XG4gIH1cbn0pO1xuIiwiaW1wb3J0IHsgTWV0ZW9yIH0gZnJvbSAnbWV0ZW9yL21ldGVvcic7XG5cbi8vIExpc3RlbiB0byBjYWxscyB0byBgbG9naW5gIHdpdGggYW4gb2F1dGggb3B0aW9uIHNldC4gVGhpcyBpcyB3aGVyZVxuLy8gdXNlcnMgYWN0dWFsbHkgZ2V0IGxvZ2dlZCBpbiB0byBtZXRlb3IgdmlhIG9hdXRoLlxuQWNjb3VudHMucmVnaXN0ZXJMb2dpbkhhbmRsZXIoYXN5bmMgb3B0aW9ucyA9PiB7XG4gIGlmICghb3B0aW9ucy5vYXV0aClcbiAgICByZXR1cm4gdW5kZWZpbmVkOyAvLyBkb24ndCBoYW5kbGVcblxuICBjaGVjayhvcHRpb25zLm9hdXRoLCB7XG4gICAgY3JlZGVudGlhbFRva2VuOiBTdHJpbmcsXG4gICAgLy8gV2hlbiBhbiBlcnJvciBvY2N1cnMgd2hpbGUgcmV0cmlldmluZyB0aGUgYWNjZXNzIHRva2VuLCB3ZSBzdG9yZVxuICAgIC8vIHRoZSBlcnJvciBpbiB0aGUgcGVuZGluZyBjcmVkZW50aWFscyB0YWJsZSwgd2l0aCBhIHNlY3JldCBvZlxuICAgIC8vIG51bGwuIFRoZSBjbGllbnQgY2FuIGNhbGwgdGhlIGxvZ2luIG1ldGhvZCB3aXRoIGEgc2VjcmV0IG9mIG51bGxcbiAgICAvLyB0byByZXRyaWV2ZSB0aGUgZXJyb3IuXG4gICAgY3JlZGVudGlhbFNlY3JldDogTWF0Y2guT25lT2YobnVsbCwgU3RyaW5nKVxuICB9KTtcblxuICBjb25zdCByZXN1bHQgPSBhd2FpdCBPQXV0aC5yZXRyaWV2ZUNyZWRlbnRpYWwob3B0aW9ucy5vYXV0aC5jcmVkZW50aWFsVG9rZW4sXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgb3B0aW9ucy5vYXV0aC5jcmVkZW50aWFsU2VjcmV0KTtcblxuICBpZiAoIXJlc3VsdCkge1xuICAgIC8vIE9BdXRoIGNyZWRlbnRpYWxUb2tlbiBpcyBub3QgcmVjb2duaXplZCwgd2hpY2ggY291bGQgYmUgZWl0aGVyXG4gICAgLy8gYmVjYXVzZSB0aGUgcG9wdXAgd2FzIGNsb3NlZCBieSB0aGUgdXNlciBiZWZvcmUgY29tcGxldGlvbiwgb3JcbiAgICAvLyBzb21lIHNvcnQgb2YgZXJyb3Igd2hlcmUgdGhlIG9hdXRoIHByb3ZpZGVyIGRpZG4ndCB0YWxrIHRvIG91clxuICAgIC8vIHNlcnZlciBjb3JyZWN0bHkgYW5kIGNsb3NlZCB0aGUgcG9wdXAgc29tZWhvdy5cbiAgICAvL1xuICAgIC8vIFdlIGFzc3VtZSBpdCB3YXMgdXNlciBjYW5jZWxlZCBhbmQgcmVwb3J0IGl0IGFzIHN1Y2gsIHVzaW5nIGFcbiAgICAvLyBudW1lcmljIGNvZGUgdGhhdCB0aGUgY2xpZW50IHJlY29nbml6ZXMgKFhYWCB0aGlzIHdpbGwgZ2V0XG4gICAgLy8gcmVwbGFjZWQgYnkgYSBzeW1ib2xpYyBlcnJvciBjb2RlIGF0IHNvbWUgcG9pbnRcbiAgICAvLyBodHRwczovL3RyZWxsby5jb20vYy9rTWt3ODAwWi81My1vZmZpY2lhbC1kZHAtc3BlY2lmaWNhdGlvbikuIFRoaXNcbiAgICAvLyB3aWxsIG1hc2sgZmFpbHVyZXMgd2hlcmUgdGhpbmdzIGFyZSBtaXNjb25maWd1cmVkIHN1Y2ggdGhhdCB0aGVcbiAgICAvLyBzZXJ2ZXIgZG9lc24ndCBzZWUgdGhlIHJlcXVlc3QgYnV0IGRvZXMgY2xvc2UgdGhlIHdpbmRvdy4gVGhpc1xuICAgIC8vIHNlZW1zIHVubGlrZWx5LlxuICAgIC8vXG4gICAgLy8gWFhYIHdlIHdhbnQgYHR5cGVgIHRvIGJlIHRoZSBzZXJ2aWNlIG5hbWUgc3VjaCBhcyBcImZhY2Vib29rXCJcbiAgICByZXR1cm4geyB0eXBlOiBcIm9hdXRoXCIsXG4gICAgICAgICAgICAgZXJyb3I6IG5ldyBNZXRlb3IuRXJyb3IoXG4gICAgICAgICAgICAgICBBY2NvdW50cy5Mb2dpbkNhbmNlbGxlZEVycm9yLm51bWVyaWNFcnJvcixcbiAgICAgICAgICAgICAgIFwiTm8gbWF0Y2hpbmcgbG9naW4gYXR0ZW1wdCBmb3VuZFwiKSB9O1xuICB9XG5cbiAgaWYgKHJlc3VsdCBpbnN0YW5jZW9mIEVycm9yKVxuICAgIC8vIFdlIHRyaWVkIHRvIGxvZ2luLCBidXQgdGhlcmUgd2FzIGEgZmF0YWwgZXJyb3IuIFJlcG9ydCBpdCBiYWNrXG4gICAgLy8gdG8gdGhlIHVzZXIuXG4gICAgdGhyb3cgcmVzdWx0O1xuICBlbHNlIHtcbiAgICBpZiAoISBBY2NvdW50cy5vYXV0aC5zZXJ2aWNlTmFtZXMoKS5pbmNsdWRlcyhyZXN1bHQuc2VydmljZU5hbWUpKSB7XG4gICAgICAvLyBzZXJ2aWNlTmFtZSB3YXMgbm90IGZvdW5kIGluIHRoZSByZWdpc3RlcmVkIHNlcnZpY2VzIGxpc3QuXG4gICAgICAvLyBUaGlzIGNvdWxkIGhhcHBlbiBiZWNhdXNlIHRoZSBzZXJ2aWNlIG5ldmVyIHJlZ2lzdGVyZWQgaXRzZWxmIG9yXG4gICAgICAvLyB1bnJlZ2lzdGVyU2VydmljZSB3YXMgY2FsbGVkIG9uIGl0LlxuICAgICAgcmV0dXJuIHsgdHlwZTogXCJvYXV0aFwiLFxuICAgICAgICAgICAgICAgZXJyb3I6IG5ldyBNZXRlb3IuRXJyb3IoXG4gICAgICAgICAgICAgICAgIEFjY291bnRzLkxvZ2luQ2FuY2VsbGVkRXJyb3IubnVtZXJpY0Vycm9yLFxuICAgICAgICAgICAgICAgICBgTm8gcmVnaXN0ZXJlZCBvYXV0aCBzZXJ2aWNlIGZvdW5kIGZvcjogJHtyZXN1bHQuc2VydmljZU5hbWV9YCkgfTtcblxuICAgIH1cbiAgICByZXR1cm4gQWNjb3VudHMudXBkYXRlT3JDcmVhdGVVc2VyRnJvbUV4dGVybmFsU2VydmljZShyZXN1bHQuc2VydmljZU5hbWUsIHJlc3VsdC5zZXJ2aWNlRGF0YSwgcmVzdWx0Lm9wdGlvbnMpO1xuICB9XG59KTtcblxuLy8vXG4vLy8gT0F1dGggRW5jcnlwdGlvbiBTdXBwb3J0XG4vLy9cblxuY29uc3QgT0F1dGhFbmNyeXB0aW9uID0gUGFja2FnZVtcIm9hdXRoLWVuY3J5cHRpb25cIl0/Lk9BdXRoRW5jcnlwdGlvbjtcblxuY29uc3QgdXNpbmdPQXV0aEVuY3J5cHRpb24gPSAoKSA9PiB7XG4gIHJldHVybiBPQXV0aEVuY3J5cHRpb24/LmtleUlzTG9hZGVkKCk7XG59O1xuXG4vLyBFbmNyeXB0IHVuZW5jcnlwdGVkIGxvZ2luIHNlcnZpY2Ugc2VjcmV0cyB3aGVuIG9hdXRoLWVuY3J5cHRpb24gaXNcbi8vIGFkZGVkLlxuLy9cbi8vIFhYWCBGb3IgdGhlIG9hdXRoU2VjcmV0S2V5IHRvIGJlIGF2YWlsYWJsZSBoZXJlIGF0IHN0YXJ0dXAsIHRoZVxuLy8gZGV2ZWxvcGVyIG11c3QgY2FsbCBBY2NvdW50cy5jb25maWcoe29hdXRoU2VjcmV0S2V5OiAuLi59KSBhdCBsb2FkXG4vLyB0aW1lLCBpbnN0ZWFkIG9mIGluIGEgTWV0ZW9yLnN0YXJ0dXAgYmxvY2ssIGJlY2F1c2UgdGhlIHN0YXJ0dXBcbi8vIGJsb2NrIGluIHRoZSBhcHAgY29kZSB3aWxsIHJ1biBhZnRlciB0aGlzIGFjY291bnRzLWJhc2Ugc3RhcnR1cFxuLy8gYmxvY2suICBQZXJoYXBzIHdlIG5lZWQgYSBwb3N0LXN0YXJ0dXAgY2FsbGJhY2s/XG5cbk1ldGVvci5zdGFydHVwKCgpID0+IHtcbiAgaWYgKCEgdXNpbmdPQXV0aEVuY3J5cHRpb24oKSkge1xuICAgIHJldHVybjtcbiAgfVxuXG4gIGNvbnN0IHsgU2VydmljZUNvbmZpZ3VyYXRpb24gfSA9IFBhY2thZ2VbJ3NlcnZpY2UtY29uZmlndXJhdGlvbiddO1xuXG4gIFNlcnZpY2VDb25maWd1cmF0aW9uLmNvbmZpZ3VyYXRpb25zLmZpbmQoe1xuICAgICRhbmQ6IFt7XG4gICAgICBzZWNyZXQ6IHsgJGV4aXN0czogdHJ1ZSB9XG4gICAgfSwge1xuICAgICAgXCJzZWNyZXQuYWxnb3JpdGhtXCI6IHsgJGV4aXN0czogZmFsc2UgfVxuICAgIH1dXG4gIH0pLmZvckVhY2hBc3luYyhhc3luYyAoY29uZmlnKSA9PiB7XG4gICAgYXdhaXQgU2VydmljZUNvbmZpZ3VyYXRpb24uY29uZmlndXJhdGlvbnMudXBkYXRlQXN5bmMoY29uZmlnLl9pZCwge1xuICAgICAgJHNldDoge1xuICAgICAgICBzZWNyZXQ6IE9BdXRoRW5jcnlwdGlvbi5zZWFsKGNvbmZpZy5zZWNyZXQpXG4gICAgICB9XG4gICAgfSk7XG4gIH0pO1xufSk7XG4iXX0=
