Package["core-runtime"].queue("oauth1",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var ECMAScript = Package.ecmascript.ECMAScript;
var Random = Package.random.Random;
var ServiceConfiguration = Package['service-configuration'].ServiceConfiguration;
var OAuth = Package.oauth.OAuth;
var check = Package.check.check;
var Match = Package.check.Match;
var MongoInternals = Package.mongo.MongoInternals;
var Mongo = Package.mongo.Mongo;
var CollectionExtensions = Package.mongo.CollectionExtensions;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

/* Package-scope variables */
var OAuth1Binding, OAuth1Test;

var require = meteorInstall({"node_modules":{"meteor":{"oauth1":{"oauth1_binding.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// packages/oauth1/oauth1_binding.js                                                                                 //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {"use strict"; try {module.export({OAuth1Binding:()=>OAuth1Binding});let crypto;module.link('crypto',{default(v){crypto=v}},0);let querystring;module.link('querystring',{default(v){querystring=v}},1);let urlModule;module.link('url',{default(v){urlModule=v}},2);if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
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
function ownKeys(object, enumerableOnly) {
    var keys = Object.keys(object);
    if (Object.getOwnPropertySymbols) {
        var symbols = Object.getOwnPropertySymbols(object);
        if (enumerableOnly) {
            symbols = symbols.filter(function(sym) {
                return Object.getOwnPropertyDescriptor(object, sym).enumerable;
            });
        }
        keys.push.apply(keys, symbols);
    }
    return keys;
}
function _object_spread_props(target, source) {
    source = source != null ? source : {};
    if (Object.getOwnPropertyDescriptors) {
        Object.defineProperties(target, Object.getOwnPropertyDescriptors(source));
    } else {
        ownKeys(Object(source)).forEach(function(key) {
            Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key));
        });
    }
    return target;
}



// An OAuth1 wrapper around http calls which helps get tokens and
// takes care of HTTP headers
//
// @param config {Object}
//   - consumerKey (String): oauth consumer key
//   - secret (String): oauth consumer secret
// @param urls {Object}
//   - requestToken (String): url
//   - authorize (String): url
//   - accessToken (String): url
//   - authenticate (String): url
class OAuth1Binding {
    prepareRequestToken(callbackUrl) {
        return _async_to_generator(function*() {
            const headers = this._buildHeader({
                oauth_callback: callbackUrl
            });
            const response = yield this._call({
                method: 'POST',
                url: this._urls.requestToken,
                headers
            });
            const tokens = querystring.parse(response.content);
            if (!tokens.oauth_callback_confirmed) throw Object.assign(new Error("oauth_callback_confirmed false when requesting oauth1 token"), {
                response: response
            });
            this.requestToken = tokens.oauth_token;
            this.requestTokenSecret = tokens.oauth_token_secret;
        }).call(this);
    }
    prepareAccessToken(query, requestTokenSecret) {
        return _async_to_generator(function*() {
            // support implementations that use request token secrets. This is
            // read by this._call.
            //
            // XXX make it a param to call, not something stashed on self? It's
            // kinda confusing right now, everything except this is passed as
            // arguments, but this is stored.
            if (requestTokenSecret) this.accessTokenSecret = requestTokenSecret;
            const headers = this._buildHeader({
                oauth_token: query.oauth_token,
                oauth_verifier: query.oauth_verifier
            });
            const response = yield this._call({
                method: 'POST',
                url: this._urls.accessToken,
                headers
            });
            const tokens = querystring.parse(response.content);
            if (!tokens.oauth_token || !tokens.oauth_token_secret) {
                const error = new Error("missing oauth token or secret");
                // We provide response only if no token is available, we do not want to leak any tokens
                if (!tokens.oauth_token && !tokens.oauth_token_secret) {
                    Object.assign(error, {
                        response: response
                    });
                }
                throw error;
            }
            this.accessToken = tokens.oauth_token;
            this.accessTokenSecret = tokens.oauth_token_secret;
        }).call(this);
    }
    callAsync(method, url, params, callback) {
        return _async_to_generator(function*() {
            const headers = this._buildHeader({
                oauth_token: this.accessToken
            });
            if (!params) {
                params = {};
            }
            return this._call({
                method,
                url,
                headers,
                params,
                callback
            });
        }).call(this);
    }
    getAsync(url, params, callback) {
        return _async_to_generator(function*() {
            return this.callAsync('GET', url, params, callback);
        }).call(this);
    }
    postAsync(url, params, callback) {
        return _async_to_generator(function*() {
            return this.callAsync('POST', url, params, callback);
        }).call(this);
    }
    get(url, params, callback) {
        // Require changes when remove Fibers. Exposed to public api.
        return this.call('GET', url, params, callback);
    }
    post(url, params, callback) {
        // Require changes when remove Fibers. Exposed to public api.
        return this.call('POST', url, params, callback);
    }
    _buildHeader(headers) {
        return _object_spread({
            oauth_consumer_key: this._config.consumerKey,
            oauth_nonce: Random.secret().replace(/\W/g, ''),
            oauth_signature_method: 'HMAC-SHA1',
            oauth_timestamp: (new Date().valueOf() / 1000).toFixed().toString(),
            oauth_version: '1.0'
        }, headers);
    }
    _getSignature(method, url, rawHeaders, accessTokenSecret, params) {
        const headers = this._encodeHeader(_object_spread({}, rawHeaders, params));
        const parameters = Object.keys(headers).map((key)=>`${key}=${headers[key]}`).sort().join('&');
        const signatureBase = [
            method,
            this._encodeString(url),
            this._encodeString(parameters)
        ].join('&');
        const secret = OAuth.openSecret(this._config.secret);
        let signingKey = `${this._encodeString(secret)}&`;
        if (accessTokenSecret) signingKey += this._encodeString(accessTokenSecret);
        return crypto.createHmac('SHA1', signingKey).update(signatureBase).digest('base64');
    }
    _call(_0) {
        return _async_to_generator(function*({ method, url, headers = {}, params = {}, callback }) {
            // all URLs to be functions to support parameters/customization
            if (typeof url === "function") {
                url = url(this);
            }
            // Extract all query string parameters from the provided URL
            const parsedUrl = urlModule.parse(url, true);
            // Merge them in a way that params given to the method call have precedence
            params = _object_spread({}, parsedUrl.query, params);
            // Reconstruct the URL back without any query string parameters
            // (they are now in params)
            parsedUrl.query = {};
            parsedUrl.search = '';
            url = urlModule.format(parsedUrl);
            // Get the signature
            headers.oauth_signature = this._getSignature(method, url, headers, this.accessTokenSecret, params);
            // Make a authorization string according to oauth1 spec
            const authString = this._getAuthHeaderString(headers);
            // Make signed request
            return OAuth._fetch(url, method, _object_spread({
                headers: _object_spread({
                    Authorization: authString
                }, method.toUpperCase() === 'POST' ? {
                    'Content-Type': 'application/x-www-form-urlencoded'
                } : {})
            }, method.toUpperCase() === 'POST' ? {
                body: OAuth._addValuesToQueryParams(params).toString()
            } : {
                queryParams: params
            })).then((res)=>res.text().then((content)=>{
                    const responseHeaders = Array.from(res.headers.entries()).reduce((acc, [key, val])=>{
                        return _object_spread_props(_object_spread({}, acc), {
                            [key.toLowerCase()]: val
                        });
                    }, {});
                    const data = responseHeaders['content-type'].includes('application/json') ? JSON.parse(content) : undefined;
                    return {
                        content: data ? '' : content,
                        data,
                        headers: _object_spread_props(_object_spread({}, responseHeaders), {
                            nonce: headers.oauth_nonce
                        }),
                        redirected: res.redirected,
                        ok: res.ok,
                        statusCode: res.status
                    };
                })).then((response)=>{
                if (callback) {
                    callback(undefined, response);
                }
                return response;
            }).catch((err)=>{
                if (callback) {
                    callback(err);
                }
                console.log({
                    err
                });
                throw Object.assign(new Error(`Failed to send OAuth1 request to ${url}. ${err.message}`), {
                    response: err.response
                });
            });
        }).apply(this, arguments);
    }
    _encodeHeader(header) {
        return Object.keys(header).reduce((memo, key)=>{
            memo[this._encodeString(key)] = this._encodeString(header[key]);
            return memo;
        }, {});
    }
    _encodeString(str) {
        return encodeURIComponent(str).replace(/[!'()]/g, escape).replace(/\*/g, "%2A");
    }
    _getAuthHeaderString(headers) {
        return 'OAuth ' + Object.keys(headers).map((key)=>`${this._encodeString(key)}="${this._encodeString(headers[key])}"`).sort().join(', ');
    }
    constructor(config, urls){
        this._config = config;
        this._urls = urls;
    }
}
;
//*/
__reifyAsyncResult__();} catch (_reifyError) { __reifyAsyncResult__(_reifyError); }}, { self: this, async: false });
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"oauth1_server.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// packages/oauth1/oauth1_server.js                                                                                  //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {"use strict"; try {let url;module.link('url',{default(v){url=v}},0);let OAuth1Binding;module.link('./oauth1_binding',{OAuth1Binding(v){OAuth1Binding=v}},1);if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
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
function ownKeys(object, enumerableOnly) {
    var keys = Object.keys(object);
    if (Object.getOwnPropertySymbols) {
        var symbols = Object.getOwnPropertySymbols(object);
        if (enumerableOnly) {
            symbols = symbols.filter(function(sym) {
                return Object.getOwnPropertyDescriptor(object, sym).enumerable;
            });
        }
        keys.push.apply(keys, symbols);
    }
    return keys;
}
function _object_spread_props(target, source) {
    source = source != null ? source : {};
    if (Object.getOwnPropertyDescriptors) {
        Object.defineProperties(target, Object.getOwnPropertyDescriptors(source));
    } else {
        ownKeys(Object(source)).forEach(function(key) {
            Object.defineProperty(target, key, Object.getOwnPropertyDescriptor(source, key));
        });
    }
    return target;
}


OAuth._queryParamsWithAuthTokenUrl = (authUrl, oauthBinding, params = {}, whitelistedQueryParams = [])=>{
    const redirectUrlObj = url.parse(authUrl, true);
    Object.assign(redirectUrlObj.query, whitelistedQueryParams.reduce((prev, param)=>params.query[param] ? _object_spread_props(_object_spread({}, prev), {
            param: params.query[param]
        }) : prev, {}), {
        oauth_token: oauthBinding.requestToken
    });
    // Clear the `search` so it is rebuilt by Node's `url` from the `query` above.
    // Using previous versions of the Node `url` module, this was just set to ""
    // However, Node 6 docs seem to indicate that this should be `undefined`.
    delete redirectUrlObj.search;
    // Reconstruct the URL back with provided query parameters merged with oauth_token
    return url.format(redirectUrlObj);
};
// connect middleware
OAuth._requestHandlers['1'] = (service, query, res)=>_async_to_generator(function*() {
        const config = yield ServiceConfiguration.configurations.findOneAsync({
            service: service.serviceName
        });
        if (!config) {
            throw new ServiceConfiguration.ConfigError(service.serviceName);
        }
        const { urls } = service;
        const oauthBinding = new OAuth1Binding(config, urls);
        let credentialSecret;
        if (query.requestTokenAndRedirect) {
            // step 1 - get and store a request token
            const callbackUrl = OAuth._redirectUri(service.serviceName, config, {
                state: query.state,
                cordova: query.cordova === "true",
                android: query.android === "true"
            });
            // Get a request token to start auth process
            yield oauthBinding.prepareRequestToken(callbackUrl);
            // Keep track of request token so we can verify it on the next step
            yield OAuth._storeRequestToken(OAuth._credentialTokenFromQuery(query), oauthBinding.requestToken, oauthBinding.requestTokenSecret);
            // support for scope/name parameters
            let redirectUrl;
            const authParams = {
                query
            };
            if (typeof urls.authenticate === "function") {
                redirectUrl = urls.authenticate(oauthBinding, authParams);
            } else {
                redirectUrl = OAuth._queryParamsWithAuthTokenUrl(urls.authenticate, oauthBinding, authParams);
            }
            // redirect to provider login, which will redirect back to "step 2" below
            res.writeHead(302, {
                'Location': redirectUrl
            });
            res.end();
        } else {
            // step 2, redirected from provider login - store the result
            // and close the window to allow the login handler to proceed
            // Get the user's request token so we can verify it and clear it
            const requestTokenInfo = yield OAuth._retrieveRequestToken(OAuth._credentialTokenFromQuery(query));
            if (!requestTokenInfo) {
                throw new Error("Unable to retrieve request token");
            }
            // Verify user authorized access and the oauth_token matches
            // the requestToken from previous step
            if (query.oauth_token && query.oauth_token === requestTokenInfo.requestToken) {
                // Prepare the login results before returning.  This way the
                // subsequent call to the `login` method will be immediate.
                // Get the access token for signing requests
                yield oauthBinding.prepareAccessToken(query, requestTokenInfo.requestTokenSecret);
                // Run service-specific handler.
                const oauthResult = yield service.handleOauthRequest(oauthBinding, {
                    query: query
                });
                const credentialToken = OAuth._credentialTokenFromQuery(query);
                credentialSecret = Random.secret();
                // Store the login result so it can be retrieved in another
                // browser tab by the result handler
                yield OAuth._storePendingCredential(credentialToken, {
                    serviceName: service.serviceName,
                    serviceData: oauthResult.serviceData,
                    options: oauthResult.options
                }, credentialSecret);
            }
            // Either close the window, redirect, or render nothing
            // if all else fails
            yield OAuth._renderOauthResults(res, query, credentialSecret);
        }
    })();
//*/
__reifyAsyncResult__();} catch (_reifyError) { __reifyAsyncResult__(_reifyError); }}, { self: this, async: false });
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"oauth1_pending_request_tokens.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// packages/oauth1/oauth1_pending_request_tokens.js                                                                  //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {"use strict"; try {__reifyWaitForDeps__();function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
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
//
// _pendingRequestTokens are request tokens that have been received
// but not yet fully authorized (processed).
//
// During the oauth1 authorization process, the Meteor App opens
// a pop-up, requests a request token from the oauth1 service, and
// redirects the browser to the oauth1 service for the user
// to grant authorization.  The user is then returned to the
// Meteor Apps' callback url and the request token is verified.
//
// When Meteor Apps run on multiple servers, it's possible that
// 2 different servers may be used to generate the request token
// and to verify it in the callback once the user has authorized.
//
// For this reason, the _pendingRequestTokens are stored in the database
// so they can be shared across Meteor App servers.
//
// XXX This code is fairly similar to oauth/pending_credentials.js --
// maybe we can combine them somehow.
// Collection containing pending request tokens
// Has key, requestToken, requestTokenSecret, and createdAt fields.
OAuth._pendingRequestTokens = new Mongo.Collection("meteor_oauth_pendingRequestTokens", {
    _preventAutopublish: true
});
await OAuth._pendingRequestTokens.createIndexAsync('key', {
    unique: true
});
await OAuth._pendingRequestTokens.createIndexAsync('createdAt');
// Periodically clear old entries that never got completed
const _cleanStaleResults = ()=>_async_to_generator(function*() {
        // Remove request tokens older than 5 minute
        const timeCutoff = new Date();
        timeCutoff.setMinutes(timeCutoff.getMinutes() - 5);
        yield OAuth._pendingRequestTokens.removeAsync({
            createdAt: {
                $lt: timeCutoff
            }
        });
    })();
const _cleanupHandle = Meteor.setInterval(_cleanStaleResults, 60 * 1000);
// Stores the key and request token in the _pendingRequestTokens collection.
// Will throw an exception if `key` is not a string.
//
// @param key {string}
// @param requestToken {string}
// @param requestTokenSecret {string}
//
OAuth._storeRequestToken = (key, requestToken, requestTokenSecret)=>_async_to_generator(function*() {
        check(key, String);
        // We do an upsert here instead of an insert in case the user happens
        // to somehow send the same `state` parameter twice during an OAuth
        // login; we don't want a duplicate key error.
        yield OAuth._pendingRequestTokens.upsertAsync({
            key
        }, {
            key,
            requestToken: OAuth.sealSecret(requestToken),
            requestTokenSecret: OAuth.sealSecret(requestTokenSecret),
            createdAt: new Date()
        });
    })();
// Retrieves and removes a request token from the _pendingRequestTokens collection
// Returns an object containing requestToken and requestTokenSecret properties
//
// @param key {string}
//
OAuth._retrieveRequestToken = (key)=>_async_to_generator(function*() {
        check(key, String);
        const pendingRequestToken = yield OAuth._pendingRequestTokens.findOneAsync({
            key: key
        });
        if (pendingRequestToken) {
            yield OAuth._pendingRequestTokens.removeAsync({
                _id: pendingRequestToken._id
            });
            return {
                requestToken: OAuth.openSecret(pendingRequestToken.requestToken),
                requestTokenSecret: OAuth.openSecret(pendingRequestToken.requestTokenSecret)
            };
        } else {
            return undefined;
        }
    })();
//*/
__reifyAsyncResult__();} catch (_reifyError) { __reifyAsyncResult__(_reifyError); }}, { self: this, async: true });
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
      OAuth1Binding: OAuth1Binding,
      OAuth1Test: OAuth1Test
    };},
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/oauth1/oauth1_binding.js",
    "/node_modules/meteor/oauth1/oauth1_server.js",
    "/node_modules/meteor/oauth1/oauth1_pending_request_tokens.js"
  ]
}});

//# sourceURL=meteor://💻app/packages/oauth1.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvb2F1dGgxL29hdXRoMV9iaW5kaW5nLmpzIiwibWV0ZW9yOi8v8J+Su2FwcC9wYWNrYWdlcy9vYXV0aDEvb2F1dGgxX3NlcnZlci5qcyIsIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvb2F1dGgxL29hdXRoMV9wZW5kaW5nX3JlcXVlc3RfdG9rZW5zLmpzIl0sIm5hbWVzIjpbIk9BdXRoMUJpbmRpbmciLCJwcmVwYXJlUmVxdWVzdFRva2VuIiwiY2FsbGJhY2tVcmwiLCJoZWFkZXJzIiwiX2J1aWxkSGVhZGVyIiwib2F1dGhfY2FsbGJhY2siLCJyZXNwb25zZSIsIl9jYWxsIiwibWV0aG9kIiwidXJsIiwiX3VybHMiLCJyZXF1ZXN0VG9rZW4iLCJ0b2tlbnMiLCJxdWVyeXN0cmluZyIsInBhcnNlIiwiY29udGVudCIsIm9hdXRoX2NhbGxiYWNrX2NvbmZpcm1lZCIsIk9iamVjdCIsImFzc2lnbiIsIkVycm9yIiwib2F1dGhfdG9rZW4iLCJyZXF1ZXN0VG9rZW5TZWNyZXQiLCJvYXV0aF90b2tlbl9zZWNyZXQiLCJwcmVwYXJlQWNjZXNzVG9rZW4iLCJxdWVyeSIsImFjY2Vzc1Rva2VuU2VjcmV0Iiwib2F1dGhfdmVyaWZpZXIiLCJhY2Nlc3NUb2tlbiIsImVycm9yIiwiY2FsbEFzeW5jIiwicGFyYW1zIiwiY2FsbGJhY2siLCJnZXRBc3luYyIsInBvc3RBc3luYyIsImdldCIsImNhbGwiLCJwb3N0Iiwib2F1dGhfY29uc3VtZXJfa2V5IiwiX2NvbmZpZyIsImNvbnN1bWVyS2V5Iiwib2F1dGhfbm9uY2UiLCJSYW5kb20iLCJzZWNyZXQiLCJyZXBsYWNlIiwib2F1dGhfc2lnbmF0dXJlX21ldGhvZCIsIm9hdXRoX3RpbWVzdGFtcCIsIkRhdGUiLCJ2YWx1ZU9mIiwidG9GaXhlZCIsInRvU3RyaW5nIiwib2F1dGhfdmVyc2lvbiIsIl9nZXRTaWduYXR1cmUiLCJyYXdIZWFkZXJzIiwiX2VuY29kZUhlYWRlciIsInBhcmFtZXRlcnMiLCJrZXlzIiwibWFwIiwia2V5Iiwic29ydCIsImpvaW4iLCJzaWduYXR1cmVCYXNlIiwiX2VuY29kZVN0cmluZyIsIk9BdXRoIiwib3BlblNlY3JldCIsInNpZ25pbmdLZXkiLCJjcnlwdG8iLCJjcmVhdGVIbWFjIiwidXBkYXRlIiwiZGlnZXN0IiwicGFyc2VkVXJsIiwidXJsTW9kdWxlIiwic2VhcmNoIiwiZm9ybWF0Iiwib2F1dGhfc2lnbmF0dXJlIiwiYXV0aFN0cmluZyIsIl9nZXRBdXRoSGVhZGVyU3RyaW5nIiwiX2ZldGNoIiwiQXV0aG9yaXphdGlvbiIsInRvVXBwZXJDYXNlIiwiYm9keSIsIl9hZGRWYWx1ZXNUb1F1ZXJ5UGFyYW1zIiwicXVlcnlQYXJhbXMiLCJ0aGVuIiwicmVzIiwidGV4dCIsInJlc3BvbnNlSGVhZGVycyIsIkFycmF5IiwiZnJvbSIsImVudHJpZXMiLCJyZWR1Y2UiLCJhY2MiLCJ2YWwiLCJ0b0xvd2VyQ2FzZSIsImRhdGEiLCJpbmNsdWRlcyIsIkpTT04iLCJ1bmRlZmluZWQiLCJub25jZSIsInJlZGlyZWN0ZWQiLCJvayIsInN0YXR1c0NvZGUiLCJzdGF0dXMiLCJjYXRjaCIsImVyciIsImNvbnNvbGUiLCJsb2ciLCJtZXNzYWdlIiwiaGVhZGVyIiwibWVtbyIsInN0ciIsImVuY29kZVVSSUNvbXBvbmVudCIsImVzY2FwZSIsImNvbmZpZyIsInVybHMiLCJfcXVlcnlQYXJhbXNXaXRoQXV0aFRva2VuVXJsIiwiYXV0aFVybCIsIm9hdXRoQmluZGluZyIsIndoaXRlbGlzdGVkUXVlcnlQYXJhbXMiLCJyZWRpcmVjdFVybE9iaiIsInByZXYiLCJwYXJhbSIsIl9yZXF1ZXN0SGFuZGxlcnMiLCJzZXJ2aWNlIiwiU2VydmljZUNvbmZpZ3VyYXRpb24iLCJjb25maWd1cmF0aW9ucyIsImZpbmRPbmVBc3luYyIsInNlcnZpY2VOYW1lIiwiQ29uZmlnRXJyb3IiLCJjcmVkZW50aWFsU2VjcmV0IiwicmVxdWVzdFRva2VuQW5kUmVkaXJlY3QiLCJfcmVkaXJlY3RVcmkiLCJzdGF0ZSIsImNvcmRvdmEiLCJhbmRyb2lkIiwiX3N0b3JlUmVxdWVzdFRva2VuIiwiX2NyZWRlbnRpYWxUb2tlbkZyb21RdWVyeSIsInJlZGlyZWN0VXJsIiwiYXV0aFBhcmFtcyIsImF1dGhlbnRpY2F0ZSIsIndyaXRlSGVhZCIsImVuZCIsInJlcXVlc3RUb2tlbkluZm8iLCJfcmV0cmlldmVSZXF1ZXN0VG9rZW4iLCJvYXV0aFJlc3VsdCIsImhhbmRsZU9hdXRoUmVxdWVzdCIsImNyZWRlbnRpYWxUb2tlbiIsIl9zdG9yZVBlbmRpbmdDcmVkZW50aWFsIiwic2VydmljZURhdGEiLCJvcHRpb25zIiwiX3JlbmRlck9hdXRoUmVzdWx0cyIsIl9wZW5kaW5nUmVxdWVzdFRva2VucyIsIk1vbmdvIiwiQ29sbGVjdGlvbiIsIl9wcmV2ZW50QXV0b3B1Ymxpc2giLCJjcmVhdGVJbmRleEFzeW5jIiwidW5pcXVlIiwiX2NsZWFuU3RhbGVSZXN1bHRzIiwidGltZUN1dG9mZiIsInNldE1pbnV0ZXMiLCJnZXRNaW51dGVzIiwicmVtb3ZlQXN5bmMiLCJjcmVhdGVkQXQiLCIkbHQiLCJfY2xlYW51cEhhbmRsZSIsIk1ldGVvciIsInNldEludGVydmFsIiwiY2hlY2siLCJTdHJpbmciLCJ1cHNlcnRBc3luYyIsInNlYWxTZWNyZXQiLCJwZW5kaW5nUmVxdWVzdFRva2VuIiwiX2lkIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQTRCO0FBQ1U7QUFDVjtBQUU1QixpRUFBaUU7QUFDakUsNkJBQTZCO0FBQzdCLEVBQUU7QUFDRix5QkFBeUI7QUFDekIsK0NBQStDO0FBQy9DLDZDQUE2QztBQUM3Qyx1QkFBdUI7QUFDdkIsaUNBQWlDO0FBQ2pDLDhCQUE4QjtBQUM5QixnQ0FBZ0M7QUFDaEMsaUNBQWlDO0FBQ2pDLE9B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RVgscUVBQXFFO1FBQ3JFLG1FQUFtRTtRQUNuRSw4Q0FBOEM7UUFDOUMsTUFBTXpHLE1BQU13RixxQkFBcUIsQ0FBQ2tCLFdBQVcsQ0FBQztZQUM1Qy9HO1FBQ0YsR0FBRztZQUNEQTtZQUNBOUMsY0FBY21ELE1BQU0yRyxVQUFVLENBQUM5SjtZQUMvQlUsb0JBQW9CeUMsTUFBTTJHLFVBQVUsQ0FBQ3BKO1lBQ3JDNEksV0FBVyxJQUFJbkg7UUFDakI7SUFDRjtBQUdBLGtGQUFrRjtBQUNsRiw4RUFBOEU7QUFDOUUsRUFBRTtBQUNGLHNCQUFzQjtBQUN0QixFQUFFO0FBQ0ZnQixNQUFNZ0YscUJBQXFCLEdBQUcsQ0FBTXJGO1FBQ2xDNkcsTUFBTTdHLEtBQUs4RztRQUVYLE1BQU1HLHNCQUF1QixNQUFNNUcsTUFBTXdGLHFCQUFxQixDQUFDekIsWUFBWSxDQUFDO1lBQUVwRSxLQUFLQTtRQUFJO1FBQ3ZGLElBQUlpSCxxQkFBcUI7WUFDdkIsTUFBTTVHLE1BQU13RixxQkFBcUIsQ0FBQ1UsV0FBVyxDQUFDO2dCQUFFVyxLQUFLRCxvQkFBb0JDLEdBQUc7WUFBQztZQUM3RSxPQUFPO2dCQUNMaEssY0FBY21ELE1BQU1DLFVBQVUsQ0FBQzJHLG9CQUFvQi9KLFlBQVk7Z0JBQy9EVSxvQkFBb0J5QyxNQUFNQyxVQUFVLENBQ2xDMkcsb0JBQW9Cckosa0JBQWtCO1lBQzFDO1FBQ0YsT0FBTztZQUNMLE9BQU8yRTtRQUNUO0lBQ0YiLCJmaWxlIjoiL3BhY2thZ2VzL29hdXRoMS5qcyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCBjcnlwdG8gZnJvbSAnY3J5cHRvJztcbmltcG9ydCBxdWVyeXN0cmluZyBmcm9tICdxdWVyeXN0cmluZyc7XG5pbXBvcnQgdXJsTW9kdWxlIGZyb20gJ3VybCc7XG5cbi8vIEFuIE9BdXRoMSB3cmFwcGVyIGFyb3VuZCBodHRwIGNhbGxzIHdoaWNoIGhlbHBzIGdldCB0b2tlbnMgYW5kXG4vLyB0YWtlcyBjYXJlIG9mIEhUVFAgaGVhZGVyc1xuLy9cbi8vIEBwYXJhbSBjb25maWcge09iamVjdH1cbi8vICAgLSBjb25zdW1lcktleSAoU3RyaW5nKTogb2F1dGggY29uc3VtZXIga2V5XG4vLyAgIC0gc2VjcmV0IChTdHJpbmcpOiBvYXV0aCBjb25zdW1lciBzZWNyZXRcbi8vIEBwYXJhbSB1cmxzIHtPYmplY3R9XG4vLyAgIC0gcmVxdWVzdFRva2VuIChTdHJpbmcpOiB1cmxcbi8vICAgLSBhdXRob3JpemUgKFN0cmluZyk6IHVybFxuLy8gICAtIGFjY2Vzc1Rva2VuIChTdHJpbmcpOiB1cmxcbi8vICAgLSBhdXRoZW50aWNhdGUgKFN0cmluZyk6IHVybFxuZXhwb3J0IGNsYXNzIE9BdXRoMUJpbmRpbmcge1xuICBjb25zdHJ1Y3Rvcihjb25maWcsIHVybHMpIHtcbiAgICB0aGlzLl9jb25maWcgPSBjb25maWc7XG4gICAgdGhpcy5fdXJscyA9IHVybHM7XG4gIH1cblxuICBhc3luYyBwcmVwYXJlUmVxdWVzdFRva2VuKGNhbGxiYWNrVXJsKSB7XG4gICAgY29uc3QgaGVhZGVycyA9IHRoaXMuX2J1aWxkSGVhZGVyKHtcbiAgICAgIG9hdXRoX2NhbGxiYWNrOiBjYWxsYmFja1VybFxuICAgIH0pO1xuXG4gICAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCB0aGlzLl9jYWxsKHttZXRob2Q6ICdQT1NUJywgdXJsOiB0aGlzLl91cmxzLnJlcXVlc3RUb2tlbiwgaGVhZGVyc30pO1xuICAgIGNvbnN0IHRva2VucyA9IHF1ZXJ5c3RyaW5nLnBhcnNlKHJlc3BvbnNlLmNvbnRlbnQpO1xuXG4gICAgaWYgKCEgdG9rZW5zLm9hdXRoX2NhbGxiYWNrX2NvbmZpcm1lZClcbiAgICAgIHRocm93IE9iamVjdC5hc3NpZ24obmV3IEVycm9yKFwib2F1dGhfY2FsbGJhY2tfY29uZmlybWVkIGZhbHNlIHdoZW4gcmVxdWVzdGluZyBvYXV0aDEgdG9rZW5cIiksXG4gICAgICAgICAgICAgICAgICAgICAgICAgICAgICAge3Jlc3BvbnNlOiByZXNwb25zZX0pO1xuXG4gICAgdGhpcy5yZXF1ZXN0VG9rZW4gPSB0b2tlbnMub2F1dGhfdG9rZW47XG4gICAgdGhpcy5yZXF1ZXN0VG9rZW5TZWNyZXQgPSB0b2tlbnMub2F1dGhfdG9rZW5fc2VjcmV0O1xuICB9XG5cbiAgYXN5bmMgcHJlcGFyZUFjY2Vzc1Rva2VuKHF1ZXJ5LCByZXF1ZXN0VG9rZW5TZWNyZXQpIHtcbiAgICAvLyBzdXBwb3J0IGltcGxlbWVudGF0aW9ucyB0aGF0IHVzZSByZXF1ZXN0IHRva2VuIHNlY3JldHMuIFRoaXMgaXNcbiAgICAvLyByZWFkIGJ5IHRoaXMuX2NhbGwuXG4gICAgLy9cbiAgICAvLyBYWFggbWFrZSBpdCBhIHBhcmFtIHRvIGNhbGwsIG5vdCBzb21ldGhpbmcgc3Rhc2hlZCBvbiBzZWxmPyBJdCdzXG4gICAgLy8ga2luZGEgY29uZnVzaW5nIHJpZ2h0IG5vdywgZXZlcnl0aGluZyBleGNlcHQgdGhpcyBpcyBwYXNzZWQgYXNcbiAgICAvLyBhcmd1bWVudHMsIGJ1dCB0aGlzIGlzIHN0b3JlZC5cbiAgICBpZiAocmVxdWVzdFRva2VuU2VjcmV0KVxuICAgICAgdGhpcy5hY2Nlc3NUb2tlblNlY3JldCA9IHJlcXVlc3RUb2tlblNlY3JldDtcblxuICAgIGNvbnN0IGhlYWRlcnMgPSB0aGlzLl9idWlsZEhlYWRlcih7XG4gICAgICBvYXV0aF90b2tlbjogcXVlcnkub2F1dGhfdG9rZW4sXG4gICAgICBvYXV0aF92ZXJpZmllcjogcXVlcnkub2F1dGhfdmVyaWZpZXJcbiAgICB9KTtcblxuICAgIGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgdGhpcy5fY2FsbCh7IG1ldGhvZDogJ1BPU1QnLCB1cmw6IHRoaXMuX3VybHMuYWNjZXNzVG9rZW4sIGhlYWRlcnMgfSk7XG4gICAgY29uc3QgdG9rZW5zID0gcXVlcnlzdHJpbmcucGFyc2UocmVzcG9uc2UuY29udGVudCk7XG5cbiAgICBpZiAoISB0b2tlbnMub2F1dGhfdG9rZW4gfHwgISB0b2tlbnMub2F1dGhfdG9rZW5fc2VjcmV0KSB7XG4gICAgICBjb25zdCBlcnJvciA9IG5ldyBFcnJvcihcIm1pc3Npbmcgb2F1dGggdG9rZW4gb3Igc2VjcmV0XCIpO1xuICAgICAgLy8gV2UgcHJvdmlkZSByZXNwb25zZSBvbmx5IGlmIG5vIHRva2VuIGlzIGF2YWlsYWJsZSwgd2UgZG8gbm90IHdhbnQgdG8gbGVhayBhbnkgdG9rZW5zXG4gICAgICBpZiAoISB0b2tlbnMub2F1dGhfdG9rZW4gJiYgISB0b2tlbnMub2F1dGhfdG9rZW5fc2VjcmV0KSB7XG4gICAgICAgIE9iamVjdC5hc3NpZ24oZXJyb3IsIHtyZXNwb25zZTogcmVzcG9uc2V9KTtcbiAgICAgIH1cbiAgICAgIHRocm93IGVycm9yO1xuICAgIH1cblxuICAgIHRoaXMuYWNjZXNzVG9rZW4gPSB0b2tlbnMub2F1dGhfdG9rZW47XG4gICAgdGhpcy5hY2Nlc3NUb2tlblNlY3JldCA9IHRva2Vucy5vYXV0aF90b2tlbl9zZWNyZXQ7XG4gIH1cblxuICBhc3luYyBjYWxsQXN5bmMobWV0aG9kLCB1cmwsIHBhcmFtcywgY2FsbGJhY2spIHtcbiAgICBjb25zdCBoZWFkZXJzID0gdGhpcy5fYnVpbGRIZWFkZXIoe1xuICAgICAgb2F1dGhfdG9rZW46IHRoaXMuYWNjZXNzVG9rZW5cbiAgICB9KTtcblxuICAgIGlmKCEgcGFyYW1zKSB7XG4gICAgICBwYXJhbXMgPSB7fTtcbiAgICB9XG5cbiAgICByZXR1cm4gdGhpcy5fY2FsbCh7IG1ldGhvZCwgdXJsLCBoZWFkZXJzLCBwYXJhbXMsIGNhbGxiYWNrIH0pO1xuICB9XG5cbiAgYXN5bmMgZ2V0QXN5bmModXJsLCBwYXJhbXMsIGNhbGxiYWNrKSB7XG4gICAgcmV0dXJuIHRoaXMuY2FsbEFzeW5jKCdHRVQnLCB1cmwsIHBhcmFtcywgY2FsbGJhY2spO1xuICB9XG5cbiAgYXN5bmMgcG9zdEFzeW5jKHVybCwgcGFyYW1zLCBjYWxsYmFjaykge1xuICAgIHJldHVybiB0aGlzLmNhbGxBc3luYygnUE9TVCcsIHVybCwgcGFyYW1zLCBjYWxsYmFjayk7XG4gIH1cblxuICBnZXQodXJsLCBwYXJhbXMsIGNhbGxiYWNrKSB7XG4gICAgLy8gUmVxdWlyZSBjaGFuZ2VzIHdoZW4gcmVtb3ZlIEZpYmVycy4gRXhwb3NlZCB0byBwdWJsaWMgYXBpLlxuICAgIHJldHVybiB0aGlzLmNhbGwoJ0dFVCcsIHVybCwgcGFyYW1zLCBjYWxsYmFjayk7XG4gIH1cblxuICBwb3N0KHVybCwgcGFyYW1zLCBjYWxsYmFjaykge1xuICAgIC8vIFJlcXVpcmUgY2hhbmdlcyB3aGVuIHJlbW92ZSBGaWJlcnMuIEV4cG9zZWQgdG8gcHVibGljIGFwaS5cbiAgICByZXR1cm4gdGhpcy5jYWxsKCdQT1NUJywgdXJsLCBwYXJhbXMsIGNhbGxiYWNrKTtcbiAgfVxuXG4gIF9idWlsZEhlYWRlcihoZWFkZXJzKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIG9hdXRoX2NvbnN1bWVyX2tleTogdGhpcy5fY29uZmlnLmNvbnN1bWVyS2V5LFxuICAgICAgb2F1dGhfbm9uY2U6IFJhbmRvbS5zZWNyZXQoKS5yZXBsYWNlKC9cXFcvZywgJycpLFxuICAgICAgb2F1dGhfc2lnbmF0dXJlX21ldGhvZDogJ0hNQUMtU0hBMScsXG4gICAgICBvYXV0aF90aW1lc3RhbXA6IChuZXcgRGF0ZSgpLnZhbHVlT2YoKS8xMDAwKS50b0ZpeGVkKCkudG9TdHJpbmcoKSxcbiAgICAgIG9hdXRoX3ZlcnNpb246ICcxLjAnLFxuICAgICAgLi4uaGVhZGVycyxcbiAgICB9XG4gIH1cblxuICBfZ2V0U2lnbmF0dXJlKG1ldGhvZCwgdXJsLCByYXdIZWFkZXJzLCBhY2Nlc3NUb2tlblNlY3JldCwgcGFyYW1zKSB7XG4gICAgY29uc3QgaGVhZGVycyA9IHRoaXMuX2VuY29kZUhlYWRlcih7IC4uLnJhd0hlYWRlcnMsIC4uLnBhcmFtcyB9KTtcblxuICAgIGNvbnN0IHBhcmFtZXRlcnMgPSBPYmplY3Qua2V5cyhoZWFkZXJzKS5tYXAoa2V5ID0+IGAke2tleX09JHtoZWFkZXJzW2tleV19YClcbiAgICAgIC5zb3J0KCkuam9pbignJicpO1xuXG4gICAgY29uc3Qgc2lnbmF0dXJlQmFzZSA9IFtcbiAgICAgIG1ldGhvZCxcbiAgICAgIHRoaXMuX2VuY29kZVN0cmluZyh1cmwpLFxuICAgICAgdGhpcy5fZW5jb2RlU3RyaW5nKHBhcmFtZXRlcnMpXG4gICAgXS5qb2luKCcmJyk7XG5cbiAgICBjb25zdCBzZWNyZXQgPSBPQXV0aC5vcGVuU2VjcmV0KHRoaXMuX2NvbmZpZy5zZWNyZXQpO1xuXG4gICAgbGV0IHNpZ25pbmdLZXkgPSBgJHt0aGlzLl9lbmNvZGVTdHJpbmcoc2VjcmV0KX0mYDtcbiAgICBpZiAoYWNjZXNzVG9rZW5TZWNyZXQpXG4gICAgICBzaWduaW5nS2V5ICs9IHRoaXMuX2VuY29kZVN0cmluZyhhY2Nlc3NUb2tlblNlY3JldCk7XG5cbiAgICByZXR1cm4gY3J5cHRvLmNyZWF0ZUhtYWMoJ1NIQTEnLCBzaWduaW5nS2V5KS51cGRhdGUoc2lnbmF0dXJlQmFzZSkuZGlnZXN0KCdiYXNlNjQnKTtcbiAgfTtcblxuICBhc3luYyBfY2FsbCh7bWV0aG9kLCB1cmwsIGhlYWRlcnMgPSB7fSwgcGFyYW1zID0ge30sIGNhbGxiYWNrfSkge1xuICAgIC8vIGFsbCBVUkxzIHRvIGJlIGZ1bmN0aW9ucyB0byBzdXBwb3J0IHBhcmFtZXRlcnMvY3VzdG9taXphdGlvblxuICAgIGlmKHR5cGVvZiB1cmwgPT09IFwiZnVuY3Rpb25cIikge1xuICAgICAgdXJsID0gdXJsKHRoaXMpO1xuICAgIH1cblxuICAgIC8vIEV4dHJhY3QgYWxsIHF1ZXJ5IHN0cmluZyBwYXJhbWV0ZXJzIGZyb20gdGhlIHByb3ZpZGVkIFVSTFxuICAgIGNvbnN0IHBhcnNlZFVybCA9IHVybE1vZHVsZS5wYXJzZSh1cmwsIHRydWUpO1xuICAgIC8vIE1lcmdlIHRoZW0gaW4gYSB3YXkgdGhhdCBwYXJhbXMgZ2l2ZW4gdG8gdGhlIG1ldGhvZCBjYWxsIGhhdmUgcHJlY2VkZW5jZVxuICAgIHBhcmFtcyA9IHsgLi4ucGFyc2VkVXJsLnF1ZXJ5LCAuLi5wYXJhbXMgfTtcblxuICAgIC8vIFJlY29uc3RydWN0IHRoZSBVUkwgYmFjayB3aXRob3V0IGFueSBxdWVyeSBzdHJpbmcgcGFyYW1ldGVyc1xuICAgIC8vICh0aGV5IGFyZSBub3cgaW4gcGFyYW1zKVxuICAgIHBhcnNlZFVybC5xdWVyeSA9IHt9O1xuICAgIHBhcnNlZFVybC5zZWFyY2ggPSAnJztcbiAgICB1cmwgPSB1cmxNb2R1bGUuZm9ybWF0KHBhcnNlZFVybCk7XG5cbiAgICAvLyBHZXQgdGhlIHNpZ25hdHVyZVxuICAgIGhlYWRlcnMub2F1dGhfc2lnbmF0dXJlID1cbiAgICAgIHRoaXMuX2dldFNpZ25hdHVyZShtZXRob2QsIHVybCwgaGVhZGVycywgdGhpcy5hY2Nlc3NUb2tlblNlY3JldCwgcGFyYW1zKTtcblxuICAgIC8vIE1ha2UgYSBhdXRob3JpemF0aW9uIHN0cmluZyBhY2NvcmRpbmcgdG8gb2F1dGgxIHNwZWNcbiAgICBjb25zdCBhdXRoU3RyaW5nID0gdGhpcy5fZ2V0QXV0aEhlYWRlclN0cmluZyhoZWFkZXJzKTtcbiAgICAvLyBNYWtlIHNpZ25lZCByZXF1ZXN0XG4gICAgcmV0dXJuIE9BdXRoLl9mZXRjaCh1cmwsIG1ldGhvZCwge1xuICAgICAgaGVhZGVyczoge1xuICAgICAgICBBdXRob3JpemF0aW9uOiBhdXRoU3RyaW5nLFxuICAgICAgICAuLi4obWV0aG9kLnRvVXBwZXJDYXNlKCkgPT09ICdQT1NUJyA/IHsgJ0NvbnRlbnQtVHlwZSc6ICdhcHBsaWNhdGlvbi94LXd3dy1mb3JtLXVybGVuY29kZWQnIH0gOiB7fSlcbiAgICAgIH0sXG4gICAgICAuLi4obWV0aG9kLnRvVXBwZXJDYXNlKCkgPT09ICdQT1NUJyA/XG4gICAgICAgIHsgYm9keTogT0F1dGguX2FkZFZhbHVlc1RvUXVlcnlQYXJhbXMocGFyYW1zKS50b1N0cmluZygpIH1cbiAgICAgICAgOiB7IHF1ZXJ5UGFyYW1zOiBwYXJhbXMgfSlcbiAgICB9KS50aGVuKChyZXMpID0+XG4gICAgICAgIHJlcy50ZXh0KCkudGhlbigoY29udGVudCkgPT4ge1xuICAgICAgICAgIGNvbnN0IHJlc3BvbnNlSGVhZGVycyA9IEFycmF5LmZyb20ocmVzLmhlYWRlcnMuZW50cmllcygpKS5yZWR1Y2UoXG4gICAgICAgICAgICAoYWNjLCBba2V5LCB2YWxdKSA9PiB7XG4gICAgICAgICAgICAgIHJldHVybiB7IC4uLmFjYywgW2tleS50b0xvd2VyQ2FzZSgpXTogdmFsIH07XG4gICAgICAgICAgICB9LFxuICAgICAgICAgICAge31cbiAgICAgICAgICApO1xuICAgICAgICAgIGNvbnN0IGRhdGEgPSByZXNwb25zZUhlYWRlcnNbJ2NvbnRlbnQtdHlwZSddLmluY2x1ZGVzKCdhcHBsaWNhdGlvbi9qc29uJykgP1xuICAgICAgICAgICAgSlNPTi5wYXJzZShjb250ZW50KSA6IHVuZGVmaW5lZDtcbiAgICAgICAgICByZXR1cm4gIHtcbiAgICAgICAgICAgIGNvbnRlbnQ6IGRhdGEgPyAnJyA6IGNvbnRlbnQsXG4gICAgICAgICAgICBkYXRhLFxuICAgICAgICAgICAgaGVhZGVyczogeyAuLi5yZXNwb25zZUhlYWRlcnMsIG5vbmNlOiBoZWFkZXJzLm9hdXRoX25vbmNlIH0sXG4gICAgICAgICAgICByZWRpcmVjdGVkOiByZXMucmVkaXJlY3RlZCxcbiAgICAgICAgICAgIG9rOiByZXMub2ssXG4gICAgICAgICAgICBzdGF0dXNDb2RlOiByZXMuc3RhdHVzLFxuICAgICAgICAgIH07XG4gICAgICAgIH0pXG4gICAgICApXG4gICAgICAudGhlbigocmVzcG9uc2UpID0+IHtcbiAgICAgICAgaWYgKGNhbGxiYWNrKSB7XG4gICAgICAgICAgY2FsbGJhY2sodW5kZWZpbmVkLCByZXNwb25zZSk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuIHJlc3BvbnNlO1xuICAgICAgfSlcbiAgICAgIC5jYXRjaCgoZXJyKSA9PiB7XG4gICAgICAgIGlmIChjYWxsYmFjaykge1xuICAgICAgICAgIGNhbGxiYWNrKGVycik7XG4gICAgICAgIH1cbiAgICAgICAgY29uc29sZS5sb2coeyBlcnIgfSk7XG4gICAgICAgIHRocm93IE9iamVjdC5hc3NpZ24oXG4gICAgICAgICAgbmV3IEVycm9yKGBGYWlsZWQgdG8gc2VuZCBPQXV0aDEgcmVxdWVzdCB0byAke3VybH0uICR7ZXJyLm1lc3NhZ2V9YCksXG4gICAgICAgICAgeyByZXNwb25zZTogZXJyLnJlc3BvbnNlIH1cbiAgICAgICAgKTtcbiAgICAgIH0pO1xuICB9XG5cbiAgX2VuY29kZUhlYWRlcihoZWFkZXIpIHtcbiAgICByZXR1cm4gT2JqZWN0LmtleXMoaGVhZGVyKS5yZWR1Y2UoKG1lbW8sIGtleSkgPT4ge1xuICAgICAgbWVtb1t0aGlzLl9lbmNvZGVTdHJpbmcoa2V5KV0gPSB0aGlzLl9lbmNvZGVTdHJpbmcoaGVhZGVyW2tleV0pO1xuICAgICAgcmV0dXJuIG1lbW87XG4gICAgfSwge30pO1xuICB9O1xuXG4gIF9lbmNvZGVTdHJpbmcoc3RyKSB7XG4gICAgcmV0dXJuIGVuY29kZVVSSUNvbXBvbmVudChzdHIpLnJlcGxhY2UoL1shJygpXS9nLCBlc2NhcGUpLnJlcGxhY2UoL1xcKi9nLCBcIiUyQVwiKTtcbiAgfTtcblxuICBfZ2V0QXV0aEhlYWRlclN0cmluZyhoZWFkZXJzKSB7XG4gICAgcmV0dXJuICdPQXV0aCAnICsgIE9iamVjdC5rZXlzKGhlYWRlcnMpLm1hcChrZXkgPT5cbiAgICAgIGAke3RoaXMuX2VuY29kZVN0cmluZyhrZXkpfT1cIiR7dGhpcy5fZW5jb2RlU3RyaW5nKGhlYWRlcnNba2V5XSl9XCJgXG4gICAgKS5zb3J0KCkuam9pbignLCAnKTtcbiAgfTtcblxufTtcbiIsImltcG9ydCB1cmwgZnJvbSAndXJsJztcbmltcG9ydCB7IE9BdXRoMUJpbmRpbmcgfSBmcm9tICcuL29hdXRoMV9iaW5kaW5nJztcblxuT0F1dGguX3F1ZXJ5UGFyYW1zV2l0aEF1dGhUb2tlblVybCA9IChhdXRoVXJsLCBvYXV0aEJpbmRpbmcsIHBhcmFtcyA9IHt9LCB3aGl0ZWxpc3RlZFF1ZXJ5UGFyYW1zID0gW10pID0+IHtcbiAgY29uc3QgcmVkaXJlY3RVcmxPYmogPSB1cmwucGFyc2UoYXV0aFVybCwgdHJ1ZSk7XG5cbiAgT2JqZWN0LmFzc2lnbihcbiAgICByZWRpcmVjdFVybE9iai5xdWVyeSxcbiAgICB3aGl0ZWxpc3RlZFF1ZXJ5UGFyYW1zLnJlZHVjZSgocHJldiwgcGFyYW0pID0+XG4gICAgICBwYXJhbXMucXVlcnlbcGFyYW1dID8geyAuLi5wcmV2LCBwYXJhbTogcGFyYW1zLnF1ZXJ5W3BhcmFtXSB9IDogcHJldixcbiAgICAgIHt9XG4gICAgKSxcbiAgICB7XG4gICAgICBvYXV0aF90b2tlbjogb2F1dGhCaW5kaW5nLnJlcXVlc3RUb2tlbixcbiAgICB9XG4gICk7XG5cbiAgLy8gQ2xlYXIgdGhlIGBzZWFyY2hgIHNvIGl0IGlzIHJlYnVpbHQgYnkgTm9kZSdzIGB1cmxgIGZyb20gdGhlIGBxdWVyeWAgYWJvdmUuXG4gIC8vIFVzaW5nIHByZXZpb3VzIHZlcnNpb25zIG9mIHRoZSBOb2RlIGB1cmxgIG1vZHVsZSwgdGhpcyB3YXMganVzdCBzZXQgdG8gXCJcIlxuICAvLyBIb3dldmVyLCBOb2RlIDYgZG9jcyBzZWVtIHRvIGluZGljYXRlIHRoYXQgdGhpcyBzaG91bGQgYmUgYHVuZGVmaW5lZGAuXG4gIGRlbGV0ZSByZWRpcmVjdFVybE9iai5zZWFyY2g7XG5cbiAgLy8gUmVjb25zdHJ1Y3QgdGhlIFVSTCBiYWNrIHdpdGggcHJvdmlkZWQgcXVlcnkgcGFyYW1ldGVycyBtZXJnZWQgd2l0aCBvYXV0aF90b2tlblxuICByZXR1cm4gdXJsLmZvcm1hdChyZWRpcmVjdFVybE9iaik7XG59O1xuXG4vLyBjb25uZWN0IG1pZGRsZXdhcmVcbk9BdXRoLl9yZXF1ZXN0SGFuZGxlcnNbJzEnXSA9IGFzeW5jIChzZXJ2aWNlLCBxdWVyeSwgcmVzKSA9PiB7XG4gIGNvbnN0IGNvbmZpZyA9IGF3YWl0IFNlcnZpY2VDb25maWd1cmF0aW9uLmNvbmZpZ3VyYXRpb25zLmZpbmRPbmVBc3luYyh7c2VydmljZTogc2VydmljZS5zZXJ2aWNlTmFtZX0pO1xuICBpZiAoISBjb25maWcpIHtcbiAgICB0aHJvdyBuZXcgU2VydmljZUNvbmZpZ3VyYXRpb24uQ29uZmlnRXJyb3Ioc2VydmljZS5zZXJ2aWNlTmFtZSk7XG4gIH1cblxuICBjb25zdCB7IHVybHMgfSA9IHNlcnZpY2U7XG4gIGNvbnN0IG9hdXRoQmluZGluZyA9IG5ldyBPQXV0aDFCaW5kaW5nKGNvbmZpZywgdXJscyk7XG5cbiAgbGV0IGNyZWRlbnRpYWxTZWNyZXQ7XG5cbiAgaWYgKHF1ZXJ5LnJlcXVlc3RUb2tlbkFuZFJlZGlyZWN0KSB7XG4gICAgLy8gc3RlcCAxIC0gZ2V0IGFuZCBzdG9yZSBhIHJlcXVlc3QgdG9rZW5cbiAgICBjb25zdCBjYWxsYmFja1VybCA9IE9BdXRoLl9yZWRpcmVjdFVyaShzZXJ2aWNlLnNlcnZpY2VOYW1lLCBjb25maWcsIHtcbiAgICAgIHN0YXRlOiBxdWVyeS5zdGF0ZSxcbiAgICAgIGNvcmRvdmE6IChxdWVyeS5jb3Jkb3ZhID09PSBcInRydWVcIiksXG4gICAgICBhbmRyb2lkOiAocXVlcnkuYW5kcm9pZCA9PT0gXCJ0cnVlXCIpXG4gICAgfSk7XG5cbiAgICAvLyBHZXQgYSByZXF1ZXN0IHRva2VuIHRvIHN0YXJ0IGF1dGggcHJvY2Vzc1xuICAgIGF3YWl0IG9hdXRoQmluZGluZy5wcmVwYXJlUmVxdWVzdFRva2VuKGNhbGxiYWNrVXJsKTtcblxuICAgIC8vIEtlZXAgdHJhY2sgb2YgcmVxdWVzdCB0b2tlbiBzbyB3ZSBjYW4gdmVyaWZ5IGl0IG9uIHRoZSBuZXh0IHN0ZXBcbiAgICBhd2FpdCBPQXV0aC5fc3RvcmVSZXF1ZXN0VG9rZW4oXG4gICAgICBPQXV0aC5fY3JlZGVudGlhbFRva2VuRnJvbVF1ZXJ5KHF1ZXJ5KSxcbiAgICAgIG9hdXRoQmluZGluZy5yZXF1ZXN0VG9rZW4sXG4gICAgICBvYXV0aEJpbmRpbmcucmVxdWVzdFRva2VuU2VjcmV0KTtcblxuICAgIC8vIHN1cHBvcnQgZm9yIHNjb3BlL25hbWUgcGFyYW1ldGVyc1xuICAgIGxldCByZWRpcmVjdFVybDtcbiAgICBjb25zdCBhdXRoUGFyYW1zID0geyBxdWVyeSB9O1xuXG4gICAgaWYodHlwZW9mIHVybHMuYXV0aGVudGljYXRlID09PSBcImZ1bmN0aW9uXCIpIHtcbiAgICAgIHJlZGlyZWN0VXJsID0gdXJscy5hdXRoZW50aWNhdGUob2F1dGhCaW5kaW5nLCBhdXRoUGFyYW1zKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmVkaXJlY3RVcmwgPSBPQXV0aC5fcXVlcnlQYXJhbXNXaXRoQXV0aFRva2VuVXJsKFxuICAgICAgICB1cmxzLmF1dGhlbnRpY2F0ZSxcbiAgICAgICAgb2F1dGhCaW5kaW5nLFxuICAgICAgICBhdXRoUGFyYW1zXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIHJlZGlyZWN0IHRvIHByb3ZpZGVyIGxvZ2luLCB3aGljaCB3aWxsIHJlZGlyZWN0IGJhY2sgdG8gXCJzdGVwIDJcIiBiZWxvd1xuXG4gICAgcmVzLndyaXRlSGVhZCgzMDIsIHsnTG9jYXRpb24nOiByZWRpcmVjdFVybH0pO1xuICAgIHJlcy5lbmQoKTtcbiAgfSBlbHNlIHtcbiAgICAvLyBzdGVwIDIsIHJlZGlyZWN0ZWQgZnJvbSBwcm92aWRlciBsb2dpbiAtIHN0b3JlIHRoZSByZXN1bHRcbiAgICAvLyBhbmQgY2xvc2UgdGhlIHdpbmRvdyB0byBhbGxvdyB0aGUgbG9naW4gaGFuZGxlciB0byBwcm9jZWVkXG5cbiAgICAvLyBHZXQgdGhlIHVzZXIncyByZXF1ZXN0IHRva2VuIHNvIHdlIGNhbiB2ZXJpZnkgaXQgYW5kIGNsZWFyIGl0XG4gICAgY29uc3QgcmVxdWVzdFRva2VuSW5mbyA9IGF3YWl0IE9BdXRoLl9yZXRyaWV2ZVJlcXVlc3RUb2tlbihcbiAgICAgIE9BdXRoLl9jcmVkZW50aWFsVG9rZW5Gcm9tUXVlcnkocXVlcnkpKTtcblxuICAgIGlmICghIHJlcXVlc3RUb2tlbkluZm8pIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihcIlVuYWJsZSB0byByZXRyaWV2ZSByZXF1ZXN0IHRva2VuXCIpO1xuICAgIH1cblxuICAgIC8vIFZlcmlmeSB1c2VyIGF1dGhvcml6ZWQgYWNjZXNzIGFuZCB0aGUgb2F1dGhfdG9rZW4gbWF0Y2hlc1xuICAgIC8vIHRoZSByZXF1ZXN0VG9rZW4gZnJvbSBwcmV2aW91cyBzdGVwXG4gICAgaWYgKHF1ZXJ5Lm9hdXRoX3Rva2VuICYmIHF1ZXJ5Lm9hdXRoX3Rva2VuID09PSByZXF1ZXN0VG9rZW5JbmZvLnJlcXVlc3RUb2tlbikge1xuXG4gICAgICAvLyBQcmVwYXJlIHRoZSBsb2dpbiByZXN1bHRzIGJlZm9yZSByZXR1cm5pbmcuICBUaGlzIHdheSB0aGVcbiAgICAgIC8vIHN1YnNlcXVlbnQgY2FsbCB0byB0aGUgYGxvZ2luYCBtZXRob2Qgd2lsbCBiZSBpbW1lZGlhdGUuXG5cbiAgICAgIC8vIEdldCB0aGUgYWNjZXNzIHRva2VuIGZvciBzaWduaW5nIHJlcXVlc3RzXG4gICAgICBhd2FpdCBvYXV0aEJpbmRpbmcucHJlcGFyZUFjY2Vzc1Rva2VuKHF1ZXJ5LCByZXF1ZXN0VG9rZW5JbmZvLnJlcXVlc3RUb2tlblNlY3JldCk7XG5cbiAgICAgIC8vIFJ1biBzZXJ2aWNlLXNwZWNpZmljIGhhbmRsZXIuXG4gICAgICBjb25zdCBvYXV0aFJlc3VsdCA9IGF3YWl0IHNlcnZpY2UuaGFuZGxlT2F1dGhSZXF1ZXN0KFxuICAgICAgICBvYXV0aEJpbmRpbmcsIHsgcXVlcnk6IHF1ZXJ5IH0pO1xuXG4gICAgICBjb25zdCBjcmVkZW50aWFsVG9rZW4gPSBPQXV0aC5fY3JlZGVudGlhbFRva2VuRnJvbVF1ZXJ5KHF1ZXJ5KTtcbiAgICAgIGNyZWRlbnRpYWxTZWNyZXQgPSBSYW5kb20uc2VjcmV0KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSBsb2dpbiByZXN1bHQgc28gaXQgY2FuIGJlIHJldHJpZXZlZCBpbiBhbm90aGVyXG4gICAgICAvLyBicm93c2VyIHRhYiBieSB0aGUgcmVzdWx0IGhhbmRsZXJcbiAgICAgIGF3YWl0IE9BdXRoLl9zdG9yZVBlbmRpbmdDcmVkZW50aWFsKGNyZWRlbnRpYWxUb2tlbiwge1xuICAgICAgICBzZXJ2aWNlTmFtZTogc2VydmljZS5zZXJ2aWNlTmFtZSxcbiAgICAgICAgc2VydmljZURhdGE6IG9hdXRoUmVzdWx0LnNlcnZpY2VEYXRhLFxuICAgICAgICBvcHRpb25zOiBvYXV0aFJlc3VsdC5vcHRpb25zXG4gICAgICB9LCBjcmVkZW50aWFsU2VjcmV0KTtcbiAgICB9XG5cbiAgICAvLyBFaXRoZXIgY2xvc2UgdGhlIHdpbmRvdywgcmVkaXJlY3QsIG9yIHJlbmRlciBub3RoaW5nXG4gICAgLy8gaWYgYWxsIGVsc2UgZmFpbHNcbiAgICBhd2FpdCBPQXV0aC5fcmVuZGVyT2F1dGhSZXN1bHRzKHJlcywgcXVlcnksIGNyZWRlbnRpYWxTZWNyZXQpO1xuICB9XG59O1xuIiwiLy9cbi8vIF9wZW5kaW5nUmVxdWVzdFRva2VucyBhcmUgcmVxdWVzdCB0b2tlbnMgdGhhdCBoYXZlIGJlZW4gcmVjZWl2ZWRcbi8vIGJ1dCBub3QgeWV0IGZ1bGx5IGF1dGhvcml6ZWQgKHByb2Nlc3NlZCkuXG4vL1xuLy8gRHVyaW5nIHRoZSBvYXV0aDEgYXV0aG9yaXphdGlvbiBwcm9jZXNzLCB0aGUgTWV0ZW9yIEFwcCBvcGVuc1xuLy8gYSBwb3AtdXAsIHJlcXVlc3RzIGEgcmVxdWVzdCB0b2tlbiBmcm9tIHRoZSBvYXV0aDEgc2VydmljZSwgYW5kXG4vLyByZWRpcmVjdHMgdGhlIGJyb3dzZXIgdG8gdGhlIG9hdXRoMSBzZXJ2aWNlIGZvciB0aGUgdXNlclxuLy8gdG8gZ3JhbnQgYXV0aG9yaXphdGlvbi4gIFRoZSB1c2VyIGlzIHRoZW4gcmV0dXJuZWQgdG8gdGhlXG4vLyBNZXRlb3IgQXBwcycgY2FsbGJhY2sgdXJsIGFuZCB0aGUgcmVxdWVzdCB0b2tlbiBpcyB2ZXJpZmllZC5cbi8vXG4vLyBXaGVuIE1ldGVvciBBcHBzIHJ1biBvbiBtdWx0aXBsZSBzZXJ2ZXJzLCBpdCdzIHBvc3NpYmxlIHRoYXRcbi8vIDIgZGlmZmVyZW50IHNlcnZlcnMgbWF5IGJlIHVzZWQgdG8gZ2VuZXJhdGUgdGhlIHJlcXVlc3QgdG9rZW5cbi8vIGFuZCB0byB2ZXJpZnkgaXQgaW4gdGhlIGNhbGxiYWNrIG9uY2UgdGhlIHVzZXIgaGFzIGF1dGhvcml6ZWQuXG4vL1xuLy8gRm9yIHRoaXMgcmVhc29uLCB0aGUgX3BlbmRpbmdSZXF1ZXN0VG9rZW5zIGFyZSBzdG9yZWQgaW4gdGhlIGRhdGFiYXNlXG4vLyBzbyB0aGV5IGNhbiBiZSBzaGFyZWQgYWNyb3NzIE1ldGVvciBBcHAgc2VydmVycy5cbi8vXG4vLyBYWFggVGhpcyBjb2RlIGlzIGZhaXJseSBzaW1pbGFyIHRvIG9hdXRoL3BlbmRpbmdfY3JlZGVudGlhbHMuanMgLS1cbi8vIG1heWJlIHdlIGNhbiBjb21iaW5lIHRoZW0gc29tZWhvdy5cblxuLy8gQ29sbGVjdGlvbiBjb250YWluaW5nIHBlbmRpbmcgcmVxdWVzdCB0b2tlbnNcbi8vIEhhcyBrZXksIHJlcXVlc3RUb2tlbiwgcmVxdWVzdFRva2VuU2VjcmV0LCBhbmQgY3JlYXRlZEF0IGZpZWxkcy5cbk9BdXRoLl9wZW5kaW5nUmVxdWVzdFRva2VucyA9IG5ldyBNb25nby5Db2xsZWN0aW9uKFxuICBcIm1ldGVvcl9vYXV0aF9wZW5kaW5nUmVxdWVzdFRva2Vuc1wiLCB7XG4gICAgX3ByZXZlbnRBdXRvcHVibGlzaDogdHJ1ZVxuICB9KTtcblxuYXdhaXQgT0F1dGguX3BlbmRpbmdSZXF1ZXN0VG9rZW5zLmNyZWF0ZUluZGV4QXN5bmMoJ2tleScsIHsgdW5pcXVlOiB0cnVlIH0pO1xuYXdhaXQgT0F1dGguX3BlbmRpbmdSZXF1ZXN0VG9rZW5zLmNyZWF0ZUluZGV4QXN5bmMoJ2NyZWF0ZWRBdCcpO1xuXG5cblxuLy8gUGVyaW9kaWNhbGx5IGNsZWFyIG9sZCBlbnRyaWVzIHRoYXQgbmV2ZXIgZ290IGNvbXBsZXRlZFxuY29uc3QgX2NsZWFuU3RhbGVSZXN1bHRzID0gYXN5bmMgKCkgPT4ge1xuICAvLyBSZW1vdmUgcmVxdWVzdCB0b2tlbnMgb2xkZXIgdGhhbiA1IG1pbnV0ZVxuICBjb25zdCB0aW1lQ3V0b2ZmID0gbmV3IERhdGUoKTtcbiAgdGltZUN1dG9mZi5zZXRNaW51dGVzKHRpbWVDdXRvZmYuZ2V0TWludXRlcygpIC0gNSk7XG4gIGF3YWl0IE9BdXRoLl9wZW5kaW5nUmVxdWVzdFRva2Vucy5yZW1vdmVBc3luYyh7IGNyZWF0ZWRBdDogeyAkbHQ6IHRpbWVDdXRvZmYgfSB9KTtcbn07XG5jb25zdCBfY2xlYW51cEhhbmRsZSA9IE1ldGVvci5zZXRJbnRlcnZhbChfY2xlYW5TdGFsZVJlc3VsdHMsIDYwICogMTAwMCk7XG5cblxuLy8gU3RvcmVzIHRoZSBrZXkgYW5kIHJlcXVlc3QgdG9rZW4gaW4gdGhlIF9wZW5kaW5nUmVxdWVzdFRva2VucyBjb2xsZWN0aW9uLlxuLy8gV2lsbCB0aHJvdyBhbiBleGNlcHRpb24gaWYgYGtleWAgaXMgbm90IGEgc3RyaW5nLlxuLy9cbi8vIEBwYXJhbSBrZXkge3N0cmluZ31cbi8vIEBwYXJhbSByZXF1ZXN0VG9rZW4ge3N0cmluZ31cbi8vIEBwYXJhbSByZXF1ZXN0VG9rZW5TZWNyZXQge3N0cmluZ31cbi8vXG5PQXV0aC5fc3RvcmVSZXF1ZXN0VG9rZW4gPSBhc3luYyAoa2V5LCByZXF1ZXN0VG9rZW4sIHJlcXVlc3RUb2tlblNlY3JldCkgPT4ge1xuICBjaGVjayhrZXksIFN0cmluZyk7XG5cbiAgLy8gV2UgZG8gYW4gdXBzZXJ0IGhlcmUgaW5zdGVhZCBvZiBhbiBpbnNlcnQgaW4gY2FzZSB0aGUgdXNlciBoYXBwZW5zXG4gIC8vIHRvIHNvbWVob3cgc2VuZCB0aGUgc2FtZSBgc3RhdGVgIHBhcmFtZXRlciB0d2ljZSBkdXJpbmcgYW4gT0F1dGhcbiAgLy8gbG9naW47IHdlIGRvbid0IHdhbnQgYSBkdXBsaWNhdGUga2V5IGVycm9yLlxuICBhd2FpdCBPQXV0aC5fcGVuZGluZ1JlcXVlc3RUb2tlbnMudXBzZXJ0QXN5bmMoe1xuICAgIGtleSxcbiAgfSwge1xuICAgIGtleSxcbiAgICByZXF1ZXN0VG9rZW46IE9BdXRoLnNlYWxTZWNyZXQocmVxdWVzdFRva2VuKSxcbiAgICByZXF1ZXN0VG9rZW5TZWNyZXQ6IE9BdXRoLnNlYWxTZWNyZXQocmVxdWVzdFRva2VuU2VjcmV0KSxcbiAgICBjcmVhdGVkQXQ6IG5ldyBEYXRlKClcbiAgfSk7XG59O1xuXG5cbi8vIFJldHJpZXZlcyBhbmQgcmVtb3ZlcyBhIHJlcXVlc3QgdG9rZW4gZnJvbSB0aGUgX3BlbmRpbmdSZXF1ZXN0VG9rZW5zIGNvbGxlY3Rpb25cbi8vIFJldHVybnMgYW4gb2JqZWN0IGNvbnRhaW5pbmcgcmVxdWVzdFRva2VuIGFuZCByZXF1ZXN0VG9rZW5TZWNyZXQgcHJvcGVydGllc1xuLy9cbi8vIEBwYXJhbSBrZXkge3N0cmluZ31cbi8vXG5PQXV0aC5fcmV0cmlldmVSZXF1ZXN0VG9rZW4gPSBhc3luYyBrZXkgPT4ge1xuICBjaGVjayhrZXksIFN0cmluZyk7XG5cbiAgY29uc3QgcGVuZGluZ1JlcXVlc3RUb2tlbiA9ICBhd2FpdCBPQXV0aC5fcGVuZGluZ1JlcXVlc3RUb2tlbnMuZmluZE9uZUFzeW5jKHsga2V5OiBrZXkgfSk7XG4gIGlmIChwZW5kaW5nUmVxdWVzdFRva2VuKSB7XG4gICAgYXdhaXQgT0F1dGguX3BlbmRpbmdSZXF1ZXN0VG9rZW5zLnJlbW92ZUFzeW5jKHsgX2lkOiBwZW5kaW5nUmVxdWVzdFRva2VuLl9pZCB9KTtcbiAgICByZXR1cm4ge1xuICAgICAgcmVxdWVzdFRva2VuOiBPQXV0aC5vcGVuU2VjcmV0KHBlbmRpbmdSZXF1ZXN0VG9rZW4ucmVxdWVzdFRva2VuKSxcbiAgICAgIHJlcXVlc3RUb2tlblNlY3JldDogT0F1dGgub3BlblNlY3JldChcbiAgICAgICAgcGVuZGluZ1JlcXVlc3RUb2tlbi5yZXF1ZXN0VG9rZW5TZWNyZXQpXG4gICAgfTtcbiAgfSBlbHNlIHtcbiAgICByZXR1cm4gdW5kZWZpbmVkO1xuICB9XG59O1xuIl19
