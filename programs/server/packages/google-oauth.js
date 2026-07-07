Package["core-runtime"].queue("google-oauth",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var ECMAScript = Package.ecmascript.ECMAScript;
var OAuth = Package.oauth.OAuth;
var fetch = Package.fetch.fetch;
var ServiceConfiguration = Package['service-configuration'].ServiceConfiguration;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

/* Package-scope variables */
var Google;

var require = meteorInstall({"node_modules":{"meteor":{"google-oauth":{"google_server.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// packages/google-oauth/google_server.js                                                                            //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {"use strict"; try {let Google;module.link('./namespace.js',{default(v){Google=v}},0);let Accounts;module.link('meteor/accounts-base',{Accounts(v){Accounts=v}},1);let fetch;module.link('meteor/fetch',{fetch(v){fetch=v}},2);if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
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
function _define_property(obj, key, value) {
    if (key in obj) {
        Object.defineProperty(obj, key, {
            value: value,
            enumerable: true,
            configurable: true,
            writable: true
        });
    } else {
        obj[key] = value;
    }
    return obj;
}
function _object_spread(target) {
    for(var i = 1; i < arguments.length; i++){
        var source = arguments[i] != null ? arguments[i] : {};
        var ownKeys = Object.keys(source);
        if (typeof Object.getOwnPropertySymbols === "function") {
            ownKeys = ownKeys.concat(Object.getOwnPropertySymbols(source).filter(function(sym) {
                return Object.getOwnPropertyDescriptor(source, sym).enumerable;
            }));
        }
        ownKeys.forEach(function(key) {
            _define_property(target, key, source[key]);
        });
    }
    return target;
}



const hasOwn = Object.prototype.hasOwnProperty;
// https://developers.google.com/accounts/docs/OAuth2Login#userinfocall
Google.whitelistedFields = [
    'id',
    'email',
    'verified_email',
    'name',
    'given_name',
    'family_name',
    'picture',
    'locale',
    'timezone',
    'gender'
];
const getServiceDataFromTokens = (tokens, callback)=>_async_to_generator(function*() {
        const { accessToken, idToken } = tokens;
        const scopes = yield getScopes(accessToken).catch((err)=>{
            const error = Object.assign(new Error(`Failed to fetch tokeninfo from Google. ${err.message}`), {
                response: err.response
            });
            callback && callback(error);
            throw error;
        });
        let identity = yield getIdentity(accessToken).catch((err)=>{
            const error = Object.assign(new Error(`Failed to fetch identity from Google. ${err.message}`), {
                response: err.response
            });
            callback && callback(error);
            throw error;
        });
        const serviceData = {
            accessToken,
            idToken,
            scope: scopes
        };
        if (hasOwn.call(tokens, 'expiresIn')) {
            serviceData.expiresAt = Date.now() + 1000 * parseInt(tokens.expiresIn, 10);
        }
        const fields = Object.create(null);
        Google.whitelistedFields.forEach(function(name) {
            if (hasOwn.call(identity, name)) {
                fields[name] = identity[name];
            }
        });
        Object.assign(serviceData, fields);
        // only set the token in serviceData if it's there. this ensures
        // that we don't lose old ones (since we only get this on the first
        // log in attempt)
        if (tokens.refreshToken) {
            serviceData.refreshToken = tokens.refreshToken;
        }
        const returnValue = {
            serviceData,
            options: {
                profile: {
                    name: identity.name
                }
            }
        };
        callback && callback(undefined, returnValue);
        return returnValue;
    })();
Accounts.registerLoginHandler((request)=>_async_to_generator(function*() {
        if (request.googleSignIn !== true) {
            return;
        }
        const tokens = {
            accessToken: request.accessToken,
            refreshToken: request.refreshToken,
            idToken: request.idToken
        };
        if (request.serverAuthCode) {
            Object.assign(tokens, (yield getTokens({
                code: request.serverAuthCode
            })));
        }
        let result;
        try {
            result = yield getServiceDataFromTokens(tokens);
        } catch (err) {
            throw Object.assign(new Error(`Failed to complete OAuth handshake with Google. ${err.message}`), {
                response: err.response
            });
        }
        return Accounts.updateOrCreateUserFromExternalService('google', _object_spread({
            id: request.userId,
            idToken: request.idToken,
            accessToken: request.accessToken,
            email: request.email,
            picture: request.imageUrl
        }, result.serviceData), result.options);
    })());
// returns an object containing:
// - accessToken
// - expiresIn: lifetime of token in seconds
// - refreshToken, if this is the first authorization request
const getTokens = (query, callback)=>_async_to_generator(function*() {
        const config = yield ServiceConfiguration.configurations.findOneAsync({
            service: 'google'
        });
        if (!config) throw new ServiceConfiguration.ConfigError();
        const content = new URLSearchParams({
            code: query.code,
            client_id: config.clientId,
            client_secret: OAuth.openSecret(config.secret),
            redirect_uri: OAuth._redirectUri('google', config),
            grant_type: 'authorization_code'
        });
        const request = yield OAuth._fetch('https://accounts.google.com/o/oauth2/token', 'POST', {
            headers: {
                Accept: 'application/json',
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: content
        });
        const response = yield request.json();
        if (response.error) {
            // if the http response was a json object with an error attribute
            callback && callback(response.error);
            throw new Meteor.Error(`Failed to complete OAuth handshake with Google. ${response.error}`);
        } else {
            const data = {
                accessToken: response.access_token,
                refreshToken: response.refresh_token,
                expiresIn: response.expires_in,
                idToken: response.id_token
            };
            callback && callback(undefined, data);
            return data;
        }
    })();
const getServiceData = (query)=>_async_to_generator(function*() {
        return getServiceDataFromTokens((yield getTokens(query)));
    })();
OAuth.registerService('google', 2, null, getServiceData);
const getIdentity = (accessToken, callback)=>_async_to_generator(function*() {
        const content = new URLSearchParams({
            access_token: accessToken
        });
        let response;
        try {
            const request = yield OAuth._fetch(`https://www.googleapis.com/oauth2/v1/userinfo?${content.toString()}`, 'GET', {
                headers: {
                    Accept: 'application/json'
                }
            });
            response = yield request.json();
        } catch (e) {
            callback && callback(e);
            throw new Meteor.Error(e.reason);
        }
        callback && callback(undefined, response);
        return response;
    })();
const getScopes = (accessToken, callback)=>_async_to_generator(function*() {
        const content = new URLSearchParams({
            access_token: accessToken
        });
        let response;
        try {
            const request = yield OAuth._fetch(`https://www.googleapis.com/oauth2/v1/tokeninfo?${content.toString()}`, 'GET', {
                headers: {
                    Accept: 'application/json'
                }
            });
            response = yield request.json();
        } catch (e) {
            callback && callback(e);
            throw new Meteor.Error(e.reason);
        }
        callback && callback(undefined, response.scope.split(' '));
        return response.scope.split(' ');
    })();
Google.retrieveCredential = (credentialToken, credentialSecret)=>OAuth.retrieveCredential(credentialToken, credentialSecret);
//*/
__reifyAsyncResult__();} catch (_reifyError) { __reifyAsyncResult__(_reifyError); }}, { self: this, async: false });
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"namespace.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// packages/google-oauth/namespace.js                                                                                //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
// The module.exports object of this module becomes the Google namespace
// for other modules in this package.
Google = module.exports;
// So that api.export finds the "Google" property.
Google.Google = Google;

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}}}}},{
  "extensions": [
    ".js",
    ".json"
  ]
});


/* Exports */
return {
  export: function () { return {
      Google: Google
    };},
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/google-oauth/google_server.js",
    "/node_modules/meteor/google-oauth/namespace.js"
  ],
  mainModulePath: "/node_modules/meteor/google-oauth/namespace.js"
}});

//# sourceURL=meteor://💻app/packages/google-oauth.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvZ29vZ2xlLW9hdXRoL2dvb2dsZV9zZXJ2ZXIuanMiLCJtZXRlb3I6Ly/wn5K7YXBwL3BhY2thZ2VzL2dvb2dsZS1vYXV0aC9uYW1lc3BhY2UuanMiXSwibmFtZXMiOlsiaGFzT3duIiwiT2JqZWN0IiwicHJvdG90eXBlIiwiaGFzT3duUHJvcGVydHkiLCJHb29nbGUiLCJ3aGl0ZWxpc3RlZEZpZWxkcyIsImdldFNlcnZpY2VEYXRhRnJvbVRva2VucyIsInRva2VucyIsImNhbGxiYWNrIiwiYWNjZXNzVG9rZW4iLCJpZFRva2VuIiwic2NvcGVzIiwiZ2V0U2NvcGVzIiwiY2F0Y2giLCJlcnIiLCJlcnJvciIsImFzc2lnbiIsIkVycm9yIiwibWVzc2FnZSIsInJlc3BvbnNlIiwiaWRlbnRpdHkiLCJnZXRJZGVudGl0eSIsInNlcnZpY2VEYXRhIiwic2NvcGUiLCJjYWxsIiwiZXhwaXJlc0F0IiwiRGF0ZSIsIm5vdyIsInBhcnNlSW50IiwiZXhwaXJlc0luIiwiZmllbGRzIiwiY3JlYXRlIiwiZm9yRWFjaCIsIm5hbWUiLCJyZWZyZXNoVG9rZW4iLCJyZXR1cm5WYWx1ZSIsIm9wdGlvbnMiLCJwcm9maWxlIiwidW5kZWZpbmVkIiwiQWNjb3VudHMiLCJyZWdpc3RlckxvZ2luSGFuZGxlciIsInJlcXVlc3QiLCJnb29nbGVTaWduSW4iLCJzZXJ2ZXJBdXRoQ29kZSIsImdldFRva2VucyIsImNvZGUiLCJyZXN1bHQiLCJ1cGRhdGVPckNyZWF0ZVVzZXJGcm9tRXh0ZXJuYWxTZXJ2aWNlIiwiaWQiLCJ1c2VySWQiLCJlbWFpbCIsInBpY3R1cmUiLCJpbWFnZVVybCIsInF1ZXJ5IiwiY29uZmlnIiwiU2VydmljZUNvbmZpZ3VyYXRpb24iLCJjb25maWd1cmF0aW9ucyIsImZpbmRPbmVBc3luYyIsInNlcnZpY2UiLCJDb25maWdFcnJvciIsImNvbnRlbnQiLCJVUkxTZWFyY2hQYXJhbXMiLCJjbGllbnRfaWQiLCJjbGllbnRJZCIsImNsaWVudF9zZWNyZXQiLCJPQXV0aCIsIm9wZW5TZWNyZXQiLCJzZWNyZXQiLCJyZWRpcmVjdF91cmkiLCJfcmVkaXJlY3RVcmkiLCJncmFudF90eXBlIiwiX2ZldGNoIiwiaGVhZGVycyIsIkFjY2VwdCIsImJvZHkiLCJqc29uIiwiTWV0ZW9yIiwiZGF0YSIsImFjY2Vzc190b2tlbiIsInJlZnJlc2hfdG9rZW4iLCJleHBpcmVzX2luIiwiaWRfdG9rZW4iLCJnZXRTZXJ2aWNlRGF0YSIsInJlZ2lzdGVyU2VydmljZSIsInRvU3RyaW5nIiwiZSIsInJlYXNvbiIsInNwbGl0IiwicmV0cmlldmVDcmVkZW50aWFsIiwiY3JlZGVudGlhbFRva2VuIiwiY3JlZGVudGlhbFNlY3JldCIsIm1vZHVsZSIsImV4cG9ydHMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQW9DO0FBQ1k7QUFDWDtBQUVyQyxNQUFNQSxTQUFTQyxPQUFPQyxTQUFTLENBQUNDLGNBQWM7QUFFOUMsdUVBQXVFO0FBQ3ZFQyxPQUFPQyxpQkFBaUIsR0FBRztJQUN6QjtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtDQUNEO0FBRUQsTUFBTUMsMkJBQTJCLENBQU9DLFFBQVFDO1FBQzlDLE1BQU0sRUFBRUMsV0FBVyxFQUFFQyxPQUFPLEVBQUUsR0FBR0g7UUFDakMsTUFBTUksU0FBUyxNQUFNQyxVQUFVSCxhQUFhSSxLQUFLLENBQUMsQ0FBQ0M7WUFDakQsTUFBTUMsUUFBUWQsT0FBT2UsTUFBTSxDQUN6QixJQUFJQyxNQUFNLENBQUMsdUNBQXVDLEVBQUVILElBQUlJLE9BQU8sRUFBRSxHQUNqRTtnQkFBRUMsVUFBVUwsSUFBSUssUUFBUTtZQUFDO1lBRTNCWCxZQUFZQSxTQUFTTztZQUNyQixNQUFNQTtRQUNSO1FBRUEsSUFBSUssV0FBVyxNQUFNQyxZQUFZWixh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QSxTQUFTNkU7WUFDckIsTUFBTSxJQUFJVCxPQUFPM0QsS0FBSyxDQUFDb0UsRUFBRUMsTUFBTTtRQUNqQztRQUNBOUUsWUFBWUEsU0FBUzhCLFdBQVduQjtRQUNoQyxPQUFPQTtJQUNUO0FBRUEsTUFBTVAsWUFBWSxDQUFPSCxhQUFhRDtRQUNwQyxNQUFNb0QsVUFBVSxJQUFJQyxnQkFBZ0I7WUFBRWlCLGNBQWNyRTtRQUFZO1FBQ2hFLElBQUlVO1FBQ0osSUFBSTtZQUNGLE1BQU1zQixVQUFVLE1BQU13QixNQUFNTSxNQUFNLENBQ2hDLENBQUMsK0NBQStDLEVBQUVYLFFBQVF3QixRQUFRLElBQUksRUFDdEUsT0FDQTtnQkFDRVosU0FBUztvQkFBRUMsUUFBUTtnQkFBbUI7WUFDeEM7WUFFRnRELFdBQVcsTUFBTXNCLFFBQVFrQyxJQUFJO1FBQy9CLEVBQUUsT0FBT1UsR0FBRztZQUNWN0UsWUFBWUEsU0FBUzZFO1lBQ3JCLE1BQU0sSUFBSVQsT0FBTzNELEtBQUssQ0FBQ29FLEVBQUVDLE1BQU07UUFDakM7UUFDQTlFLFlBQVlBLFNBQVM4QixXQUFXbkIsU0FBU0ksS0FBSyxDQUFDZ0UsS0FBSyxDQUFDO1FBQ3JELE9BQU9wRSxTQUFTSSxLQUFLLENBQUNnRSxLQUFLLENBQUM7SUFDOUI7QUFFQW5GLE9BQU9vRixrQkFBa0IsR0FBRyxDQUFDQyxpQkFBaUJDLG1CQUM1Q3pCLE1BQU11QixrQkFBa0IsQ0FBQ0MsaUJBQWlCQzs7Ozs7Ozs7Ozs7OztBQ3BONUMsd0VBQXdFO0FBQ3hFLHFDQUFxQztBQUNyQ3RGLFNBQVN1RixPQUFPQyxPQUFPO0FBRXZCLGtEQUFrRDtBQUNsRHhGLE9BQU9BLE1BQU0sR0FBR0EiLCJmaWxlIjoiL3BhY2thZ2VzL2dvb2dsZS1vYXV0aC5qcyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCBHb29nbGUgZnJvbSAnLi9uYW1lc3BhY2UuanMnO1xuaW1wb3J0IHsgQWNjb3VudHMgfSBmcm9tICdtZXRlb3IvYWNjb3VudHMtYmFzZSc7XG5pbXBvcnQgeyBmZXRjaCB9IGZyb20gJ21ldGVvci9mZXRjaCc7XG5cbmNvbnN0IGhhc093biA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHk7XG5cbi8vIGh0dHBzOi8vZGV2ZWxvcGVycy5nb29nbGUuY29tL2FjY291bnRzL2RvY3MvT0F1dGgyTG9naW4jdXNlcmluZm9jYWxsXG5Hb29nbGUud2hpdGVsaXN0ZWRGaWVsZHMgPSBbXG4gICdpZCcsXG4gICdlbWFpbCcsXG4gICd2ZXJpZmllZF9lbWFpbCcsXG4gICduYW1lJyxcbiAgJ2dpdmVuX25hbWUnLFxuICAnZmFtaWx5X25hbWUnLFxuICAncGljdHVyZScsXG4gICdsb2NhbGUnLFxuICAndGltZXpvbmUnLFxuICAnZ2VuZGVyJyxcbl07XG5cbmNvbnN0IGdldFNlcnZpY2VEYXRhRnJvbVRva2VucyA9IGFzeW5jICh0b2tlbnMsIGNhbGxiYWNrKSA9PiB7XG4gIGNvbnN0IHsgYWNjZXNzVG9rZW4sIGlkVG9rZW4gfSA9IHRva2VucztcbiAgY29uc3Qgc2NvcGVzID0gYXdhaXQgZ2V0U2NvcGVzKGFjY2Vzc1Rva2VuKS5jYXRjaCgoZXJyKSA9PiB7XG4gICAgY29uc3QgZXJyb3IgPSBPYmplY3QuYXNzaWduKFxuICAgICAgbmV3IEVycm9yKGBGYWlsZWQgdG8gZmV0Y2ggdG9rZW5pbmZvIGZyb20gR29vZ2xlLiAke2Vyci5tZXNzYWdlfWApLFxuICAgICAgeyByZXNwb25zZTogZXJyLnJlc3BvbnNlIH1cbiAgICApO1xuICAgIGNhbGxiYWNrICYmIGNhbGxiYWNrKGVycm9yKTtcbiAgICB0aHJvdyBlcnJvcjtcbiAgfSk7XG5cbiAgbGV0IGlkZW50aXR5ID0gYXdhaXQgZ2V0SWRlbnRpdHkoYWNjZXNzVG9rZW4pLmNhdGNoKChlcnIpID0+IHtcbiAgICBjb25zdCBlcnJvciA9IE9iamVjdC5hc3NpZ24oXG4gICAgICBuZXcgRXJyb3IoYEZhaWxlZCB0byBmZXRjaCBpZGVudGl0eSBmcm9tIEdvb2dsZS4gJHtlcnIubWVzc2FnZX1gKSxcbiAgICAgIHsgcmVzcG9uc2U6IGVyci5yZXNwb25zZSB9XG4gICAgKTtcbiAgICBjYWxsYmFjayAmJiBjYWxsYmFjayhlcnJvcik7XG4gICAgdGhyb3cgZXJyb3I7XG4gIH0pO1xuICBjb25zdCBzZXJ2aWNlRGF0YSA9IHtcbiAgICBhY2Nlc3NUb2tlbixcbiAgICBpZFRva2VuLFxuICAgIHNjb3BlOiBzY29wZXMsXG4gIH07XG5cbiAgaWYgKGhhc093bi5jYWxsKHRva2VucywgJ2V4cGlyZXNJbicpKSB7XG4gICAgc2VydmljZURhdGEuZXhwaXJlc0F0ID0gRGF0ZS5ub3coKSArIDEwMDAgKiBwYXJzZUludCh0b2tlbnMuZXhwaXJlc0luLCAxMCk7XG4gIH1cblxuICBjb25zdCBmaWVsZHMgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuICBHb29nbGUud2hpdGVsaXN0ZWRGaWVsZHMuZm9yRWFjaChmdW5jdGlvbiAobmFtZSkge1xuICAgIGlmIChoYXNPd24uY2FsbChpZGVudGl0eSwgbmFtZSkpIHtcbiAgICAgIGZpZWxkc1tuYW1lXSA9IGlkZW50aXR5W25hbWVdO1xuICAgIH1cbiAgfSk7XG5cbiAgT2JqZWN0LmFzc2lnbihzZXJ2aWNlRGF0YSwgZmllbGRzKTtcblxuICAvLyBvbmx5IHNldCB0aGUgdG9rZW4gaW4gc2VydmljZURhdGEgaWYgaXQncyB0aGVyZS4gdGhpcyBlbnN1cmVzXG4gIC8vIHRoYXQgd2UgZG9uJ3QgbG9zZSBvbGQgb25lcyAoc2luY2Ugd2Ugb25seSBnZXQgdGhpcyBvbiB0aGUgZmlyc3RcbiAgLy8gbG9nIGluIGF0dGVtcHQpXG4gIGlmICh0b2tlbnMucmVmcmVzaFRva2VuKSB7XG4gICAgc2VydmljZURhdGEucmVmcmVzaFRva2VuID0gdG9rZW5zLnJlZnJlc2hUb2tlbjtcbiAgfVxuICBjb25zdCByZXR1cm5WYWx1ZSA9IHtcbiAgICBzZXJ2aWNlRGF0YSxcbiAgICBvcHRpb25zOiB7XG4gICAgICBwcm9maWxlOiB7XG4gICAgICAgIG5hbWU6IGlkZW50aXR5Lm5hbWUsXG4gICAgICB9LFxuICAgIH0sXG4gIH07XG5cbiAgY2FsbGJhY2sgJiYgY2FsbGJhY2sodW5kZWZpbmVkLCByZXR1cm5WYWx1ZSk7XG5cbiAgcmV0dXJuIHJldHVyblZhbHVlO1xufTtcblxuQWNjb3VudHMucmVnaXN0ZXJMb2dpbkhhbmRsZXIoYXN5bmMgKHJlcXVlc3QpID0+IHtcbiAgaWYgKHJlcXVlc3QuZ29vZ2xlU2lnbkluICE9PSB0cnVlKSB7XG4gICAgcmV0dXJuO1xuICB9XG4gIGNvbnN0IHRva2VucyA9IHtcbiAgICBhY2Nlc3NUb2tlbjogcmVxdWVzdC5hY2Nlc3NUb2tlbixcbiAgICByZWZyZXNoVG9rZW46IHJlcXVlc3QucmVmcmVzaFRva2VuLFxuICAgIGlkVG9rZW46IHJlcXVlc3QuaWRUb2tlbixcbiAgfTtcblxuICBpZiAocmVxdWVzdC5zZXJ2ZXJBdXRoQ29kZSkge1xuICAgIE9iamVjdC5hc3NpZ24oXG4gICAgICB0b2tlbnMsXG4gICAgICBhd2FpdCBnZXRUb2tlbnMoe1xuICAgICAgICBjb2RlOiByZXF1ZXN0LnNlcnZlckF1dGhDb2RlLFxuICAgICAgfSlcbiAgICApO1xuICB9XG5cbiAgbGV0IHJlc3VsdDtcbiAgdHJ5IHtcbiAgICByZXN1bHQgPSBhd2FpdCBnZXRTZXJ2aWNlRGF0YUZyb21Ub2tlbnModG9rZW5zKTtcbiAgfSBjYXRjaCAoZXJyKSB7XG4gICAgdGhyb3cgT2JqZWN0LmFzc2lnbihcbiAgICAgIG5ldyBFcnJvcihcbiAgICAgICAgYEZhaWxlZCB0byBjb21wbGV0ZSBPQXV0aCBoYW5kc2hha2Ugd2l0aCBHb29nbGUuICR7ZXJyLm1lc3NhZ2V9YFxuICAgICAgKSxcbiAgICAgIHsgcmVzcG9uc2U6IGVyci5yZXNwb25zZSB9XG4gICAgKTtcbiAgfVxuICByZXR1cm4gQWNjb3VudHMudXBkYXRlT3JDcmVhdGVVc2VyRnJvbUV4dGVybmFsU2VydmljZShcbiAgICAnZ29vZ2xlJyxcbiAgICB7XG4gICAgICBpZDogcmVxdWVzdC51c2VySWQsXG4gICAgICBpZFRva2VuOiByZXF1ZXN0LmlkVG9rZW4sXG4gICAgICBhY2Nlc3NUb2tlbjogcmVxdWVzdC5hY2Nlc3NUb2tlbixcbiAgICAgIGVtYWlsOiByZXF1ZXN0LmVtYWlsLFxuICAgICAgcGljdHVyZTogcmVxdWVzdC5pbWFnZVVybCxcbiAgICAgIC4uLnJlc3VsdC5zZXJ2aWNlRGF0YSxcbiAgICB9LFxuICAgIHJlc3VsdC5vcHRpb25zXG4gICk7XG59KTtcblxuLy8gcmV0dXJucyBhbiBvYmplY3QgY29udGFpbmluZzpcbi8vIC0gYWNjZXNzVG9rZW5cbi8vIC0gZXhwaXJlc0luOiBsaWZldGltZSBvZiB0b2tlbiBpbiBzZWNvbmRzXG4vLyAtIHJlZnJlc2hUb2tlbiwgaWYgdGhpcyBpcyB0aGUgZmlyc3QgYXV0aG9yaXphdGlvbiByZXF1ZXN0XG5jb25zdCBnZXRUb2tlbnMgPSBhc3luYyAocXVlcnksIGNhbGxiYWNrKSA9PiB7XG4gIGNvbnN0IGNvbmZpZyA9IGF3YWl0IFNlcnZpY2VDb25maWd1cmF0aW9uLmNvbmZpZ3VyYXRpb25zLmZpbmRPbmVBc3luYyh7XG4gICAgc2VydmljZTogJ2dvb2dsZScsXG4gIH0pO1xuICBpZiAoIWNvbmZpZykgdGhyb3cgbmV3IFNlcnZpY2VDb25maWd1cmF0aW9uLkNvbmZpZ0Vycm9yKCk7XG5cbiAgY29uc3QgY29udGVudCA9IG5ldyBVUkxTZWFyY2hQYXJhbXMoe1xuICAgIGNvZGU6IHF1ZXJ5LmNvZGUsXG4gICAgY2xpZW50X2lkOiBjb25maWcuY2xpZW50SWQsXG4gICAgY2xpZW50X3NlY3JldDogT0F1dGgub3BlblNlY3JldChjb25maWcuc2VjcmV0KSxcbiAgICByZWRpcmVjdF91cmk6IE9BdXRoLl9yZWRpcmVjdFVyaSgnZ29vZ2xlJywgY29uZmlnKSxcbiAgICBncmFudF90eXBlOiAnYXV0aG9yaXphdGlvbl9jb2RlJyxcbiAgfSk7XG4gIGNvbnN0IHJlcXVlc3QgPSBhd2FpdCBPQXV0aC5fZmV0Y2goJ2h0dHBzOi8vYWNjb3VudHMuZ29vZ2xlLmNvbS9vL29hdXRoMi90b2tlbicsICdQT1NUJywge1xuICAgIGhlYWRlcnM6IHtcbiAgICAgIEFjY2VwdDogJ2FwcGxpY2F0aW9uL2pzb24nLFxuICAgICAgJ0NvbnRlbnQtVHlwZSc6ICdhcHBsaWNhdGlvbi94LXd3dy1mb3JtLXVybGVuY29kZWQnLFxuICAgIH0sXG4gICAgYm9keTogY29udGVudCxcbiAgfSk7XG4gIGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgcmVxdWVzdC5qc29uKCk7XG5cbiAgaWYgKHJlc3BvbnNlLmVycm9yKSB7XG4gICAgLy8gaWYgdGhlIGh0dHAgcmVzcG9uc2Ugd2FzIGEganNvbiBvYmplY3Qgd2l0aCBhbiBlcnJvciBhdHRyaWJ1dGVcbiAgICBjYWxsYmFjayAmJiBjYWxsYmFjayhyZXNwb25zZS5lcnJvcik7XG4gICAgdGhyb3cgbmV3IE1ldGVvci5FcnJvcihcbiAgICAgIGBGYWlsZWQgdG8gY29tcGxldGUgT0F1dGggaGFuZHNoYWtlIHdpdGggR29vZ2xlLiAke3Jlc3BvbnNlLmVycm9yfWBcbiAgICApO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IGRhdGEgPSB7XG4gICAgICBhY2Nlc3NUb2tlbjogcmVzcG9uc2UuYWNjZXNzX3Rva2VuLFxuICAgICAgcmVmcmVzaFRva2VuOiByZXNwb25zZS5yZWZyZXNoX3Rva2VuLFxuICAgICAgZXhwaXJlc0luOiByZXNwb25zZS5leHBpcmVzX2luLFxuICAgICAgaWRUb2tlbjogcmVzcG9uc2UuaWRfdG9rZW4sXG4gICAgfTtcbiAgICBjYWxsYmFjayAmJiBjYWxsYmFjayh1bmRlZmluZWQsIGRhdGEpO1xuICAgIHJldHVybiBkYXRhO1xuICB9XG59O1xuXG5jb25zdCBnZXRTZXJ2aWNlRGF0YSA9IGFzeW5jIChxdWVyeSkgPT5cbiAgZ2V0U2VydmljZURhdGFGcm9tVG9rZW5zKGF3YWl0IGdldFRva2VucyhxdWVyeSkpO1xuXG5PQXV0aC5yZWdpc3RlclNlcnZpY2UoJ2dvb2dsZScsIDIsIG51bGwsIGdldFNlcnZpY2VEYXRhKTtcblxuY29uc3QgZ2V0SWRlbnRpdHkgPSBhc3luYyAoYWNjZXNzVG9rZW4sIGNhbGxiYWNrKSA9PiB7XG4gIGNvbnN0IGNvbnRlbnQgPSBuZXcgVVJMU2VhcmNoUGFyYW1zKHsgYWNjZXNzX3Rva2VuOiBhY2Nlc3NUb2tlbiB9KTtcbiAgbGV0IHJlc3BvbnNlO1xuICB0cnkge1xuICAgIGNvbnN0IHJlcXVlc3QgPSBhd2FpdCBPQXV0aC5fZmV0Y2goXG4gICAgICBgaHR0cHM6Ly93d3cuZ29vZ2xlYXBpcy5jb20vb2F1dGgyL3YxL3VzZXJpbmZvPyR7Y29udGVudC50b1N0cmluZygpfWAsXG4gICAgICAnR0VUJyxcbiAgICAgIHtcbiAgICAgICAgaGVhZGVyczogeyBBY2NlcHQ6ICdhcHBsaWNhdGlvbi9qc29uJyB9LFxuICAgICAgfVxuICAgICk7XG4gICAgcmVzcG9uc2UgPSBhd2FpdCByZXF1ZXN0Lmpzb24oKTtcbiAgfSBjYXRjaCAoZSkge1xuICAgIGNhbGxiYWNrICYmIGNhbGxiYWNrKGUpO1xuICAgIHRocm93IG5ldyBNZXRlb3IuRXJyb3IoZS5yZWFzb24pO1xuICB9XG4gIGNhbGxiYWNrICYmIGNhbGxiYWNrKHVuZGVmaW5lZCwgcmVzcG9uc2UpO1xuICByZXR1cm4gcmVzcG9uc2U7XG59O1xuXG5jb25zdCBnZXRTY29wZXMgPSBhc3luYyAoYWNjZXNzVG9rZW4sIGNhbGxiYWNrKSA9PiB7XG4gIGNvbnN0IGNvbnRlbnQgPSBuZXcgVVJMU2VhcmNoUGFyYW1zKHsgYWNjZXNzX3Rva2VuOiBhY2Nlc3NUb2tlbiB9KTtcbiAgbGV0IHJlc3BvbnNlO1xuICB0cnkge1xuICAgIGNvbnN0IHJlcXVlc3QgPSBhd2FpdCBPQXV0aC5fZmV0Y2goXG4gICAgICBgaHR0cHM6Ly93d3cuZ29vZ2xlYXBpcy5jb20vb2F1dGgyL3YxL3Rva2VuaW5mbz8ke2NvbnRlbnQudG9TdHJpbmcoKX1gLFxuICAgICAgJ0dFVCcsXG4gICAgICB7XG4gICAgICAgIGhlYWRlcnM6IHsgQWNjZXB0OiAnYXBwbGljYXRpb24vanNvbicgfSxcbiAgICAgIH1cbiAgICApO1xuICAgIHJlc3BvbnNlID0gYXdhaXQgcmVxdWVzdC5qc29uKCk7XG4gIH0gY2F0Y2ggKGUpIHtcbiAgICBjYWxsYmFjayAmJiBjYWxsYmFjayhlKTtcbiAgICB0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKGUucmVhc29uKTtcbiAgfVxuICBjYWxsYmFjayAmJiBjYWxsYmFjayh1bmRlZmluZWQsIHJlc3BvbnNlLnNjb3BlLnNwbGl0KCcgJykpO1xuICByZXR1cm4gcmVzcG9uc2Uuc2NvcGUuc3BsaXQoJyAnKTtcbn07XG5cbkdvb2dsZS5yZXRyaWV2ZUNyZWRlbnRpYWwgPSAoY3JlZGVudGlhbFRva2VuLCBjcmVkZW50aWFsU2VjcmV0KSA9PlxuICBPQXV0aC5yZXRyaWV2ZUNyZWRlbnRpYWwoY3JlZGVudGlhbFRva2VuLCBjcmVkZW50aWFsU2VjcmV0KTtcbiIsIi8vIFRoZSBtb2R1bGUuZXhwb3J0cyBvYmplY3Qgb2YgdGhpcyBtb2R1bGUgYmVjb21lcyB0aGUgR29vZ2xlIG5hbWVzcGFjZVxuLy8gZm9yIG90aGVyIG1vZHVsZXMgaW4gdGhpcyBwYWNrYWdlLlxuR29vZ2xlID0gbW9kdWxlLmV4cG9ydHM7XG5cbi8vIFNvIHRoYXQgYXBpLmV4cG9ydCBmaW5kcyB0aGUgXCJHb29nbGVcIiBwcm9wZXJ0eS5cbkdvb2dsZS5Hb29nbGUgPSBHb29nbGU7XG4iXX0=
