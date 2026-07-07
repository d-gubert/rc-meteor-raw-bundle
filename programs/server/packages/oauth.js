Package["core-runtime"].queue("oauth",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var check = Package.check.check;
var Match = Package.check.Match;
var ECMAScript = Package.ecmascript.ECMAScript;
var URL = Package.url.URL;
var URLSearchParams = Package.url.URLSearchParams;
var RoutePolicy = Package.routepolicy.RoutePolicy;
var WebApp = Package.webapp.WebApp;
var WebAppInternals = Package.webapp.WebAppInternals;
var main = Package.webapp.main;
var MongoInternals = Package.mongo.MongoInternals;
var Mongo = Package.mongo.Mongo;
var CollectionExtensions = Package.mongo.CollectionExtensions;
var ServiceConfiguration = Package['service-configuration'].ServiceConfiguration;
var Log = Package.logging.Log;
var fetch = Package.fetch.fetch;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

/* Package-scope variables */
var OAuth, OAuthTest;

var require = meteorInstall({"node_modules":{"meteor":{"oauth":{"oauth_server.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// packages/oauth/oauth_server.js                                                                                    //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {"use strict"; try {let bodyParser;module.link('body-parser',{default(v){bodyParser=v}},0);if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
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
function _object_without_properties(source, excluded) {
    if (source == null) return {};
    var target = _object_without_properties_loose(source, excluded);
    var key, i;
    if (Object.getOwnPropertySymbols) {
        var sourceSymbolKeys = Object.getOwnPropertySymbols(source);
        for(i = 0; i < sourceSymbolKeys.length; i++){
            key = sourceSymbolKeys[i];
            if (excluded.indexOf(key) >= 0) continue;
            if (!Object.prototype.propertyIsEnumerable.call(source, key)) continue;
            target[key] = source[key];
        }
    }
    return target;
}
function _object_without_properties_loose(source, excluded) {
    if (source == null) return {};
    var target = {};
    var sourceKeys = Object.keys(source);
    var key, i;
    for(i = 0; i < sourceKeys.length; i++){
        key = sourceKeys[i];
        if (excluded.indexOf(key) >= 0) continue;
        target[key] = source[key];
    }
    return target;
}

OAuth = {};
OAuthTest = {};
RoutePolicy.declare('/_oauth/', 'network');
const registeredServices = {};
// Internal: Maps from service version to handler function. The
// 'oauth1' and 'oauth2' packages manipulate this directly to register
// for callbacks.
OAuth._requestHandlers = {};
/**
/* Register a handler for an OAuth service. The handler will be called
/* when we get an incoming http request on /_oauth/{serviceName}. This
/* handler should use that information to fetch data about the user
/* logging in.
/*
/* @param name {String} e.g. "google", "facebook"
/* @param version {Number} OAuth version (1 or 2)
/* @param urls   For OAuth1 only, specify the service's urls
/* @param handleOauthRequest {Function(oauthBinding|query)}
/*   - (For OAuth1 only) oauthBinding {OAuth1Binding} bound to the appropriate provider
/*   - (For OAuth2 only) query {Object} parameters passed in query string
/*   - return value is:
/*     - {serviceData:, (optional options:)} where serviceData should end
/*       up in the user's services[name] field
/*     - `null` if the user declined to give permissions
*/ OAuth.registerService = (name, version, urls, handleOauthRequest)=>{
    if (registeredServices[name]) throw new Error(`Already registered the ${name} OAuth service`);
    registeredServices[name] = {
        serviceName: name,
        version,
        urls,
        handleOauthRequest
    };
};
// For test cleanup.
OAuthTest.unregisterService = (name)=>{
    delete registeredServices[name];
};
OAuth.retrieveCredential = (credentialToken, credentialSecret)=>OAuth._retrievePendingCredential(credentialToken, credentialSecret);
// The state parameter is normally generated on the client using
// `btoa`, but for tests we need a version that runs on the server.
//
OAuth._generateState = (loginStyle, credentialToken, redirectUrl)=>{
    return Buffer.from(JSON.stringify({
        loginStyle: loginStyle,
        credentialToken: credentialToken,
        redirectUrl: redirectUrl
    })).toString('base64');
};
OAuth._stateFromQuery = (query)=>{
    let string;
    try {
        string = Buffer.from(query.state, 'base64').toString('binary');
    } catch (e) {
        Log.warn(`Unable to base64 decode state from OAuth query: ${query.state}`);
        throw e;
    }
    try {
        return JSON.parse(string);
    } catch (e) {
        Log.warn(`Unable to parse state from OAuth query: ${string}`);
        throw e;
    }
};
OAuth._loginStyleFromQuery = (query)=>{
    let style;
    // For backwards-compatibility for older clients, catch any errors
    // that result from parsing the state parameter. If we can't parse it,
    // set login style to popup by default.
    try {
        style = OAuth._stateFromQuery(query).loginStyle;
    } catch (err) {
        style = "popup";
    }
    if (style !== "popup" && style !== "redirect") {
        throw new Error(`Unrecognized login style: ${style}`);
    }
    return style;
};
OAuth._credentialTokenFromQuery = (query)=>{
    let state;
    // For backwards-compatibility for older clients, catch any errors
    // that result from parsing the state parameter. If we can't parse it,
    // assume that the state parameter's value is the credential token, as
    // it used to be for older clients.
    try {
        state = OAuth._stateFromQuery(query);
    } catch (err) {
        return query.state;
    }
    return state.credentialToken;
};
OAuth._isCordovaFromQuery = (query)=>{
    try {
        return !!OAuth._stateFromQuery(query).isCordova;
    } catch (err) {
        // For backwards-compatibility for older clients, catch any errors
        // that result from parsing the state parameter. If we can't parse
        // it, assume that we are not on Cordova, since older Meteor didn't
        // do Cordova.
        return false;
    }
};
// Checks if the `redirectUrl` matches the app host.
// We export this function so that developers can override this
// behavior to allow apps from external domains to login using the
// redirect OAuth flow.
OAuth._checkRedirectUrlOrigin = (redirectUrl)=>{
    const appHost = Meteor.absoluteUrl();
    const appHostReplacedLocalhost = Meteor.absoluteUrl(undefined, {
        replaceLocalhost: true
    });
    return redirectUrl.substr(0, appHost.length) !== appHost && redirectUrl.substr(0, appHostReplacedLocalhost.length) !== appHostReplacedLocalhost;
};
const middleware = (req, res, next)=>_async_to_generator(function*() {
        let requestData;
        // Make sure to catch any exceptions because otherwise we'd crash
        // the runner
        try {
            const serviceName = oauthServiceName(req);
            if (!serviceName) {
                // not an oauth request. pass to next middleware.
                next();
                return;
            }
            const service = registeredServices[serviceName];
            // Skip everything if there's no service set by the oauth middleware
            if (!service) throw new Error(`Unexpected OAuth service ${serviceName}`);
            // Make sure we're configured
            yield ensureConfigured(serviceName);
            const handler = OAuth._requestHandlers[service.version];
            if (!handler) throw new Error(`Unexpected OAuth version ${service.version}`);
            if (req.method === 'GET') {
                requestData = req.query;
            } else {
                requestData = req.body;
            }
            yield handler(service, requestData, res);
        } catch (err) {
            // if we got thrown an error, save it off, it will get passed to
            // the appropriate login call (if any) and reported there.
            //
            // The other option would be to display it in the popup tab that
            // is still open at this point, ignoring the 'close' or 'redirect'
            // we were passed. But then the developer wouldn't be able to
            // style the error or react to it in any way.
            if ((requestData === null || requestData === void 0 ? void 0 : requestData.state) && err instanceof Error) {
                try {
                    yield OAuth._storePendingCredential(OAuth._credentialTokenFromQuery(requestData), err);
                } catch (err) {
                    // Ignore the error and just give up. If we failed to store the
                    // error, then the login will just fail with a generic error.
                    Log.warn("Error in OAuth Server while storing pending login result.\n" + err.stack || err.message);
                }
            }
            // close the popup. because nobody likes them just hanging
            // there.  when someone sees this multiple times they might
            // think to check server logs (we hope?)
            // Catch errors because any exception here will crash the runner.
            try {
                yield OAuth._endOfLoginResponse(res, {
                    query: requestData,
                    loginStyle: OAuth._loginStyleFromQuery(requestData),
                    error: err
                });
            } catch (err) {
                Log.warn("Error generating end of login response\n" + (err && (err.stack || err.message)));
            }
        }
    })();
// Listen to incoming OAuth http requests
WebApp.handlers.use('/_oauth', bodyParser.json());
WebApp.handlers.use('/_oauth', bodyParser.urlencoded({
    extended: false
}));
WebApp.handlers.use(middleware);
OAuthTest.middleware = middleware;
OAuthTest.registeredServices = registeredServices;
// Handle /_oauth/* paths and extract the service name.
//
// @returns {String|null} e.g. "facebook", or null if this isn't an
// oauth request
const oauthServiceName = (req)=>{
    // req.url will be "/_oauth/<service name>" with an optional "?close".
    const i = req.url.indexOf('?');
    let barePath;
    if (i === -1) barePath = req.url;
    else barePath = req.url.substring(0, i);
    const splitPath = barePath.split('/');
    // Any non-oauth request will continue down the default
    // middlewares.
    if (splitPath[1] !== '_oauth') return null;
    // Find service based on url
    const serviceName = splitPath[2];
    return serviceName;
};
// Make sure we're configured
const ensureConfigured = (serviceName)=>_async_to_generator(function*() {
        const config = yield ServiceConfiguration.configurations.findOneAsync({
            service: serviceName
        });
        if (!config) {
            throw new ServiceConfiguration.ConfigError();
        }
    })();
const isSafe = (value)=>{
    // This matches strings generated by `Random.secret` and
    // `Random.id`.
    return typeof value === "string" && /^[a-zA-Z0-9\-_]+$/.test(value);
};
// Internal: used by the oauth1 and oauth2 packages
OAuth._renderOauthResults = (res, query, credentialSecret)=>_async_to_generator(function*() {
        // For tests, we support the `only_credential_secret_for_test`
        // parameter, which just returns the credential secret without any
        // surrounding HTML. (The test needs to be able to easily grab the
        // secret and use it to log in.)
        //
        // XXX only_credential_secret_for_test could be useful for other
        // things beside tests, like command-line clients. We should give it a
        // real name and serve the credential secret in JSON.
        if (query.only_credential_secret_for_test) {
            res.writeHead(200, {
                'Content-Type': 'text/html'
            });
            res.end(credentialSecret, 'utf-8');
        } else {
            const details = {
                query,
                loginStyle: OAuth._loginStyleFromQuery(query)
            };
            if (query.error) {
                details.error = query.error;
            } else {
                const token = OAuth._credentialTokenFromQuery(query);
                const secret = credentialSecret;
                if (token && secret && isSafe(token) && isSafe(secret)) {
                    details.credentials = {
                        token: token,
                        secret: secret
                    };
                } else {
                    details.error = "invalid_credential_token_or_secret";
                }
            }
            yield OAuth._endOfLoginResponse(res, details);
        }
    })();
const getAsset = (name)=>{
    return new Promise((resolve, reject)=>Assets.getTextAsync(`${name}.html`, (err, data)=>err ? reject(err) : resolve(data)));
};
// This "template" (not a real Spacebars template, just an HTML file
// with some ##PLACEHOLDER##s) communicates the credential secret back
// to the main window and then closes the popup.
OAuth._endOfPopupResponseTemplate = ()=>_async_to_generator(function*() {
        return yield getAsset('end_of_popup_response');
    })();
OAuth._endOfRedirectResponseTemplate = ()=>_async_to_generator(function*() {
        return yield getAsset('end_of_redirect_response');
    })();
// Renders the end of login response template into some HTML and JavaScript
// that closes the popup or redirects at the end of the OAuth flow.
//
// options are:
//   - loginStyle ("popup" or "redirect")
//   - setCredentialToken (boolean)
//   - credentialToken
//   - credentialSecret
//   - redirectUrl
//   - isCordova (boolean)
//
const renderEndOfLoginResponse = (options)=>_async_to_generator(function*() {
        // It would be nice to use Blaze here, but it's a little tricky
        // because our mustaches would be inside a <script> tag, and Blaze
        // would treat the <script> tag contents as text (e.g. encode '&' as
        // '&amp;'). So we just do a simple replace.
        const escape = (s)=>{
            if (s) {
                return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/\'/g, "&#x27;").replace(/\//g, "&#x2F;");
            } else {
                return s;
            }
        };
        // Escape everything just to be safe (we've already checked that some
        // of this data -- the token and secret -- are safe).
        const config = {
            setCredentialToken: !!options.setCredentialToken,
            credentialToken: escape(options.credentialToken),
            credentialSecret: escape(options.credentialSecret),
            storagePrefix: escape(OAuth._storageTokenPrefix),
            redirectUrl: escape(options.redirectUrl),
            isCordova: !!options.isCordova
        };
        let template;
        if (options.loginStyle === 'popup') {
            template = yield OAuth._endOfPopupResponseTemplate();
        } else if (options.loginStyle === 'redirect') {
            template = yield OAuth._endOfRedirectResponseTemplate();
        } else {
            throw new Error(`invalid loginStyle: ${options.loginStyle}`);
        }
        const result = template.replace(/##CONFIG##/, JSON.stringify(config)).replace(/##ROOT_URL_PATH_PREFIX##/, __meteor_runtime_config__.ROOT_URL_PATH_PREFIX);
        return `<!DOCTYPE html>\n${result}`;
    })();
// Writes an HTTP response to the popup window at the end of an OAuth
// login flow. At this point, if the user has successfully authenticated
// to the OAuth server and authorized this app, we communicate the
// credentialToken and credentialSecret to the main window. The main
// window must provide both these values to the DDP `login` method to
// authenticate its DDP connection. After communicating these values to
// the main window, we close the popup.
//
// We export this function so that developers can override this
// behavior, which is particularly useful in, for example, some mobile
// environments where popups and/or `window.opener` don't work. For
// example, an app could override `OAuth._endOfPopupResponse` to put the
// credential token and credential secret in the popup URL for the main
// window to read them there instead of using `window.opener`. If you
// override this function, you take responsibility for writing to the
// request and calling `res.end()` to complete the request.
//
// Arguments:
//   - res: the HTTP response object
//   - details:
//      - query: the query string on the HTTP request
//      - credentials: { token: *, secret: * }. If present, this field
//        indicates that the login was successful. Return these values
//        to the client, who can use them to log in over DDP. If
//        present, the values have been checked against a limited
//        character set and are safe to include in HTML.
//      - error: if present, a string or Error indicating an error that
//        occurred during the login. This can come from the client and
//        so shouldn't be trusted for security decisions or included in
//        the response without sanitizing it first. Only one of `error`
//        or `credentials` should be set.
OAuth._endOfLoginResponse = (res, details)=>_async_to_generator(function*() {
        res.writeHead(200, {
            'Content-Type': 'text/html'
        });
        let redirectUrl;
        if (details.loginStyle === 'redirect') {
            var _Meteor_settings_packages_oauth, _Meteor_settings_packages, _Meteor_settings;
            redirectUrl = OAuth._stateFromQuery(details.query).redirectUrl;
            const appHost = Meteor.absoluteUrl();
            if (!((_Meteor_settings = Meteor.settings) === null || _Meteor_settings === void 0 ? void 0 : (_Meteor_settings_packages = _Meteor_settings.packages) === null || _Meteor_settings_packages === void 0 ? void 0 : (_Meteor_settings_packages_oauth = _Meteor_settings_packages.oauth) === null || _Meteor_settings_packages_oauth === void 0 ? void 0 : _Meteor_settings_packages_oauth.disableCheckRedirectUrlOrigin) && OAuth._checkRedirectUrlOrigin(redirectUrl)) {
                details.error = `redirectUrl (${redirectUrl}` + `) is not on the same host as the app (${appHost})`;
                redirectUrl = appHost;
            }
        }
        const isCordova = OAuth._isCordovaFromQuery(details.query);
        if (details.error) {
            Log.warn("Error in OAuth Server: " + (details.error instanceof Error ? details.error.message : details.error));
            res.end((yield renderEndOfLoginResponse({
                loginStyle: details.loginStyle,
                setCredentialToken: false,
                redirectUrl,
                isCordova
            })), "utf-8");
            return;
        }
        // If we have a credentialSecret, report it back to the parent
        // window, with the corresponding credentialToken. The parent window
        // uses the credentialToken and credentialSecret to log in over DDP.
        res.end((yield renderEndOfLoginResponse({
            loginStyle: details.loginStyle,
            setCredentialToken: true,
            credentialToken: details.credentials.token,
            credentialSecret: details.credentials.secret,
            redirectUrl,
            isCordova
        })), "utf-8");
    })();
const OAuthEncryption = Package["oauth-encryption"] && Package["oauth-encryption"].OAuthEncryption;
const usingOAuthEncryption = ()=>OAuthEncryption && OAuthEncryption.keyIsLoaded();
// Encrypt sensitive service data such as access tokens if the
// "oauth-encryption" package is loaded and the oauth secret key has
// been specified.  Returns the unencrypted plaintext otherwise.
//
// The user id is not specified because the user isn't known yet at
// this point in the oauth authentication process.  After the oauth
// authentication process completes the encrypted service data fields
// will be re-encrypted with the user id included before inserting the
// service data into the user document.
//
OAuth.sealSecret = (plaintext)=>{
    if (usingOAuthEncryption()) return OAuthEncryption.seal(plaintext);
    else return plaintext;
};
// Unencrypt a service data field, if the "oauth-encryption"
// package is loaded and the field is encrypted.
//
// Throws an error if the "oauth-encryption" package is loaded and the
// field is encrypted, but the oauth secret key hasn't been specified.
//
OAuth.openSecret = (maybeSecret, userId)=>{
    if (!Package["oauth-encryption"] || !OAuthEncryption.isSealed(maybeSecret)) return maybeSecret;
    return OAuthEncryption.open(maybeSecret, userId);
};
// Unencrypt fields in the service data object.
//
OAuth.openSecrets = (serviceData, userId)=>{
    const result = {};
    Object.keys(serviceData).forEach((key)=>result[key] = OAuth.openSecret(serviceData[key], userId));
    return result;
};
OAuth._addValuesToQueryParams = (values = {}, queryParams = new URLSearchParams())=>{
    Object.entries(values).forEach(([key, value])=>{
        queryParams.set(key, `${value}`);
    });
    return queryParams;
};
OAuth._fetch = (url, method = 'GET', _param = {})=>_async_to_generator(function*() {
        var { headers = {}, queryParams = {}, body } = _param, options = _object_without_properties(_param, [
            "headers",
            "queryParams",
            "body"
        ]);
        const urlWithParams = new URL(url);
        OAuth._addValuesToQueryParams(queryParams, urlWithParams.searchParams);
        const requestOptions = _object_spread({
            method: method.toUpperCase(),
            headers
        }, body ? {
            body
        } : {}, options);
        return fetch(urlWithParams.toString(), requestOptions);
    })();
//*/
__reifyAsyncResult__();} catch (_reifyError) { __reifyAsyncResult__(_reifyError); }}, { self: this, async: false });
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"pending_credentials.js":function module(){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// packages/oauth/pending_credentials.js                                                                             //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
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
// When an oauth request is made, Meteor receives oauth credentials
// in one browser tab, and temporarily persists them while that
// tab is closed, then retrieves them in the browser tab that
// initiated the credential request.
//
// _pendingCredentials is the storage mechanism used to share the
// credential between the 2 tabs
//
// Collection containing pending credentials of oauth credential requests
// Has key, credential, and createdAt fields.
OAuth._pendingCredentials = new Mongo.Collection("meteor_oauth_pendingCredentials", {
    _preventAutopublish: true
});
// TODO[FIBERS]: I Need TLA
function init() {
    return _async_to_generator(function*() {
        yield OAuth._pendingCredentials.createIndexAsync('key', {
            unique: true
        });
        yield OAuth._pendingCredentials.createIndexAsync('credentialSecret');
        yield OAuth._pendingCredentials.createIndexAsync('createdAt');
    })();
}
init();
// Periodically clear old entries that were never retrieved
const _cleanStaleResults = ()=>_async_to_generator(function*() {
        // Remove credentials older than 1 minute
        const timeCutoff = new Date();
        timeCutoff.setMinutes(timeCutoff.getMinutes() - 1);
        yield OAuth._pendingCredentials.removeAsync({
            createdAt: {
                $lt: timeCutoff
            }
        });
    })();
const _cleanupHandle = Meteor.setInterval(_cleanStaleResults, 60 * 1000);
// Stores the key and credential in the _pendingCredentials collection.
// Will throw an exception if `key` is not a string.
//
// @param key {string}
// @param credential {Object}   The credential to store
// @param credentialSecret {string} A secret that must be presented in
//   addition to the `key` to retrieve the credential
//
OAuth._storePendingCredential = (key, credential, credentialSecret = null)=>_async_to_generator(function*() {
        check(key, String);
        check(credentialSecret, Match.Maybe(String));
        if (credential instanceof Error) {
            credential = storableError(credential);
        } else {
            credential = OAuth.sealSecret(credential);
        }
        // We do an upsert here instead of an insert in case the user happens
        // to somehow send the same `state` parameter twice during an OAuth
        // login; we don't want a duplicate key error.
        yield OAuth._pendingCredentials.upsertAsync({
            key
        }, {
            key,
            credential,
            credentialSecret,
            createdAt: new Date()
        });
    })();
// Retrieves and removes a credential from the _pendingCredentials collection
//
// @param key {string}
// @param credentialSecret {string}
//
OAuth._retrievePendingCredential = (key, credentialSecret = null)=>_async_to_generator(function*() {
        check(key, String);
        const pendingCredential = yield OAuth._pendingCredentials.findOneAsync({
            key,
            credentialSecret
        });
        if (pendingCredential) {
            yield OAuth._pendingCredentials.removeAsync({
                _id: pendingCredential._id
            });
            if (pendingCredential.credential.error) return recreateError(pendingCredential.credential.error);
            else return OAuth.openSecret(pendingCredential.credential);
        } else {
            return undefined;
        }
    })();
// Convert an Error into an object that can be stored in mongo
// Note: A Meteor.Error is reconstructed as a Meteor.Error
// All other error classes are reconstructed as a plain Error.
// TODO: Can we do this more simply with EJSON?
const storableError = (error)=>{
    const plainObject = {};
    Object.getOwnPropertyNames(error).forEach((key)=>plainObject[key] = error[key]);
    // Keep track of whether it's a Meteor.Error
    if (error instanceof Meteor.Error) {
        plainObject['meteorError'] = true;
    }
    return {
        error: plainObject
    };
};
// Create an error from the error format stored in mongo
const recreateError = (errorDoc)=>{
    let error;
    if (errorDoc.meteorError) {
        error = new Meteor.Error();
        delete errorDoc.meteorError;
    } else {
        error = new Error();
    }
    Object.getOwnPropertyNames(errorDoc).forEach((key)=>error[key] = errorDoc[key]);
    return error;
};

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"oauth_common.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// packages/oauth/oauth_common.js                                                                                    //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
let _object_spread;module.link("@swc/helpers/_/_object_spread",{_(v){_object_spread=v}},0);let _object_spread_props;module.link("@swc/helpers/_/_object_spread_props",{_(v){_object_spread_props=v}},1);

OAuth._storageTokenPrefix = "Meteor.oauth.credentialSecret-";
OAuth._redirectUri = (serviceName, config, params, absoluteUrlOptions)=>{
    // Clone because we're going to mutate 'params'. The 'cordova' and
    // 'android' parameters are only used for picking the host of the
    // redirect URL, and not actually included in the redirect URL itself.
    let isCordova = false;
    let isAndroid = false;
    if (params) {
        params = _object_spread({}, params);
        isCordova = params.cordova;
        isAndroid = params.android;
        delete params.cordova;
        delete params.android;
        if (Object.keys(params).length === 0) {
            params = undefined;
        }
    }
    if (Meteor.isServer && isCordova) {
        const url = Npm.require('url');
        let rootUrl = process.env.MOBILE_ROOT_URL || __meteor_runtime_config__.ROOT_URL;
        if (isAndroid) {
            // Match the replace that we do in cordova boilerplate
            // (boilerplate-generator package).
            // XXX Maybe we should put this in a separate package or something
            // that is used here and by boilerplate-generator? Or maybe
            // `Meteor.absoluteUrl` should know how to do this?
            const parsedRootUrl = url.parse(rootUrl);
            if (parsedRootUrl.hostname === "localhost") {
                parsedRootUrl.hostname = "10.0.2.2";
                delete parsedRootUrl.host;
            }
            rootUrl = url.format(parsedRootUrl);
        }
        absoluteUrlOptions = _object_spread_props(_object_spread({}, absoluteUrlOptions), {
            // For Cordova clients, redirect to the special Cordova root url
            // (likely a local IP in development mode).
            rootUrl
        });
    }
    return URL._constructUrl(Meteor.absoluteUrl(`_oauth/${serviceName}`, absoluteUrlOptions), null, params);
};

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"node_modules":{"body-parser":{"package.json":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// node_modules/meteor/oauth/node_modules/body-parser/package.json                                                   //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
module.exports = {
  "name": "body-parser",
  "version": "1.20.3"
};

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"index.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// node_modules/meteor/oauth/node_modules/body-parser/index.js                                                       //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
module.useNode();
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}}}}}}},{
  "extensions": [
    ".js",
    ".json"
  ]
});


/* Exports */
return {
  export: function () { return {
      OAuth: OAuth,
      OAuthTest: OAuthTest
    };},
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/oauth/oauth_server.js",
    "/node_modules/meteor/oauth/pending_credentials.js",
    "/node_modules/meteor/oauth/oauth_common.js"
  ]
}});

//# sourceURL=meteor://💻app/packages/oauth.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvb2F1dGgvb2F1dGhfc2VydmVyLmpzIiwibWV0ZW9yOi8v8J+Su2FwcC9wYWNrYWdlcy9vYXV0aC9wZW5kaW5nX2NyZWRlbnRpYWxzLmpzIiwibWV0ZW9yOi8v8J+Su2FwcC9wYWNrYWdlcy9vYXV0aC9vYXV0aF9jb21tb24uanMiXSwibmFtZXMiOlsiT0F1dGgiLCJPQXV0aFRlc3QiLCJSb3V0ZVBvbGljeSIsImRlY2xhcmUiLCJyZWdpc3RlcmVkU2VydmljZXMiLCJfcmVxdWVzdEhhbmRsZXJzIiwicmVnaXN0ZXJTZXJ2aWNlIiwibmFtZSIsInZlcnNpb24iLCJ1cmxzIiwiaGFuZGxlT2F1dGhSZXF1ZXN0IiwiRXJyb3IiLCJzZXJ2aWNlTmFtZSIsInVucmVnaXN0ZXJTZXJ2aWNlIiwicmV0cmlldmVDcmVkZW50aWFsIiwiY3JlZGVudGlhbFRva2VuIiwiY3JlZGVudGlhbFNlY3JldCIsIl9yZXRyaWV2ZVBlbmRpbmdDcmVkZW50aWFsIiwiX2dlbmVyYXRlU3RhdGUiLCJsb2dpblN0eWxlIiwicmVkaXJlY3RVcmwiLCJCdWZmZXIiLCJmcm9tIiwiSlNPTiIsInN0cmluZ2lmeSIsInRvU3RyaW5nIiwiX3N0YXRlRnJvbVF1ZXJ5IiwicXVlcnkiLCJzdHJpbmciLCJzdGF0ZSIsImUiLCJMb2ciLCJ3YXJuIiwicGFyc2UiLCJfbG9naW5TdHlsZUZyb21RdWVyeSIsInN0eWxlIiwiZXJyIiwiX2NyZWRlbnRpYWxUb2tlbkZyb21RdWVyeSIsIl9pc0NvcmRvdmFGcm9tUXVlcnkiLCJpc0NvcmRvdmEiLCJfY2hlY2tSZWRpcmVjdFVybE9yaWdpbiIsImFwcEhvc3QiLCJNZXRlb3IiLCJhYnNvbHV0ZVVybCIsImFwcEhvc3RSZXBsYWNlZExvY2FsaG9zdCIsInVuZGVmaW5lZCIsInJlcGxhY2VMb2NhbGhvc3QiLCJzdWJzdHIiLCJsZW5ndGgiLCJtaWRkbGV3YXJlIiwicmVxIiwicmVzIiwibmV4dCIsInJlcXVlc3REYXRhIiwib2F1dGhTZXJ2aWNlTmFtZSIsInNlcnZpY2UiLCJlbnN1cmVDb25maWd1cmVkIiwiaGFuZGxlciIsIm1ldGhvZCIsImJvZHkiLCJfc3RvcmVQZW5kaW5nQ3JlZGVudGlhbCIsInN0YWNrIiwibWVzc2FnZSIsIl9lbmRPZkxvZ2luUmVzcG9uc2UiLCJlcnJvciIsIldlYkFwcCIsImhhbmRsZXJzIiwidXNlIiwiYm9keVBhcnNlciIsImpzb24iLCJ1cmxlbmNvZGVkIiwiZXh0ZW5kZWQiLCJpIiwidXJsIiwiaW5kZXhPZiIsImJhcmVQYXRoIiwic3Vic3RyaW5nIiwic3BsaXRQYXRoIiwic3BsaXQiLCJjb25maWciLCJTZXJ2aWNlQ29uZmlndXJhdGlvbiIsImNvbmZpZ3VyYXRpb25zIiwiZmluZE9uZUFzeW5jIiwiQ29uZmlnRXJyb3IiLCJpc1NhZmUiLCJ2YWx1ZSIsInRlc3QiLCJfcmVuZGVyT2F1dGhSZXN1bHRzIiwib25seV9jcmVkZW50aWFsX3NlY3JldF9mb3JfdGVzdCIsIndyaXRlSGVhZCIsImVuZCIsImRldGFpbHMiLCJ0b2tlbiIsInNlY3JldCIsImNyZWRlbnRpYWxzIiwiZ2V0QXNzZXQiLCJQcm9taXNlIiwicmVzb2x2ZSIsInJlamVjdCIsIkFzc2V0cyIsImdldFRleHRBc3luYyIsImRhdGEiLCJfZW5kT2ZQb3B1cFJlc3BvbnNlVGVtcGxhdGUiLCJfZW5kT2ZSZWRpcmVjdFJlc3BvbnNlVGVtcGxhdGUiLCJyZW5kZXJFbmRPZkxvZ2luUmVzcG9uc2UiLCJvcHRpb25zIiwiZXNjYXBlIiwicyIsInJlcGxhY2UiLCJzZXRDcmVkZW50aWFsVG9rZW4iLCJzdG9yYWdlUHJlZml4IiwiX3N0b3JhZ2VUb2tlblByZWZpeCIsInRlbXBsYXRlIiwicmVzdWx0IiwiX19tZXRlb3JfcnVudGltZV9jb25maWdfXyIsIlJPT1RfVVJMX1BBVEhfUFJFRklYIiwic2V0dGluZ3MiLCJwYWNrYWdlcyIsIm9hdXRoIiwiZGlzYWJsZUNoZWNrUmVkaXJlY3RVcmxPcmlnaW4iLCJPQXV0aEVuY3J5cHRpb24iLCJQYWNrYWdlIiwidXNpbmdPQXV0aEVuY3J5cHRpb24iLCJrZXlJc0xvYWRlZCIsInNlYWxTZWNyZXQiLCJwbGFpbnRleHQiLCJzZWFsIiwib3BlblNlY3JldCIsIm1heWJlU2VjcmV0IiwidXNlcklkIiwiaXNTZWFsZWQiLCJvcGVuIiwib3BlblNlY3JldHMiLCJzZXJ2aWNlRGF0YSIsIk9iamVjdCIsImtleXMiLCJmb3JFYWNoIiwia2V5IiwiX2FkZFZhbHVlc1RvUXVlcnlQYXJhbXMiLCJ2YWx1ZXMiLCJxdWVyeVBhcmFtcyIsIlVSTFNlYXJjaFBhcmFtcyIsImVudHJpZXMiLCJzZXQiLCJfZmV0Y2giLCJoZWFkZXJzIiwidXJsV2l0aFBhcmFtcyIsIlVSTCIsInNlYXJjaFBhcmFtcyIsInJlcXVlc3RPcHRpb25zIiwidG9VcHBlckNhc2UiLCJmZXRjaCIsIl9wZW5kaW5nQ3JlZGVudGlhbHMiLCJNb25nbyIsIkNvbGxlY3Rpb24iLCJfcHJldmVudEF1dG9wdWJsaXNoIiwiaW5pdCIsImNyZWF0ZUluZGV4QXN5bmMiLCJ1bmlxdWUiLCJfY2xlYW5TdGFsZVJlc3VsdHMiLCJ0aW1lQ3V0b2ZmIiwiRGF0ZSIsInNldE1pbnV0ZXMiLCJnZXRNaW51dGVzIiwicmVtb3ZlQXN5bmMiLCJjcmVhdGVkQXQiLCIkbHQiLCJfY2xlYW51cEhhbmRsZSIsInNldEludGVydmFsIiwiY3JlZGVudGlhbCIsImNoZWNrIiwiU3RyaW5nIiwiTWF0Y2giLCJNYXliZSIsInN0b3JhYmxlRXJyb3IiLCJ1cHNlcnRBc3luYyIsInBlbmRpbmdDcmVkZW50aWFsIiwiX2lkIiwicmVjcmVhdGVFcnJvciIsInBsYWluT2JqZWN0IiwiZ2V0T3duUHJvcGVydHlOYW1lcyIsImVycm9yRG9jIiwibWV0ZW9yRXJyb3IiLCJfcmVkaXJlY3RVcmkiLCJwYXJhbXMiLCJhYnNvbHV0ZVVybE9wdGlvbnMiLCJpc0FuZHJvaWQiLCJjb3Jkb3ZhIiwiYW5kcm9pZCIsImlzU2VydmVyIiwiTnBtIiwicmVxdWlyZSIsInJvb3RVcmwiLCJwcm9jZXNzIiwiZW52IiwiTU9CSUxFX1JPT1RfVVJMIiwiUk9PVF9VUkwiLCJwYXJzZWRSb290VXJsIiwiaG9zdG5hbWUiLCJob3N0IiwiZm9ybWF0IiwiX2NvbnN0cnVjdFVybCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFxQztBQUVyQ0EsUUFBUSxDQUFDO0FBQ1RDLFlBQVksQ0FBQztBQUViQyxZQUFZQyxPQUFPLENBQUMsWUFBWTtBQUVoQyxNQUFNQyxxQkFBcUIsQ0FBQztBQUU1QiwrREFBK0Q7QUFDL0Qsc0VBQXNFO0FBQ3RFLGlCQUFpQjtBQUNqQkosTUFBTUssZ0JBQWdCLEdBQUcsQ0FBQztBQUcxQjs7Ozs7Ozs7Ozs7Ozs7OztBQWdCQSxHQUNBTCxNQUFNTSxlQUFlLEdBQUcsQ0FBQ0MsTUFBTUMsU0FBU0MsTUFBTUM7SUFDNUMsSUFBSU4sa0JBQWtCLENBQUNHLEtBQUssRUFDMUIsTUFBTSxJQUFJSSxNQUFNLENBQUMsdUJBQXVCLEVBQUVKLEtBQUssY0FBYyxDQUFDO0lBRWhFSCxrQkFBa0IsQ0FBQ0csS0FBSyxHQUFHO1FBQ3pCSyxhQUFhTDtRQUNiQztRQUNBQztRQUNBQztJQUNGO0FBQ0Y7QUFFQSxvQkFBb0I7QUFDcEJULFVBQVVZLGlCQUFpQixHQUFHTjtJQUM1QixPQUFPSCxrQkFBa0IsQ0FBQ0csS0FBSztBQUNqQztBQUdBUCxNQUFNYyxrQkFBa0IsR0FBRyxDQUFDQyxpQkFBaUJDLG1CQUMzQ2hCLE1BQU1pQiwwQkFBMEIsQ0FBQ0YsaUJBQWlCQztBQUdwRCxnRUFBZ0U7QUFDaEUsbUVBQW1FO0FBQ25FLEVBQUU7QUFDRmhCLE1BQU1rQixjQUFjLEdBQUcsQ0FBQ0MsWUFBWUosaUJBQWlCSztJQUNuRCxPQUFPQyxPQUFPQyxJQUFJLENBQUNDLEtBQUtDLFNBQVMsQ0FBQztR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QUl0SixXQUFXO1FBQ2hDLE1BQU1rQyxNQUFNcUgsSUFBSUMsT0FBTyxDQUFDO1FBQ3hCLElBQUlDLFVBQVVDLFFBQVFDLEdBQUcsQ0FBQ0MsZUFBZSxJQUNuQ2pGLDBCQUEwQmtGLFFBQVE7UUFFeEMsSUFBSVYsV0FBVztZQUNiLHNEQUFzRDtZQUN0RCxtQ0FBbUM7WUFDbkMsa0VBQWtFO1lBQ2xFLDJEQUEyRDtZQUMzRCxtREFBbUQ7WUFDbkQsTUFBTVcsZ0JBQWdCNUgsSUFBSXhDLEtBQUssQ0FBQytKO1lBQ2hDLElBQUlLLGNBQWNDLFFBQVEsS0FBSyxhQUFhO2dCQUMxQ0QsY0FBY0MsUUFBUSxHQUFHO2dCQUN6QixPQUFPRCxjQUFjRSxJQUFJO1lBQzNCO1lBQ0FQLFVBQVV2SCxJQUFJK0gsTUFBTSxDQUFDSDtRQUN2QjtRQUVBWixxQkFBcUIsd0NBQ2hCQTtZQUNILGdFQUFnRTtZQUNoRSwyQ0FBMkM7WUFDM0NPOztJQUVKO0lBRUEsT0FBTzdDLElBQUlzRCxhQUFhLENBQ3RCL0osT0FBT0MsV0FBVyxDQUFDLENBQUMsT0FBTyxFQUFFL0IsYUFBYSxFQUFFNksscUJBQzVDLE1BQ0FEO0FBQ0oiLCJmaWxlIjoiL3BhY2thZ2VzL29hdXRoLmpzIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IGJvZHlQYXJzZXIgZnJvbSAnYm9keS1wYXJzZXInO1xuXG5PQXV0aCA9IHt9O1xuT0F1dGhUZXN0ID0ge307XG5cblJvdXRlUG9saWN5LmRlY2xhcmUoJy9fb2F1dGgvJywgJ25ldHdvcmsnKTtcblxuY29uc3QgcmVnaXN0ZXJlZFNlcnZpY2VzID0ge307XG5cbi8vIEludGVybmFsOiBNYXBzIGZyb20gc2VydmljZSB2ZXJzaW9uIHRvIGhhbmRsZXIgZnVuY3Rpb24uIFRoZVxuLy8gJ29hdXRoMScgYW5kICdvYXV0aDInIHBhY2thZ2VzIG1hbmlwdWxhdGUgdGhpcyBkaXJlY3RseSB0byByZWdpc3RlclxuLy8gZm9yIGNhbGxiYWNrcy5cbk9BdXRoLl9yZXF1ZXN0SGFuZGxlcnMgPSB7fTtcblxuXG4vKipcbi8qIFJlZ2lzdGVyIGEgaGFuZGxlciBmb3IgYW4gT0F1dGggc2VydmljZS4gVGhlIGhhbmRsZXIgd2lsbCBiZSBjYWxsZWRcbi8qIHdoZW4gd2UgZ2V0IGFuIGluY29taW5nIGh0dHAgcmVxdWVzdCBvbiAvX29hdXRoL3tzZXJ2aWNlTmFtZX0uIFRoaXNcbi8qIGhhbmRsZXIgc2hvdWxkIHVzZSB0aGF0IGluZm9ybWF0aW9uIHRvIGZldGNoIGRhdGEgYWJvdXQgdGhlIHVzZXJcbi8qIGxvZ2dpbmcgaW4uXG4vKlxuLyogQHBhcmFtIG5hbWUge1N0cmluZ30gZS5nLiBcImdvb2dsZVwiLCBcImZhY2Vib29rXCJcbi8qIEBwYXJhbSB2ZXJzaW9uIHtOdW1iZXJ9IE9BdXRoIHZlcnNpb24gKDEgb3IgMilcbi8qIEBwYXJhbSB1cmxzICAgRm9yIE9BdXRoMSBvbmx5LCBzcGVjaWZ5IHRoZSBzZXJ2aWNlJ3MgdXJsc1xuLyogQHBhcmFtIGhhbmRsZU9hdXRoUmVxdWVzdCB7RnVuY3Rpb24ob2F1dGhCaW5kaW5nfHF1ZXJ5KX1cbi8qICAgLSAoRm9yIE9BdXRoMSBvbmx5KSBvYXV0aEJpbmRpbmcge09BdXRoMUJpbmRpbmd9IGJvdW5kIHRvIHRoZSBhcHByb3ByaWF0ZSBwcm92aWRlclxuLyogICAtIChGb3IgT0F1dGgyIG9ubHkpIHF1ZXJ5IHtPYmplY3R9IHBhcmFtZXRlcnMgcGFzc2VkIGluIHF1ZXJ5IHN0cmluZ1xuLyogICAtIHJldHVybiB2YWx1ZSBpczpcbi8qICAgICAtIHtzZXJ2aWNlRGF0YTosIChvcHRpb25hbCBvcHRpb25zOil9IHdoZXJlIHNlcnZpY2VEYXRhIHNob3VsZCBlbmRcbi8qICAgICAgIHVwIGluIHRoZSB1c2VyJ3Mgc2VydmljZXNbbmFtZV0gZmllbGRcbi8qICAgICAtIGBudWxsYCBpZiB0aGUgdXNlciBkZWNsaW5lZCB0byBnaXZlIHBlcm1pc3Npb25zXG4qL1xuT0F1dGgucmVnaXN0ZXJTZXJ2aWNlID0gKG5hbWUsIHZlcnNpb24sIHVybHMsIGhhbmRsZU9hdXRoUmVxdWVzdCkgPT4ge1xuICBpZiAocmVnaXN0ZXJlZFNlcnZpY2VzW25hbWVdKVxuICAgIHRocm93IG5ldyBFcnJvcihgQWxyZWFkeSByZWdpc3RlcmVkIHRoZSAke25hbWV9IE9BdXRoIHNlcnZpY2VgKTtcblxuICByZWdpc3RlcmVkU2VydmljZXNbbmFtZV0gPSB7XG4gICAgc2VydmljZU5hbWU6IG5hbWUsXG4gICAgdmVyc2lvbixcbiAgICB1cmxzLFxuICAgIGhhbmRsZU9hdXRoUmVxdWVzdCxcbiAgfTtcbn07XG5cbi8vIEZvciB0ZXN0IGNsZWFudXAuXG5PQXV0aFRlc3QudW5yZWdpc3RlclNlcnZpY2UgPSBuYW1lID0+IHtcbiAgZGVsZXRlIHJlZ2lzdGVyZWRTZXJ2aWNlc1tuYW1lXTtcbn07XG5cblxuT0F1dGgucmV0cmlldmVDcmVkZW50aWFsID0gKGNyZWRlbnRpYWxUb2tlbiwgY3JlZGVudGlhbFNlY3JldCkgPT5cbiAgT0F1dGguX3JldHJpZXZlUGVuZGluZ0NyZWRlbnRpYWwoY3JlZGVudGlhbFRva2VuLCBjcmVkZW50aWFsU2VjcmV0KTtcblxuXG4vLyBUaGUgc3RhdGUgcGFyYW1ldGVyIGlzIG5vcm1hbGx5IGdlbmVyYXRlZCBvbiB0aGUgY2xpZW50IHVzaW5nXG4vLyBgYnRvYWAsIGJ1dCBmb3IgdGVzdHMgd2UgbmVlZCBhIHZlcnNpb24gdGhhdCBydW5zIG9uIHRoZSBzZXJ2ZXIuXG4vL1xuT0F1dGguX2dlbmVyYXRlU3RhdGUgPSAobG9naW5TdHlsZSwgY3JlZGVudGlhbFRva2VuLCByZWRpcmVjdFVybCkgPT4ge1xuICByZXR1cm4gQnVmZmVyLmZyb20oSlNPTi5zdHJpbmdpZnkoe1xuICAgIGxvZ2luU3R5bGU6IGxvZ2luU3R5bGUsXG4gICAgY3JlZGVudGlhbFRva2VuOiBjcmVkZW50aWFsVG9rZW4sXG4gICAgcmVkaXJlY3RVcmw6IHJlZGlyZWN0VXJsfSkpLnRvU3RyaW5nKCdiYXNlNjQnKTtcbn07XG5cbk9BdXRoLl9zdGF0ZUZyb21RdWVyeSA9IHF1ZXJ5ID0+IHtcbiAgbGV0IHN0cmluZztcbiAgdHJ5IHtcbiAgICBzdHJpbmcgPSBCdWZmZXIuZnJvbShxdWVyeS5zdGF0ZSwgJ2Jhc2U2NCcpLnRvU3RyaW5nKCdiaW5hcnknKTtcbiAgfSBjYXRjaCAoZSkge1xuICAgIExvZy53YXJuKGBVbmFibGUgdG8gYmFzZTY0IGRlY29kZSBzdGF0ZSBmcm9tIE9BdXRoIHF1ZXJ5OiAke3F1ZXJ5LnN0YXRlfWApO1xuICAgIHRocm93IGU7XG4gIH1cblxuICB0cnkge1xuICAgIHJldHVybiBKU09OLnBhcnNlKHN0cmluZyk7XG4gIH0gY2F0Y2ggKGUpIHtcbiAgICBMb2cud2FybihgVW5hYmxlIHRvIHBhcnNlIHN0YXRlIGZyb20gT0F1dGggcXVlcnk6ICR7c3RyaW5nfWApO1xuICAgIHRocm93IGU7XG4gIH1cbn07XG5cbk9BdXRoLl9sb2dpblN0eWxlRnJvbVF1ZXJ5ID0gcXVlcnkgPT4ge1xuICBsZXQgc3R5bGU7XG4gIC8vIEZvciBiYWNrd2FyZHMtY29tcGF0aWJpbGl0eSBmb3Igb2xkZXIgY2xpZW50cywgY2F0Y2ggYW55IGVycm9yc1xuICAvLyB0aGF0IHJlc3VsdCBmcm9tIHBhcnNpbmcgdGhlIHN0YXRlIHBhcmFtZXRlci4gSWYgd2UgY2FuJ3QgcGFyc2UgaXQsXG4gIC8vIHNldCBsb2dpbiBzdHlsZSB0byBwb3B1cCBieSBkZWZhdWx0LlxuICB0cnkge1xuICAgIHN0eWxlID0gT0F1dGguX3N0YXRlRnJvbVF1ZXJ5KHF1ZXJ5KS5sb2dpblN0eWxlO1xuICB9IGNhdGNoIChlcnIpIHtcbiAgICBzdHlsZSA9IFwicG9wdXBcIjtcbiAgfVxuICBpZiAoc3R5bGUgIT09IFwicG9wdXBcIiAmJiBzdHlsZSAhPT0gXCJyZWRpcmVjdFwiKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKGBVbnJlY29nbml6ZWQgbG9naW4gc3R5bGU6ICR7c3R5bGV9YCk7XG4gIH1cbiAgcmV0dXJuIHN0eWxlO1xufTtcblxuT0F1dGguX2NyZWRlbnRpYWxUb2tlbkZyb21RdWVyeSA9IHF1ZXJ5ID0+IHtcbiAgbGV0IHN0YXRlO1xuICAvLyBGb3IgYmFja3dhcmRzLWNvbXBhdGliaWxpdHkgZm9yIG9sZGVyIGNsaWVudHMsIGNhdGNoIGFueSBlcnJvcnNcbiAgLy8gdGhhdCByZXN1bHQgZnJvbSBwYXJzaW5nIHRoZSBzdGF0ZSBwYXJhbWV0ZXIuIElmIHdlIGNhbid0IHBhcnNlIGl0LFxuICAvLyBhc3N1bWUgdGhhdCB0aGUgc3RhdGUgcGFyYW1ldGVyJ3MgdmFsdWUgaXMgdGhlIGNyZWRlbnRpYWwgdG9rZW4sIGFzXG4gIC8vIGl0IHVzZWQgdG8gYmUgZm9yIG9sZGVyIGNsaWVudHMuXG4gIHRyeSB7XG4gICAgc3RhdGUgPSBPQXV0aC5fc3RhdGVGcm9tUXVlcnkocXVlcnkpO1xuICB9IGNhdGNoIChlcnIpIHtcbiAgICByZXR1cm4gcXVlcnkuc3RhdGU7XG4gIH1cbiAgcmV0dXJuIHN0YXRlLmNyZWRlbnRpYWxUb2tlbjtcbn07XG5cbk9BdXRoLl9pc0NvcmRvdmFGcm9tUXVlcnkgPSBxdWVyeSA9PiB7XG4gIHRyeSB7XG4gICAgcmV0dXJuICEhIE9BdXRoLl9zdGF0ZUZyb21RdWVyeShxdWVyeSkuaXNDb3Jkb3ZhO1xuICB9IGNhdGNoIChlcnIpIHtcbiAgICAvLyBGb3IgYmFja3dhcmRzLWNvbXBhdGliaWxpdHkgZm9yIG9sZGVyIGNsaWVudHMsIGNhdGNoIGFueSBlcnJvcnNcbiAgICAvLyB0aGF0IHJlc3VsdCBmcm9tIHBhcnNpbmcgdGhlIHN0YXRlIHBhcmFtZXRlci4gSWYgd2UgY2FuJ3QgcGFyc2VcbiAgICAvLyBpdCwgYXNzdW1lIHRoYXQgd2UgYXJlIG5vdCBvbiBDb3Jkb3ZhLCBzaW5jZSBvbGRlciBNZXRlb3IgZGlkbid0XG4gICAgLy8gZG8gQ29yZG92YS5cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbn07XG5cbi8vIENoZWNrcyBpZiB0aGUgYHJlZGlyZWN0VXJsYCBtYXRjaGVzIHRoZSBhcHAgaG9zdC5cbi8vIFdlIGV4cG9ydCB0aGlzIGZ1bmN0aW9uIHNvIHRoYXQgZGV2ZWxvcGVycyBjYW4gb3ZlcnJpZGUgdGhpc1xuLy8gYmVoYXZpb3IgdG8gYWxsb3cgYXBwcyBmcm9tIGV4dGVybmFsIGRvbWFpbnMgdG8gbG9naW4gdXNpbmcgdGhlXG4vLyByZWRpcmVjdCBPQXV0aCBmbG93LlxuT0F1dGguX2NoZWNrUmVkaXJlY3RVcmxPcmlnaW4gPSByZWRpcmVjdFVybCA9PiB7XG4gIGNvbnN0IGFwcEhvc3QgPSBNZXRlb3IuYWJzb2x1dGVVcmwoKTtcbiAgY29uc3QgYXBwSG9zdFJlcGxhY2VkTG9jYWxob3N0ID0gTWV0ZW9yLmFic29sdXRlVXJsKHVuZGVmaW5lZCwge1xuICAgIHJlcGxhY2VMb2NhbGhvc3Q6IHRydWVcbiAgfSk7XG4gIHJldHVybiAoXG4gICAgcmVkaXJlY3RVcmwuc3Vic3RyKDAsIGFwcEhvc3QubGVuZ3RoKSAhPT0gYXBwSG9zdCAmJlxuICAgIHJlZGlyZWN0VXJsLnN1YnN0cigwLCBhcHBIb3N0UmVwbGFjZWRMb2NhbGhvc3QubGVuZ3RoKSAhPT0gYXBwSG9zdFJlcGxhY2VkTG9jYWxob3N0XG4gICk7XG59O1xuXG5jb25zdCBtaWRkbGV3YXJlID0gYXN5bmMgKHJlcSwgcmVzLCBuZXh0KSA9PiB7XG4gIGxldCByZXF1ZXN0RGF0YTtcblxuICAvLyBNYWtlIHN1cmUgdG8gY2F0Y2ggYW55IGV4Y2VwdGlvbnMgYmVjYXVzZSBvdGhlcndpc2Ugd2UnZCBjcmFzaFxuICAvLyB0aGUgcnVubmVyXG4gIHRyeSB7XG4gICAgY29uc3Qgc2VydmljZU5hbWUgPSBvYXV0aFNlcnZpY2VOYW1lKHJlcSk7XG4gICAgaWYgKCFzZXJ2aWNlTmFtZSkge1xuICAgICAgLy8gbm90IGFuIG9hdXRoIHJlcXVlc3QuIHBhc3MgdG8gbmV4dCBtaWRkbGV3YXJlLlxuICAgICAgbmV4dCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNlcnZpY2UgPSByZWdpc3RlcmVkU2VydmljZXNbc2VydmljZU5hbWVdO1xuXG4gICAgLy8gU2tpcCBldmVyeXRoaW5nIGlmIHRoZXJlJ3Mgbm8gc2VydmljZSBzZXQgYnkgdGhlIG9hdXRoIG1pZGRsZXdhcmVcbiAgICBpZiAoIXNlcnZpY2UpXG4gICAgICB0aHJvdyBuZXcgRXJyb3IoYFVuZXhwZWN0ZWQgT0F1dGggc2VydmljZSAke3NlcnZpY2VOYW1lfWApO1xuXG4gICAgLy8gTWFrZSBzdXJlIHdlJ3JlIGNvbmZpZ3VyZWRcbiAgICBhd2FpdCBlbnN1cmVDb25maWd1cmVkKHNlcnZpY2VOYW1lKTtcblxuICAgIGNvbnN0IGhhbmRsZXIgPSBPQXV0aC5fcmVxdWVzdEhhbmRsZXJzW3NlcnZpY2UudmVyc2lvbl07XG4gICAgaWYgKCFoYW5kbGVyKVxuICAgICAgdGhyb3cgbmV3IEVycm9yKGBVbmV4cGVjdGVkIE9BdXRoIHZlcnNpb24gJHtzZXJ2aWNlLnZlcnNpb259YCk7XG5cbiAgICBpZiAocmVxLm1ldGhvZCA9PT0gJ0dFVCcpIHtcbiAgICAgIHJlcXVlc3REYXRhID0gcmVxLnF1ZXJ5O1xuICAgIH0gZWxzZSB7XG4gICAgICByZXF1ZXN0RGF0YSA9IHJlcS5ib2R5O1xuICAgIH1cbiAgICBhd2FpdCBoYW5kbGVyKHNlcnZpY2UsIHJlcXVlc3REYXRhLCByZXMpO1xuICB9IGNhdGNoIChlcnIpIHtcbiAgICAvLyBpZiB3ZSBnb3QgdGhyb3duIGFuIGVycm9yLCBzYXZlIGl0IG9mZiwgaXQgd2lsbCBnZXQgcGFzc2VkIHRvXG4gICAgLy8gdGhlIGFwcHJvcHJpYXRlIGxvZ2luIGNhbGwgKGlmIGFueSkgYW5kIHJlcG9ydGVkIHRoZXJlLlxuICAgIC8vXG4gICAgLy8gVGhlIG90aGVyIG9wdGlvbiB3b3VsZCBiZSB0byBkaXNwbGF5IGl0IGluIHRoZSBwb3B1cCB0YWIgdGhhdFxuICAgIC8vIGlzIHN0aWxsIG9wZW4gYXQgdGhpcyBwb2ludCwgaWdub3JpbmcgdGhlICdjbG9zZScgb3IgJ3JlZGlyZWN0J1xuICAgIC8vIHdlIHdlcmUgcGFzc2VkLiBCdXQgdGhlbiB0aGUgZGV2ZWxvcGVyIHdvdWxkbid0IGJlIGFibGUgdG9cbiAgICAvLyBzdHlsZSB0aGUgZXJyb3Igb3IgcmVhY3QgdG8gaXQgaW4gYW55IHdheS5cbiAgICBpZiAocmVxdWVzdERhdGE/LnN0YXRlICYmIGVyciBpbnN0YW5jZW9mIEVycm9yKSB7XG4gICAgICB0cnkgeyAvLyBjYXRjaCBhbnkgZXhjZXB0aW9ucyB0byBhdm9pZCBjcmFzaGluZyBydW5uZXJcbiAgICAgICAgYXdhaXQgT0F1dGguX3N0b3JlUGVuZGluZ0NyZWRlbnRpYWwoT0F1dGguX2NyZWRlbnRpYWxUb2tlbkZyb21RdWVyeShyZXF1ZXN0RGF0YSksIGVycik7XG4gICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgLy8gSWdub3JlIHRoZSBlcnJvciBhbmQganVzdCBnaXZlIHVwLiBJZiB3ZSBmYWlsZWQgdG8gc3RvcmUgdGhlXG4gICAgICAgIC8vIGVycm9yLCB0aGVuIHRoZSBsb2dpbiB3aWxsIGp1c3QgZmFpbCB3aXRoIGEgZ2VuZXJpYyBlcnJvci5cbiAgICAgICAgTG9nLndhcm4oXCJFcnJvciBpbiBPQXV0aCBTZXJ2ZXIgd2hpbGUgc3RvcmluZyBwZW5kaW5nIGxvZ2luIHJlc3VsdC5cXG5cIiArXG4gICAgICAgICAgICAgICAgIGVyci5zdGFjayB8fCBlcnIubWVzc2FnZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gY2xvc2UgdGhlIHBvcHVwLiBiZWNhdXNlIG5vYm9keSBsaWtlcyB0aGVtIGp1c3QgaGFuZ2luZ1xuICAgIC8vIHRoZXJlLiAgd2hlbiBzb21lb25lIHNlZXMgdGhpcyBtdWx0aXBsZSB0aW1lcyB0aGV5IG1pZ2h0XG4gICAgLy8gdGhpbmsgdG8gY2hlY2sgc2VydmVyIGxvZ3MgKHdlIGhvcGU/KVxuICAgIC8vIENhdGNoIGVycm9ycyBiZWNhdXNlIGFueSBleGNlcHRpb24gaGVyZSB3aWxsIGNyYXNoIHRoZSBydW5uZXIuXG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IE9BdXRoLl9lbmRPZkxvZ2luUmVzcG9uc2UocmVzLCB7XG4gICAgICAgIHF1ZXJ5OiByZXF1ZXN0RGF0YSxcbiAgICAgICAgbG9naW5TdHlsZTogT0F1dGguX2xvZ2luU3R5bGVGcm9tUXVlcnkocmVxdWVzdERhdGEpLFxuICAgICAgICBlcnJvcjogZXJyXG4gICAgICB9KTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIExvZy53YXJuKFwiRXJyb3IgZ2VuZXJhdGluZyBlbmQgb2YgbG9naW4gcmVzcG9uc2VcXG5cIiArXG4gICAgICAgICAgICAgICAoZXJyICYmIChlcnIuc3RhY2sgfHwgZXJyLm1lc3NhZ2UpKSk7XG4gICAgfVxuICB9XG59O1xuXG4vLyBMaXN0ZW4gdG8gaW5jb21pbmcgT0F1dGggaHR0cCByZXF1ZXN0c1xuV2ViQXBwLmhhbmRsZXJzLnVzZSgnL19vYXV0aCcsIGJvZHlQYXJzZXIuanNvbigpKTtcbldlYkFwcC5oYW5kbGVycy51c2UoJy9fb2F1dGgnLCBib2R5UGFyc2VyLnVybGVuY29kZWQoeyBleHRlbmRlZDogZmFsc2UgfSkpO1xuV2ViQXBwLmhhbmRsZXJzLnVzZShtaWRkbGV3YXJlKTtcblxuT0F1dGhUZXN0Lm1pZGRsZXdhcmUgPSBtaWRkbGV3YXJlO1xuXG5PQXV0aFRlc3QucmVnaXN0ZXJlZFNlcnZpY2VzID0gcmVnaXN0ZXJlZFNlcnZpY2VzO1xuXG4vLyBIYW5kbGUgL19vYXV0aC8qIHBhdGhzIGFuZCBleHRyYWN0IHRoZSBzZXJ2aWNlIG5hbWUuXG4vL1xuLy8gQHJldHVybnMge1N0cmluZ3xudWxsfSBlLmcuIFwiZmFjZWJvb2tcIiwgb3IgbnVsbCBpZiB0aGlzIGlzbid0IGFuXG4vLyBvYXV0aCByZXF1ZXN0XG5jb25zdCBvYXV0aFNlcnZpY2VOYW1lID0gcmVxID0+IHtcbiAgLy8gcmVxLnVybCB3aWxsIGJlIFwiL19vYXV0aC88c2VydmljZSBuYW1lPlwiIHdpdGggYW4gb3B0aW9uYWwgXCI/Y2xvc2VcIi5cbiAgY29uc3QgaSA9IHJlcS51cmwuaW5kZXhPZignPycpO1xuICBsZXQgYmFyZVBhdGg7XG4gIGlmIChpID09PSAtMSlcbiAgICBiYXJlUGF0aCA9IHJlcS51cmw7XG4gIGVsc2VcbiAgICBiYXJlUGF0aCA9IHJlcS51cmwuc3Vic3RyaW5nKDAsIGkpO1xuICBjb25zdCBzcGxpdFBhdGggPSBiYXJlUGF0aC5zcGxpdCgnLycpO1xuXG4gIC8vIEFueSBub24tb2F1dGggcmVxdWVzdCB3aWxsIGNvbnRpbnVlIGRvd24gdGhlIGRlZmF1bHRcbiAgLy8gbWlkZGxld2FyZXMuXG4gIGlmIChzcGxpdFBhdGhbMV0gIT09ICdfb2F1dGgnKVxuICAgIHJldHVybiBudWxsO1xuXG4gIC8vIEZpbmQgc2VydmljZSBiYXNlZCBvbiB1cmxcbiAgY29uc3Qgc2VydmljZU5hbWUgPSBzcGxpdFBhdGhbMl07XG4gIHJldHVybiBzZXJ2aWNlTmFtZTtcbn07XG5cbi8vIE1ha2Ugc3VyZSB3ZSdyZSBjb25maWd1cmVkXG5jb25zdCBlbnN1cmVDb25maWd1cmVkID1cbiAgYXN5bmMgc2VydmljZU5hbWUgPT4ge1xuICAgIGNvbnN0IGNvbmZpZyA9XG4gICAgICBhd2FpdCBTZXJ2aWNlQ29uZmlndXJhdGlvbi5jb25maWd1cmF0aW9ucy5maW5kT25lQXN5bmMoeyBzZXJ2aWNlOiBzZXJ2aWNlTmFtZSB9KTtcbiAgICBpZiAoIWNvbmZpZykge1xuICAgICAgdGhyb3cgbmV3IFNlcnZpY2VDb25maWd1cmF0aW9uLkNvbmZpZ0Vycm9yKCk7XG4gICAgfVxuICB9O1xuXG5jb25zdCBpc1NhZmUgPSB2YWx1ZSA9PiB7XG4gIC8vIFRoaXMgbWF0Y2hlcyBzdHJpbmdzIGdlbmVyYXRlZCBieSBgUmFuZG9tLnNlY3JldGAgYW5kXG4gIC8vIGBSYW5kb20uaWRgLlxuICByZXR1cm4gdHlwZW9mIHZhbHVlID09PSBcInN0cmluZ1wiICYmXG4gICAgL15bYS16QS1aMC05XFwtX10rJC8udGVzdCh2YWx1ZSk7XG59O1xuXG4vLyBJbnRlcm5hbDogdXNlZCBieSB0aGUgb2F1dGgxIGFuZCBvYXV0aDIgcGFja2FnZXNcbk9BdXRoLl9yZW5kZXJPYXV0aFJlc3VsdHMgPSBhc3luYyAocmVzLCBxdWVyeSwgY3JlZGVudGlhbFNlY3JldCkgPT4ge1xuICAvLyBGb3IgdGVzdHMsIHdlIHN1cHBvcnQgdGhlIGBvbmx5X2NyZWRlbnRpYWxfc2VjcmV0X2Zvcl90ZXN0YFxuICAvLyBwYXJhbWV0ZXIsIHdoaWNoIGp1c3QgcmV0dXJucyB0aGUgY3JlZGVudGlhbCBzZWNyZXQgd2l0aG91dCBhbnlcbiAgLy8gc3Vycm91bmRpbmcgSFRNTC4gKFRoZSB0ZXN0IG5lZWRzIHRvIGJlIGFibGUgdG8gZWFzaWx5IGdyYWIgdGhlXG4gIC8vIHNlY3JldCBhbmQgdXNlIGl0IHRvIGxvZyBpbi4pXG4gIC8vXG4gIC8vIFhYWCBvbmx5X2NyZWRlbnRpYWxfc2VjcmV0X2Zvcl90ZXN0IGNvdWxkIGJlIHVzZWZ1bCBmb3Igb3RoZXJcbiAgLy8gdGhpbmdzIGJlc2lkZSB0ZXN0cywgbGlrZSBjb21tYW5kLWxpbmUgY2xpZW50cy4gV2Ugc2hvdWxkIGdpdmUgaXQgYVxuICAvLyByZWFsIG5hbWUgYW5kIHNlcnZlIHRoZSBjcmVkZW50aWFsIHNlY3JldCBpbiBKU09OLlxuXG4gIGlmIChxdWVyeS5vbmx5X2NyZWRlbnRpYWxfc2VjcmV0X2Zvcl90ZXN0KSB7XG4gICAgcmVzLndyaXRlSGVhZCgyMDAsIHsnQ29udGVudC1UeXBlJzogJ3RleHQvaHRtbCd9KTtcbiAgICByZXMuZW5kKGNyZWRlbnRpYWxTZWNyZXQsICd1dGYtOCcpO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IGRldGFpbHMgPSB7XG4gICAgICBxdWVyeSxcbiAgICAgIGxvZ2luU3R5bGU6IE9BdXRoLl9sb2dpblN0eWxlRnJvbVF1ZXJ5KHF1ZXJ5KVxuICAgIH07XG4gICAgaWYgKHF1ZXJ5LmVycm9yKSB7XG4gICAgICBkZXRhaWxzLmVycm9yID0gcXVlcnkuZXJyb3I7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHRva2VuID0gT0F1dGguX2NyZWRlbnRpYWxUb2tlbkZyb21RdWVyeShxdWVyeSk7XG4gICAgICBjb25zdCBzZWNyZXQgPSBjcmVkZW50aWFsU2VjcmV0O1xuICAgICAgaWYgKHRva2VuICYmIHNlY3JldCAmJlxuICAgICAgICAgIGlzU2FmZSh0b2tlbikgJiYgaXNTYWZlKHNlY3JldCkpIHtcbiAgICAgICAgZGV0YWlscy5jcmVkZW50aWFscyA9IHsgdG9rZW46IHRva2VuLCBzZWNyZXQ6IHNlY3JldH07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkZXRhaWxzLmVycm9yID0gXCJpbnZhbGlkX2NyZWRlbnRpYWxfdG9rZW5fb3Jfc2VjcmV0XCI7XG4gICAgICB9XG4gICAgfVxuXG4gICAgYXdhaXQgT0F1dGguX2VuZE9mTG9naW5SZXNwb25zZShyZXMsIGRldGFpbHMpO1xuICB9XG59O1xuXG5jb25zdCBnZXRBc3NldCA9IChuYW1lKSA9PiB7XG4gIHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSwgcmVqZWN0KSA9PiBBc3NldHMuZ2V0VGV4dEFzeW5jKFxuICAgIGAke25hbWV9Lmh0bWxgLFxuICAgIChlcnIsIGRhdGEpID0+IGVyciA/IHJlamVjdChlcnIpIDogcmVzb2x2ZShkYXRhKSkpXG59XG4vLyBUaGlzIFwidGVtcGxhdGVcIiAobm90IGEgcmVhbCBTcGFjZWJhcnMgdGVtcGxhdGUsIGp1c3QgYW4gSFRNTCBmaWxlXG4vLyB3aXRoIHNvbWUgIyNQTEFDRUhPTERFUiMjcykgY29tbXVuaWNhdGVzIHRoZSBjcmVkZW50aWFsIHNlY3JldCBiYWNrXG4vLyB0byB0aGUgbWFpbiB3aW5kb3cgYW5kIHRoZW4gY2xvc2VzIHRoZSBwb3B1cC5cbk9BdXRoLl9lbmRPZlBvcHVwUmVzcG9uc2VUZW1wbGF0ZSA9XG4gIGFzeW5jICgpID0+IGF3YWl0IGdldEFzc2V0KCdlbmRfb2ZfcG9wdXBfcmVzcG9uc2UnKVxuXG5PQXV0aC5fZW5kT2ZSZWRpcmVjdFJlc3BvbnNlVGVtcGxhdGUgPVxuICBhc3luYyAoKSA9PiBhd2FpdCBnZXRBc3NldCgnZW5kX29mX3JlZGlyZWN0X3Jlc3BvbnNlJylcblxuLy8gUmVuZGVycyB0aGUgZW5kIG9mIGxvZ2luIHJlc3BvbnNlIHRlbXBsYXRlIGludG8gc29tZSBIVE1MIGFuZCBKYXZhU2NyaXB0XG4vLyB0aGF0IGNsb3NlcyB0aGUgcG9wdXAgb3IgcmVkaXJlY3RzIGF0IHRoZSBlbmQgb2YgdGhlIE9BdXRoIGZsb3cuXG4vL1xuLy8gb3B0aW9ucyBhcmU6XG4vLyAgIC0gbG9naW5TdHlsZSAoXCJwb3B1cFwiIG9yIFwicmVkaXJlY3RcIilcbi8vICAgLSBzZXRDcmVkZW50aWFsVG9rZW4gKGJvb2xlYW4pXG4vLyAgIC0gY3JlZGVudGlhbFRva2VuXG4vLyAgIC0gY3JlZGVudGlhbFNlY3JldFxuLy8gICAtIHJlZGlyZWN0VXJsXG4vLyAgIC0gaXNDb3Jkb3ZhIChib29sZWFuKVxuLy9cbmNvbnN0IHJlbmRlckVuZE9mTG9naW5SZXNwb25zZSA9IGFzeW5jIG9wdGlvbnMgPT4ge1xuICAvLyBJdCB3b3VsZCBiZSBuaWNlIHRvIHVzZSBCbGF6ZSBoZXJlLCBidXQgaXQncyBhIGxpdHRsZSB0cmlja3lcbiAgLy8gYmVjYXVzZSBvdXIgbXVzdGFjaGVzIHdvdWxkIGJlIGluc2lkZSBhIDxzY3JpcHQ+IHRhZywgYW5kIEJsYXplXG4gIC8vIHdvdWxkIHRyZWF0IHRoZSA8c2NyaXB0PiB0YWcgY29udGVudHMgYXMgdGV4dCAoZS5nLiBlbmNvZGUgJyYnIGFzXG4gIC8vICcmYW1wOycpLiBTbyB3ZSBqdXN0IGRvIGEgc2ltcGxlIHJlcGxhY2UuXG5cbiAgY29uc3QgZXNjYXBlID0gcyA9PiB7XG4gICAgaWYgKHMpIHtcbiAgICAgIHJldHVybiBzLnJlcGxhY2UoLyYvZywgXCImYW1wO1wiKS5cbiAgICAgICAgcmVwbGFjZSgvPC9nLCBcIiZsdDtcIikuXG4gICAgICAgIHJlcGxhY2UoLz4vZywgXCImZ3Q7XCIpLlxuICAgICAgICByZXBsYWNlKC9cXFwiL2csIFwiJnF1b3Q7XCIpLlxuICAgICAgICByZXBsYWNlKC9cXCcvZywgXCImI3gyNztcIikuXG4gICAgICAgIHJlcGxhY2UoL1xcLy9nLCBcIiYjeDJGO1wiKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHM7XG4gICAgfVxuICB9O1xuXG4gIC8vIEVzY2FwZSBldmVyeXRoaW5nIGp1c3QgdG8gYmUgc2FmZSAod2UndmUgYWxyZWFkeSBjaGVja2VkIHRoYXQgc29tZVxuICAvLyBvZiB0aGlzIGRhdGEgLS0gdGhlIHRva2VuIGFuZCBzZWNyZXQgLS0gYXJlIHNhZmUpLlxuICBjb25zdCBjb25maWcgPSB7XG4gICAgc2V0Q3JlZGVudGlhbFRva2VuOiAhISBvcHRpb25zLnNldENyZWRlbnRpYWxUb2tlbixcbiAgICBjcmVkZW50aWFsVG9rZW46IGVzY2FwZShvcHRpb25zLmNyZWRlbnRpYWxUb2tlbiksXG4gICAgY3JlZGVudGlhbFNlY3JldDogZXNjYXBlKG9wdGlvbnMuY3JlZGVudGlhbFNlY3JldCksXG4gICAgc3RvcmFnZVByZWZpeDogZXNjYXBlKE9BdXRoLl9zdG9yYWdlVG9rZW5QcmVmaXgpLFxuICAgIHJlZGlyZWN0VXJsOiBlc2NhcGUob3B0aW9ucy5yZWRpcmVjdFVybCksXG4gICAgaXNDb3Jkb3ZhOiAhISBvcHRpb25zLmlzQ29yZG92YVxuICB9O1xuXG4gIGxldCB0ZW1wbGF0ZTtcbiAgaWYgKG9wdGlvbnMubG9naW5TdHlsZSA9PT0gJ3BvcHVwJykge1xuICAgIHRlbXBsYXRlID0gYXdhaXQgT0F1dGguX2VuZE9mUG9wdXBSZXNwb25zZVRlbXBsYXRlKCk7XG4gIH0gZWxzZSBpZiAob3B0aW9ucy5sb2dpblN0eWxlID09PSAncmVkaXJlY3QnKSB7XG4gICAgdGVtcGxhdGUgPSBhd2FpdCBPQXV0aC5fZW5kT2ZSZWRpcmVjdFJlc3BvbnNlVGVtcGxhdGUoKTtcbiAgfSBlbHNlIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoYGludmFsaWQgbG9naW5TdHlsZTogJHtvcHRpb25zLmxvZ2luU3R5bGV9YCk7XG4gIH1cbiAgY29uc3QgcmVzdWx0ID0gdGVtcGxhdGUucmVwbGFjZSgvIyNDT05GSUcjIy8sIEpTT04uc3RyaW5naWZ5KGNvbmZpZykpXG4gICAgLnJlcGxhY2UoXG4gICAgICAvIyNST09UX1VSTF9QQVRIX1BSRUZJWCMjLywgX19tZXRlb3JfcnVudGltZV9jb25maWdfXy5ST09UX1VSTF9QQVRIX1BSRUZJWFxuICAgICk7XG5cbiAgcmV0dXJuIGA8IURPQ1RZUEUgaHRtbD5cXG4ke3Jlc3VsdH1gO1xufTtcblxuLy8gV3JpdGVzIGFuIEhUVFAgcmVzcG9uc2UgdG8gdGhlIHBvcHVwIHdpbmRvdyBhdCB0aGUgZW5kIG9mIGFuIE9BdXRoXG4vLyBsb2dpbiBmbG93LiBBdCB0aGlzIHBvaW50LCBpZiB0aGUgdXNlciBoYXMgc3VjY2Vzc2Z1bGx5IGF1dGhlbnRpY2F0ZWRcbi8vIHRvIHRoZSBPQXV0aCBzZXJ2ZXIgYW5kIGF1dGhvcml6ZWQgdGhpcyBhcHAsIHdlIGNvbW11bmljYXRlIHRoZVxuLy8gY3JlZGVudGlhbFRva2VuIGFuZCBjcmVkZW50aWFsU2VjcmV0IHRvIHRoZSBtYWluIHdpbmRvdy4gVGhlIG1haW5cbi8vIHdpbmRvdyBtdXN0IHByb3ZpZGUgYm90aCB0aGVzZSB2YWx1ZXMgdG8gdGhlIEREUCBgbG9naW5gIG1ldGhvZCB0b1xuLy8gYXV0aGVudGljYXRlIGl0cyBERFAgY29ubmVjdGlvbi4gQWZ0ZXIgY29tbXVuaWNhdGluZyB0aGVzZSB2YWx1ZXMgdG9cbi8vIHRoZSBtYWluIHdpbmRvdywgd2UgY2xvc2UgdGhlIHBvcHVwLlxuLy9cbi8vIFdlIGV4cG9ydCB0aGlzIGZ1bmN0aW9uIHNvIHRoYXQgZGV2ZWxvcGVycyBjYW4gb3ZlcnJpZGUgdGhpc1xuLy8gYmVoYXZpb3IsIHdoaWNoIGlzIHBhcnRpY3VsYXJseSB1c2VmdWwgaW4sIGZvciBleGFtcGxlLCBzb21lIG1vYmlsZVxuLy8gZW52aXJvbm1lbnRzIHdoZXJlIHBvcHVwcyBhbmQvb3IgYHdpbmRvdy5vcGVuZXJgIGRvbid0IHdvcmsuIEZvclxuLy8gZXhhbXBsZSwgYW4gYXBwIGNvdWxkIG92ZXJyaWRlIGBPQXV0aC5fZW5kT2ZQb3B1cFJlc3BvbnNlYCB0byBwdXQgdGhlXG4vLyBjcmVkZW50aWFsIHRva2VuIGFuZCBjcmVkZW50aWFsIHNlY3JldCBpbiB0aGUgcG9wdXAgVVJMIGZvciB0aGUgbWFpblxuLy8gd2luZG93IHRvIHJlYWQgdGhlbSB0aGVyZSBpbnN0ZWFkIG9mIHVzaW5nIGB3aW5kb3cub3BlbmVyYC4gSWYgeW91XG4vLyBvdmVycmlkZSB0aGlzIGZ1bmN0aW9uLCB5b3UgdGFrZSByZXNwb25zaWJpbGl0eSBmb3Igd3JpdGluZyB0byB0aGVcbi8vIHJlcXVlc3QgYW5kIGNhbGxpbmcgYHJlcy5lbmQoKWAgdG8gY29tcGxldGUgdGhlIHJlcXVlc3QuXG4vL1xuLy8gQXJndW1lbnRzOlxuLy8gICAtIHJlczogdGhlIEhUVFAgcmVzcG9uc2Ugb2JqZWN0XG4vLyAgIC0gZGV0YWlsczpcbi8vICAgICAgLSBxdWVyeTogdGhlIHF1ZXJ5IHN0cmluZyBvbiB0aGUgSFRUUCByZXF1ZXN0XG4vLyAgICAgIC0gY3JlZGVudGlhbHM6IHsgdG9rZW46ICosIHNlY3JldDogKiB9LiBJZiBwcmVzZW50LCB0aGlzIGZpZWxkXG4vLyAgICAgICAgaW5kaWNhdGVzIHRoYXQgdGhlIGxvZ2luIHdhcyBzdWNjZXNzZnVsLiBSZXR1cm4gdGhlc2UgdmFsdWVzXG4vLyAgICAgICAgdG8gdGhlIGNsaWVudCwgd2hvIGNhbiB1c2UgdGhlbSB0byBsb2cgaW4gb3ZlciBERFAuIElmXG4vLyAgICAgICAgcHJlc2VudCwgdGhlIHZhbHVlcyBoYXZlIGJlZW4gY2hlY2tlZCBhZ2FpbnN0IGEgbGltaXRlZFxuLy8gICAgICAgIGNoYXJhY3RlciBzZXQgYW5kIGFyZSBzYWZlIHRvIGluY2x1ZGUgaW4gSFRNTC5cbi8vICAgICAgLSBlcnJvcjogaWYgcHJlc2VudCwgYSBzdHJpbmcgb3IgRXJyb3IgaW5kaWNhdGluZyBhbiBlcnJvciB0aGF0XG4vLyAgICAgICAgb2NjdXJyZWQgZHVyaW5nIHRoZSBsb2dpbi4gVGhpcyBjYW4gY29tZSBmcm9tIHRoZSBjbGllbnQgYW5kXG4vLyAgICAgICAgc28gc2hvdWxkbid0IGJlIHRydXN0ZWQgZm9yIHNlY3VyaXR5IGRlY2lzaW9ucyBvciBpbmNsdWRlZCBpblxuLy8gICAgICAgIHRoZSByZXNwb25zZSB3aXRob3V0IHNhbml0aXppbmcgaXQgZmlyc3QuIE9ubHkgb25lIG9mIGBlcnJvcmBcbi8vICAgICAgICBvciBgY3JlZGVudGlhbHNgIHNob3VsZCBiZSBzZXQuXG5PQXV0aC5fZW5kT2ZMb2dpblJlc3BvbnNlID0gYXN5bmMgKHJlcywgZGV0YWlscykgPT4ge1xuICByZXMud3JpdGVIZWFkKDIwMCwgeydDb250ZW50LVR5cGUnOiAndGV4dC9odG1sJ30pO1xuXG4gIGxldCByZWRpcmVjdFVybDtcbiAgaWYgKGRldGFpbHMubG9naW5TdHlsZSA9PT0gJ3JlZGlyZWN0Jykge1xuICAgIHJlZGlyZWN0VXJsID0gT0F1dGguX3N0YXRlRnJvbVF1ZXJ5KGRldGFpbHMucXVlcnkpLnJlZGlyZWN0VXJsO1xuICAgIGNvbnN0IGFwcEhvc3QgPSBNZXRlb3IuYWJzb2x1dGVVcmwoKTtcbiAgICBpZiAoXG4gICAgICAhTWV0ZW9yLnNldHRpbmdzPy5wYWNrYWdlcz8ub2F1dGg/LmRpc2FibGVDaGVja1JlZGlyZWN0VXJsT3JpZ2luICYmXG4gICAgICBPQXV0aC5fY2hlY2tSZWRpcmVjdFVybE9yaWdpbihyZWRpcmVjdFVybCkpIHtcbiAgICAgIGRldGFpbHMuZXJyb3IgPSBgcmVkaXJlY3RVcmwgKCR7cmVkaXJlY3RVcmx9YCArXG4gICAgICAgIGApIGlzIG5vdCBvbiB0aGUgc2FtZSBob3N0IGFzIHRoZSBhcHAgKCR7YXBwSG9zdH0pYDtcbiAgICAgIHJlZGlyZWN0VXJsID0gYXBwSG9zdDtcbiAgICB9XG4gIH1cblxuICBjb25zdCBpc0NvcmRvdmEgPSBPQXV0aC5faXNDb3Jkb3ZhRnJvbVF1ZXJ5KGRldGFpbHMucXVlcnkpO1xuXG4gIGlmIChkZXRhaWxzLmVycm9yKSB7XG4gICAgTG9nLndhcm4oXCJFcnJvciBpbiBPQXV0aCBTZXJ2ZXI6IFwiICtcbiAgICAgICAgICAgICAoZGV0YWlscy5lcnJvciBpbnN0YW5jZW9mIEVycm9yID9cbiAgICAgICAgICAgICAgZGV0YWlscy5lcnJvci5tZXNzYWdlIDogZGV0YWlscy5lcnJvcikpO1xuICAgIHJlcy5lbmQoYXdhaXQgcmVuZGVyRW5kT2ZMb2dpblJlc3BvbnNlKHtcbiAgICAgIGxvZ2luU3R5bGU6IGRldGFpbHMubG9naW5TdHlsZSxcbiAgICAgIHNldENyZWRlbnRpYWxUb2tlbjogZmFsc2UsXG4gICAgICByZWRpcmVjdFVybCxcbiAgICAgIGlzQ29yZG92YSxcbiAgICB9KSwgXCJ1dGYtOFwiKTtcbiAgICByZXR1cm47XG4gIH1cblxuICAvLyBJZiB3ZSBoYXZlIGEgY3JlZGVudGlhbFNlY3JldCwgcmVwb3J0IGl0IGJhY2sgdG8gdGhlIHBhcmVudFxuICAvLyB3aW5kb3csIHdpdGggdGhlIGNvcnJlc3BvbmRpbmcgY3JlZGVudGlhbFRva2VuLiBUaGUgcGFyZW50IHdpbmRvd1xuICAvLyB1c2VzIHRoZSBjcmVkZW50aWFsVG9rZW4gYW5kIGNyZWRlbnRpYWxTZWNyZXQgdG8gbG9nIGluIG92ZXIgRERQLlxuICByZXMuZW5kKGF3YWl0IHJlbmRlckVuZE9mTG9naW5SZXNwb25zZSh7XG4gICAgbG9naW5TdHlsZTogZGV0YWlscy5sb2dpblN0eWxlLFxuICAgIHNldENyZWRlbnRpYWxUb2tlbjogdHJ1ZSxcbiAgICBjcmVkZW50aWFsVG9rZW46IGRldGFpbHMuY3JlZGVudGlhbHMudG9rZW4sXG4gICAgY3JlZGVudGlhbFNlY3JldDogZGV0YWlscy5jcmVkZW50aWFscy5zZWNyZXQsXG4gICAgcmVkaXJlY3RVcmwsXG4gICAgaXNDb3Jkb3ZhLFxuICB9KSwgXCJ1dGYtOFwiKTtcbn07XG5cblxuY29uc3QgT0F1dGhFbmNyeXB0aW9uID0gUGFja2FnZVtcIm9hdXRoLWVuY3J5cHRpb25cIl0gJiYgUGFja2FnZVtcIm9hdXRoLWVuY3J5cHRpb25cIl0uT0F1dGhFbmNyeXB0aW9uO1xuXG5jb25zdCB1c2luZ09BdXRoRW5jcnlwdGlvbiA9ICgpID0+XG4gIE9BdXRoRW5jcnlwdGlvbiAmJiBPQXV0aEVuY3J5cHRpb24ua2V5SXNMb2FkZWQoKTtcblxuLy8gRW5jcnlwdCBzZW5zaXRpdmUgc2VydmljZSBkYXRhIHN1Y2ggYXMgYWNjZXNzIHRva2VucyBpZiB0aGVcbi8vIFwib2F1dGgtZW5jcnlwdGlvblwiIHBhY2thZ2UgaXMgbG9hZGVkIGFuZCB0aGUgb2F1dGggc2VjcmV0IGtleSBoYXNcbi8vIGJlZW4gc3BlY2lmaWVkLiAgUmV0dXJucyB0aGUgdW5lbmNyeXB0ZWQgcGxhaW50ZXh0IG90aGVyd2lzZS5cbi8vXG4vLyBUaGUgdXNlciBpZCBpcyBub3Qgc3BlY2lmaWVkIGJlY2F1c2UgdGhlIHVzZXIgaXNuJ3Qga25vd24geWV0IGF0XG4vLyB0aGlzIHBvaW50IGluIHRoZSBvYXV0aCBhdXRoZW50aWNhdGlvbiBwcm9jZXNzLiAgQWZ0ZXIgdGhlIG9hdXRoXG4vLyBhdXRoZW50aWNhdGlvbiBwcm9jZXNzIGNvbXBsZXRlcyB0aGUgZW5jcnlwdGVkIHNlcnZpY2UgZGF0YSBmaWVsZHNcbi8vIHdpbGwgYmUgcmUtZW5jcnlwdGVkIHdpdGggdGhlIHVzZXIgaWQgaW5jbHVkZWQgYmVmb3JlIGluc2VydGluZyB0aGVcbi8vIHNlcnZpY2UgZGF0YSBpbnRvIHRoZSB1c2VyIGRvY3VtZW50LlxuLy9cbk9BdXRoLnNlYWxTZWNyZXQgPSBwbGFpbnRleHQgPT4ge1xuICBpZiAodXNpbmdPQXV0aEVuY3J5cHRpb24oKSlcbiAgICByZXR1cm4gT0F1dGhFbmNyeXB0aW9uLnNlYWwocGxhaW50ZXh0KTtcbiAgZWxzZVxuICAgIHJldHVybiBwbGFpbnRleHQ7XG59O1xuXG4vLyBVbmVuY3J5cHQgYSBzZXJ2aWNlIGRhdGEgZmllbGQsIGlmIHRoZSBcIm9hdXRoLWVuY3J5cHRpb25cIlxuLy8gcGFja2FnZSBpcyBsb2FkZWQgYW5kIHRoZSBmaWVsZCBpcyBlbmNyeXB0ZWQuXG4vL1xuLy8gVGhyb3dzIGFuIGVycm9yIGlmIHRoZSBcIm9hdXRoLWVuY3J5cHRpb25cIiBwYWNrYWdlIGlzIGxvYWRlZCBhbmQgdGhlXG4vLyBmaWVsZCBpcyBlbmNyeXB0ZWQsIGJ1dCB0aGUgb2F1dGggc2VjcmV0IGtleSBoYXNuJ3QgYmVlbiBzcGVjaWZpZWQuXG4vL1xuT0F1dGgub3BlblNlY3JldCA9IChtYXliZVNlY3JldCwgdXNlcklkKSA9PiB7XG4gIGlmICghUGFja2FnZVtcIm9hdXRoLWVuY3J5cHRpb25cIl0gfHwgIU9BdXRoRW5jcnlwdGlvbi5pc1NlYWxlZChtYXliZVNlY3JldCkpXG4gICAgcmV0dXJuIG1heWJlU2VjcmV0O1xuXG4gIHJldHVybiBPQXV0aEVuY3J5cHRpb24ub3BlbihtYXliZVNlY3JldCwgdXNlcklkKTtcbn07XG5cbi8vIFVuZW5jcnlwdCBmaWVsZHMgaW4gdGhlIHNlcnZpY2UgZGF0YSBvYmplY3QuXG4vL1xuT0F1dGgub3BlblNlY3JldHMgPSAoc2VydmljZURhdGEsIHVzZXJJZCkgPT4ge1xuICBjb25zdCByZXN1bHQgPSB7fTtcbiAgT2JqZWN0LmtleXMoc2VydmljZURhdGEpLmZvckVhY2goa2V5ID0+XG4gICAgcmVzdWx0W2tleV0gPSBPQXV0aC5vcGVuU2VjcmV0KHNlcnZpY2VEYXRhW2tleV0sIHVzZXJJZClcbiAgKTtcbiAgcmV0dXJuIHJlc3VsdDtcbn07XG5cbk9BdXRoLl9hZGRWYWx1ZXNUb1F1ZXJ5UGFyYW1zID0gKFxuICB2YWx1ZXMgPSB7fSxcbiAgcXVlcnlQYXJhbXMgPSBuZXcgVVJMU2VhcmNoUGFyYW1zKClcbikgPT4ge1xuICBPYmplY3QuZW50cmllcyh2YWx1ZXMpLmZvckVhY2goKFtrZXksIHZhbHVlXSkgPT4ge1xuICAgIHF1ZXJ5UGFyYW1zLnNldChrZXksIGAke3ZhbHVlfWApO1xuICB9KTtcbiAgcmV0dXJuIHF1ZXJ5UGFyYW1zO1xufTtcblxuT0F1dGguX2ZldGNoID0gYXN5bmMgKFxuICB1cmwsXG4gIG1ldGhvZCA9ICdHRVQnLFxuICB7IGhlYWRlcnMgPSB7fSwgcXVlcnlQYXJhbXMgPSB7fSwgYm9keSwgLi4ub3B0aW9ucyB9ID0ge31cbikgPT4ge1xuICBjb25zdCB1cmxXaXRoUGFyYW1zID0gbmV3IFVSTCh1cmwpO1xuXG4gIE9BdXRoLl9hZGRWYWx1ZXNUb1F1ZXJ5UGFyYW1zKHF1ZXJ5UGFyYW1zLCB1cmxXaXRoUGFyYW1zLnNlYXJjaFBhcmFtcyk7XG5cbiAgY29uc3QgcmVxdWVzdE9wdGlvbnMgPSB7XG4gICAgbWV0aG9kOiBtZXRob2QudG9VcHBlckNhc2UoKSxcbiAgICBoZWFkZXJzLFxuICAgIC4uLihib2R5ID8geyBib2R5IH0gOiB7fSksXG4gICAgLi4ub3B0aW9ucyxcbiAgfTtcbiAgcmV0dXJuIGZldGNoKHVybFdpdGhQYXJhbXMudG9TdHJpbmcoKSwgcmVxdWVzdE9wdGlvbnMpO1xufTtcbiIsIi8vXG4vLyBXaGVuIGFuIG9hdXRoIHJlcXVlc3QgaXMgbWFkZSwgTWV0ZW9yIHJlY2VpdmVzIG9hdXRoIGNyZWRlbnRpYWxzXG4vLyBpbiBvbmUgYnJvd3NlciB0YWIsIGFuZCB0ZW1wb3JhcmlseSBwZXJzaXN0cyB0aGVtIHdoaWxlIHRoYXRcbi8vIHRhYiBpcyBjbG9zZWQsIHRoZW4gcmV0cmlldmVzIHRoZW0gaW4gdGhlIGJyb3dzZXIgdGFiIHRoYXRcbi8vIGluaXRpYXRlZCB0aGUgY3JlZGVudGlhbCByZXF1ZXN0LlxuLy9cbi8vIF9wZW5kaW5nQ3JlZGVudGlhbHMgaXMgdGhlIHN0b3JhZ2UgbWVjaGFuaXNtIHVzZWQgdG8gc2hhcmUgdGhlXG4vLyBjcmVkZW50aWFsIGJldHdlZW4gdGhlIDIgdGFic1xuLy9cblxuXG4vLyBDb2xsZWN0aW9uIGNvbnRhaW5pbmcgcGVuZGluZyBjcmVkZW50aWFscyBvZiBvYXV0aCBjcmVkZW50aWFsIHJlcXVlc3RzXG4vLyBIYXMga2V5LCBjcmVkZW50aWFsLCBhbmQgY3JlYXRlZEF0IGZpZWxkcy5cbk9BdXRoLl9wZW5kaW5nQ3JlZGVudGlhbHMgPSBuZXcgTW9uZ28uQ29sbGVjdGlvbihcbiAgXCJtZXRlb3Jfb2F1dGhfcGVuZGluZ0NyZWRlbnRpYWxzXCIsIHtcbiAgICBfcHJldmVudEF1dG9wdWJsaXNoOiB0cnVlXG4gIH0pO1xuXG4vLyBUT0RPW0ZJQkVSU106IEkgTmVlZCBUTEFcbmFzeW5jIGZ1bmN0aW9uIGluaXQoKSB7XG4gIGF3YWl0IE9BdXRoLl9wZW5kaW5nQ3JlZGVudGlhbHMuY3JlYXRlSW5kZXhBc3luYygna2V5JywgeyB1bmlxdWU6IHRydWUgfSk7XG4gIGF3YWl0IE9BdXRoLl9wZW5kaW5nQ3JlZGVudGlhbHMuY3JlYXRlSW5kZXhBc3luYygnY3JlZGVudGlhbFNlY3JldCcpO1xuICBhd2FpdCBPQXV0aC5fcGVuZGluZ0NyZWRlbnRpYWxzLmNyZWF0ZUluZGV4QXN5bmMoJ2NyZWF0ZWRBdCcpO1xufVxuaW5pdCgpXG5cblxuXG4vLyBQZXJpb2RpY2FsbHkgY2xlYXIgb2xkIGVudHJpZXMgdGhhdCB3ZXJlIG5ldmVyIHJldHJpZXZlZFxuY29uc3QgX2NsZWFuU3RhbGVSZXN1bHRzID0gYXN5bmMgKCkgPT4ge1xuICAvLyBSZW1vdmUgY3JlZGVudGlhbHMgb2xkZXIgdGhhbiAxIG1pbnV0ZVxuICBjb25zdCB0aW1lQ3V0b2ZmID0gbmV3IERhdGUoKTtcbiAgdGltZUN1dG9mZi5zZXRNaW51dGVzKHRpbWVDdXRvZmYuZ2V0TWludXRlcygpIC0gMSk7XG4gIGF3YWl0IE9BdXRoLl9wZW5kaW5nQ3JlZGVudGlhbHMucmVtb3ZlQXN5bmMoeyBjcmVhdGVkQXQ6IHsgJGx0OiB0aW1lQ3V0b2ZmIH0gfSk7XG59O1xuY29uc3QgX2NsZWFudXBIYW5kbGUgPSBNZXRlb3Iuc2V0SW50ZXJ2YWwoX2NsZWFuU3RhbGVSZXN1bHRzLCA2MCAqIDEwMDApO1xuXG5cbi8vIFN0b3JlcyB0aGUga2V5IGFuZCBjcmVkZW50aWFsIGluIHRoZSBfcGVuZGluZ0NyZWRlbnRpYWxzIGNvbGxlY3Rpb24uXG4vLyBXaWxsIHRocm93IGFuIGV4Y2VwdGlvbiBpZiBga2V5YCBpcyBub3QgYSBzdHJpbmcuXG4vL1xuLy8gQHBhcmFtIGtleSB7c3RyaW5nfVxuLy8gQHBhcmFtIGNyZWRlbnRpYWwge09iamVjdH0gICBUaGUgY3JlZGVudGlhbCB0byBzdG9yZVxuLy8gQHBhcmFtIGNyZWRlbnRpYWxTZWNyZXQge3N0cmluZ30gQSBzZWNyZXQgdGhhdCBtdXN0IGJlIHByZXNlbnRlZCBpblxuLy8gICBhZGRpdGlvbiB0byB0aGUgYGtleWAgdG8gcmV0cmlldmUgdGhlIGNyZWRlbnRpYWxcbi8vXG5PQXV0aC5fc3RvcmVQZW5kaW5nQ3JlZGVudGlhbCA9XG4gIGFzeW5jIChrZXksIGNyZWRlbnRpYWwsIGNyZWRlbnRpYWxTZWNyZXQgPSBudWxsKSA9PiB7XG4gICAgY2hlY2soa2V5LCBTdHJpbmcpO1xuICAgIGNoZWNrKGNyZWRlbnRpYWxTZWNyZXQsIE1hdGNoLk1heWJlKFN0cmluZykpO1xuXG4gICAgaWYgKGNyZWRlbnRpYWwgaW5zdGFuY2VvZiBFcnJvcikge1xuICAgICAgY3JlZGVudGlhbCA9IHN0b3JhYmxlRXJyb3IoY3JlZGVudGlhbCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNyZWRlbnRpYWwgPSBPQXV0aC5zZWFsU2VjcmV0KGNyZWRlbnRpYWwpO1xuICAgIH1cblxuICAgIC8vIFdlIGRvIGFuIHVwc2VydCBoZXJlIGluc3RlYWQgb2YgYW4gaW5zZXJ0IGluIGNhc2UgdGhlIHVzZXIgaGFwcGVuc1xuICAgIC8vIHRvIHNvbWVob3cgc2VuZCB0aGUgc2FtZSBgc3RhdGVgIHBhcmFtZXRlciB0d2ljZSBkdXJpbmcgYW4gT0F1dGhcbiAgICAvLyBsb2dpbjsgd2UgZG9uJ3Qgd2FudCBhIGR1cGxpY2F0ZSBrZXkgZXJyb3IuXG4gICAgYXdhaXQgT0F1dGguX3BlbmRpbmdDcmVkZW50aWFscy51cHNlcnRBc3luYyh7XG4gICAgICBrZXksXG4gICAgfSwge1xuICAgICAga2V5LFxuICAgICAgY3JlZGVudGlhbCxcbiAgICAgIGNyZWRlbnRpYWxTZWNyZXQsXG4gICAgICBjcmVhdGVkQXQ6IG5ldyBEYXRlKClcbiAgICB9KTtcbiAgfTtcblxuXG4vLyBSZXRyaWV2ZXMgYW5kIHJlbW92ZXMgYSBjcmVkZW50aWFsIGZyb20gdGhlIF9wZW5kaW5nQ3JlZGVudGlhbHMgY29sbGVjdGlvblxuLy9cbi8vIEBwYXJhbSBrZXkge3N0cmluZ31cbi8vIEBwYXJhbSBjcmVkZW50aWFsU2VjcmV0IHtzdHJpbmd9XG4vL1xuT0F1dGguX3JldHJpZXZlUGVuZGluZ0NyZWRlbnRpYWwgPVxuICBhc3luYyAoa2V5LCBjcmVkZW50aWFsU2VjcmV0ID0gbnVsbCkgPT4ge1xuICAgIGNoZWNrKGtleSwgU3RyaW5nKTtcblxuICAgIGNvbnN0IHBlbmRpbmdDcmVkZW50aWFsID0gYXdhaXQgT0F1dGguX3BlbmRpbmdDcmVkZW50aWFscy5maW5kT25lQXN5bmMoe1xuICAgICAga2V5LFxuICAgICAgY3JlZGVudGlhbFNlY3JldCxcbiAgICB9KTtcbiAgICBpZiAocGVuZGluZ0NyZWRlbnRpYWwpIHtcbiAgICAgIGF3YWl0IE9BdXRoLl9wZW5kaW5nQ3JlZGVudGlhbHMucmVtb3ZlQXN5bmMoeyBfaWQ6IHBlbmRpbmdDcmVkZW50aWFsLl9pZCB9KTtcbiAgICAgIGlmIChwZW5kaW5nQ3JlZGVudGlhbC5jcmVkZW50aWFsLmVycm9yKVxuICAgICAgICByZXR1cm4gcmVjcmVhdGVFcnJvcihwZW5kaW5nQ3JlZGVudGlhbC5jcmVkZW50aWFsLmVycm9yKTtcbiAgICAgIGVsc2VcbiAgICAgICAgcmV0dXJuIE9BdXRoLm9wZW5TZWNyZXQocGVuZGluZ0NyZWRlbnRpYWwuY3JlZGVudGlhbCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgfVxuICB9O1xuXG5cbi8vIENvbnZlcnQgYW4gRXJyb3IgaW50byBhbiBvYmplY3QgdGhhdCBjYW4gYmUgc3RvcmVkIGluIG1vbmdvXG4vLyBOb3RlOiBBIE1ldGVvci5FcnJvciBpcyByZWNvbnN0cnVjdGVkIGFzIGEgTWV0ZW9yLkVycm9yXG4vLyBBbGwgb3RoZXIgZXJyb3IgY2xhc3NlcyBhcmUgcmVjb25zdHJ1Y3RlZCBhcyBhIHBsYWluIEVycm9yLlxuLy8gVE9ETzogQ2FuIHdlIGRvIHRoaXMgbW9yZSBzaW1wbHkgd2l0aCBFSlNPTj9cbmNvbnN0IHN0b3JhYmxlRXJyb3IgPSBlcnJvciA9PiB7XG4gIGNvbnN0IHBsYWluT2JqZWN0ID0ge307XG4gIE9iamVjdC5nZXRPd25Qcm9wZXJ0eU5hbWVzKGVycm9yKS5mb3JFYWNoKFxuICAgIGtleSA9PiBwbGFpbk9iamVjdFtrZXldID0gZXJyb3Jba2V5XVxuICApO1xuXG4gIC8vIEtlZXAgdHJhY2sgb2Ygd2hldGhlciBpdCdzIGEgTWV0ZW9yLkVycm9yXG4gIGlmKGVycm9yIGluc3RhbmNlb2YgTWV0ZW9yLkVycm9yKSB7XG4gICAgcGxhaW5PYmplY3RbJ21ldGVvckVycm9yJ10gPSB0cnVlO1xuICB9XG5cbiAgcmV0dXJuIHsgZXJyb3I6IHBsYWluT2JqZWN0IH07XG59O1xuXG4vLyBDcmVhdGUgYW4gZXJyb3IgZnJvbSB0aGUgZXJyb3IgZm9ybWF0IHN0b3JlZCBpbiBtb25nb1xuY29uc3QgcmVjcmVhdGVFcnJvciA9IGVycm9yRG9jID0+IHtcbiAgbGV0IGVycm9yO1xuXG4gIGlmIChlcnJvckRvYy5tZXRlb3JFcnJvcikge1xuICAgIGVycm9yID0gbmV3IE1ldGVvci5FcnJvcigpO1xuICAgIGRlbGV0ZSBlcnJvckRvYy5tZXRlb3JFcnJvcjtcbiAgfSBlbHNlIHtcbiAgICBlcnJvciA9IG5ldyBFcnJvcigpO1xuICB9XG5cbiAgT2JqZWN0LmdldE93blByb3BlcnR5TmFtZXMoZXJyb3JEb2MpLmZvckVhY2goa2V5ID0+XG4gICAgZXJyb3Jba2V5XSA9IGVycm9yRG9jW2tleV1cbiAgKTtcblxuICByZXR1cm4gZXJyb3I7XG59O1xuIiwiT0F1dGguX3N0b3JhZ2VUb2tlblByZWZpeCA9IFwiTWV0ZW9yLm9hdXRoLmNyZWRlbnRpYWxTZWNyZXQtXCI7XG5cbk9BdXRoLl9yZWRpcmVjdFVyaSA9IChzZXJ2aWNlTmFtZSwgY29uZmlnLCBwYXJhbXMsIGFic29sdXRlVXJsT3B0aW9ucykgPT4ge1xuICAvLyBDbG9uZSBiZWNhdXNlIHdlJ3JlIGdvaW5nIHRvIG11dGF0ZSAncGFyYW1zJy4gVGhlICdjb3Jkb3ZhJyBhbmRcbiAgLy8gJ2FuZHJvaWQnIHBhcmFtZXRlcnMgYXJlIG9ubHkgdXNlZCBmb3IgcGlja2luZyB0aGUgaG9zdCBvZiB0aGVcbiAgLy8gcmVkaXJlY3QgVVJMLCBhbmQgbm90IGFjdHVhbGx5IGluY2x1ZGVkIGluIHRoZSByZWRpcmVjdCBVUkwgaXRzZWxmLlxuICBsZXQgaXNDb3Jkb3ZhID0gZmFsc2U7XG4gIGxldCBpc0FuZHJvaWQgPSBmYWxzZTtcbiAgaWYgKHBhcmFtcykge1xuICAgIHBhcmFtcyA9IHsgLi4ucGFyYW1zIH07XG4gICAgaXNDb3Jkb3ZhID0gcGFyYW1zLmNvcmRvdmE7XG4gICAgaXNBbmRyb2lkID0gcGFyYW1zLmFuZHJvaWQ7XG4gICAgZGVsZXRlIHBhcmFtcy5jb3Jkb3ZhO1xuICAgIGRlbGV0ZSBwYXJhbXMuYW5kcm9pZDtcbiAgICBpZiAoT2JqZWN0LmtleXMocGFyYW1zKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHBhcmFtcyA9IHVuZGVmaW5lZDtcbiAgICB9XG4gIH1cblxuICBpZiAoTWV0ZW9yLmlzU2VydmVyICYmIGlzQ29yZG92YSkge1xuICAgIGNvbnN0IHVybCA9IE5wbS5yZXF1aXJlKCd1cmwnKTtcbiAgICBsZXQgcm9vdFVybCA9IHByb2Nlc3MuZW52Lk1PQklMRV9ST09UX1VSTCB8fFxuICAgICAgICAgIF9fbWV0ZW9yX3J1bnRpbWVfY29uZmlnX18uUk9PVF9VUkw7XG5cbiAgICBpZiAoaXNBbmRyb2lkKSB7XG4gICAgICAvLyBNYXRjaCB0aGUgcmVwbGFjZSB0aGF0IHdlIGRvIGluIGNvcmRvdmEgYm9pbGVycGxhdGVcbiAgICAgIC8vIChib2lsZXJwbGF0ZS1nZW5lcmF0b3IgcGFja2FnZSkuXG4gICAgICAvLyBYWFggTWF5YmUgd2Ugc2hvdWxkIHB1dCB0aGlzIGluIGEgc2VwYXJhdGUgcGFja2FnZSBvciBzb21ldGhpbmdcbiAgICAgIC8vIHRoYXQgaXMgdXNlZCBoZXJlIGFuZCBieSBib2lsZXJwbGF0ZS1nZW5lcmF0b3I/IE9yIG1heWJlXG4gICAgICAvLyBgTWV0ZW9yLmFic29sdXRlVXJsYCBzaG91bGQga25vdyBob3cgdG8gZG8gdGhpcz9cbiAgICAgIGNvbnN0IHBhcnNlZFJvb3RVcmwgPSB1cmwucGFyc2Uocm9vdFVybCk7XG4gICAgICBpZiAocGFyc2VkUm9vdFVybC5ob3N0bmFtZSA9PT0gXCJsb2NhbGhvc3RcIikge1xuICAgICAgICBwYXJzZWRSb290VXJsLmhvc3RuYW1lID0gXCIxMC4wLjIuMlwiO1xuICAgICAgICBkZWxldGUgcGFyc2VkUm9vdFVybC5ob3N0O1xuICAgICAgfVxuICAgICAgcm9vdFVybCA9IHVybC5mb3JtYXQocGFyc2VkUm9vdFVybCk7XG4gICAgfVxuXG4gICAgYWJzb2x1dGVVcmxPcHRpb25zID0ge1xuICAgICAgLi4uYWJzb2x1dGVVcmxPcHRpb25zLFxuICAgICAgLy8gRm9yIENvcmRvdmEgY2xpZW50cywgcmVkaXJlY3QgdG8gdGhlIHNwZWNpYWwgQ29yZG92YSByb290IHVybFxuICAgICAgLy8gKGxpa2VseSBhIGxvY2FsIElQIGluIGRldmVsb3BtZW50IG1vZGUpLlxuICAgICAgcm9vdFVybCxcbiAgICB9O1xuICB9XG5cbiAgcmV0dXJuIFVSTC5fY29uc3RydWN0VXJsKFxuICAgIE1ldGVvci5hYnNvbHV0ZVVybChgX29hdXRoLyR7c2VydmljZU5hbWV9YCwgYWJzb2x1dGVVcmxPcHRpb25zKSxcbiAgICBudWxsLFxuICAgIHBhcmFtcyk7XG59O1xuIl19
