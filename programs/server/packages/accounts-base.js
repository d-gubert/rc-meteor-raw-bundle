Package["core-runtime"].queue("accounts-base",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var ECMAScript = Package.ecmascript.ECMAScript;
var DDPRateLimiter = Package['ddp-rate-limiter'].DDPRateLimiter;
var check = Package.check.check;
var Match = Package.check.Match;
var Random = Package.random.Random;
var EJSON = Package.ejson.EJSON;
var Hook = Package['callback-hook'].Hook;
var URL = Package.url.URL;
var URLSearchParams = Package.url.URLSearchParams;
var DDP = Package['ddp-client'].DDP;
var DDPServer = Package['ddp-server'].DDPServer;
var MongoInternals = Package.mongo.MongoInternals;
var Mongo = Package.mongo.Mongo;
var CollectionExtensions = Package.mongo.CollectionExtensions;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

/* Package-scope variables */
var Accounts;

var require = meteorInstall({"node_modules":{"meteor":{"accounts-base":{"server_main.js":function module(require,exports,module){

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                     //
// packages/accounts-base/server_main.js                                                                               //
//                                                                                                                     //
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                       //
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {"use strict"; try {module.export({AccountsServer:()=>AccountsServer});let AccountsServer;module.link("./accounts_server.js",{AccountsServer(v){AccountsServer=v}},0);if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();function _define_property(obj, key, value) {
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
var _Meteor_settings_packages, _Meteor_settings_packages1;

/**
 * @namespace Accounts
 * @summary The namespace for all server-side accounts-related methods.
 */ Accounts = new AccountsServer(Meteor.server, _object_spread({}, (_Meteor_settings_packages = Meteor.settings.packages) === null || _Meteor_settings_packages === void 0 ? void 0 : _Meteor_settings_packages.accounts, (_Meteor_settings_packages1 = Meteor.settings.packages) === null || _Meteor_settings_packages1 === void 0 ? void 0 : _Meteor_settings_packages1['accounts-base']));
// TODO[FIBERS]: I need TLA
Accounts.init().then();
// Users table. Don't use the normal autopublish, since we want to hide
// some fields. Code to autopublish this is in accounts_server.js.
// XXX Allow users to configure this collection name.
/**
 * @summary A [Mongo.Collection](#collections) containing user documents.
 * @locus Anywhere
 * @type {Mongo.Collection}
 * @importFromPackage meteor
 */ Meteor.users = Accounts.users;





//*/
__reifyAsyncResult__();} catch (_reifyError) { __reifyAsyncResult__(_reifyError); }}, { self: this, async: false });
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"accounts_common.js":function module(require,exports,module){

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                     //
// packages/accounts-base/accounts_common.js                                                                           //
//                                                                                                                     //
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                       //
module.export({AccountsCommon:()=>AccountsCommon});module.export({EXPIRE_TOKENS_INTERVAL_MS:()=>EXPIRE_TOKENS_INTERVAL_MS},true);let _async_to_generator;module.link("@swc/helpers/_/_async_to_generator",{_(v){_async_to_generator=v}},0);let _object_spread;module.link("@swc/helpers/_/_object_spread",{_(v){_object_spread=v}},1);let _object_spread_props;module.link("@swc/helpers/_/_object_spread_props",{_(v){_object_spread_props=v}},2);let Meteor;module.link('meteor/meteor',{Meteor(v){Meteor=v}},3);



// config option keys
const VALID_CONFIG_KEYS = [
    'sendVerificationEmail',
    'forbidClientAccountCreation',
    'restrictCreationByEmailDomain',
    'loginExpiration',
    'loginExpirationInDays',
    'oauthSecretKey',
    'passwordResetTokenExpirationInDays',
    'passwordResetTokenExpiration',
    'passwordEnrollTokenExpirationInDays',
    'passwordEnrollTokenExpiration',
    'ambiguousErrorMessages',
    'bcryptRounds',
    'argon2Enabled',
    'argon2Type',
    'argon2TimeCost',
    'argon2MemoryCost',
    'argon2Parallelism',
    'defaultFieldSelector',
    'collection',
    'loginTokenExpirationHours',
    'tokenSequenceLength',
    'clientStorage',
    'ddpUrl',
    'connection'
];
/**
 * @summary Super-constructor for AccountsClient and AccountsServer.
 * @locus Anywhere
 * @class AccountsCommon
 * @instancename accountsClientOrServer
 * @param options {Object} an object with fields:
 * - connection {Object} Optional DDP connection to reuse.
 * - ddpUrl {String} Optional URL for creating a new DDP connection.
 * - collection {String|Mongo.Collection} The name of the Mongo.Collection
 *     or the Mongo.Collection object to hold the users.
 */ class AccountsCommon {
    _initializeCollection(options) {
        if (options.collection && typeof options.collection !== 'string' && !(options.collection instanceof Mongo.Collection)) {
            throw new Meteor.Error('Collection parameter can be only of type string or "Mongo.Collection"');
        }
        let collectionName = 'users';
        if (typeof options.collection === 'string') {
            collectionName = options.collection;
        }
        let collection;
        if (options.collection instanceof Mongo.Collection) {
            collection = options.collection;
        } else {
            collection = new Mongo.Collection(collectionName, {
                _preventAutopublish: true,
                connection: this.connection
            });
        }
        return collection;
    }
    /**
   * @summary Get the current user id, or `null` if no user is logged in. A reactive data source.
   * @locus Anywhere
   */ userId() {
        throw new Error('userId method not implemented');
    }
    // merge the defaultFieldSelector with an existing options object
    _addDefaultFieldSelector(options = {}) {
        // this will be the most common case for most people, so make it quick
        if (!this._options.defaultFieldSelector) return options;
        // if no field selector then just use defaultFieldSelector
        if (!options.fields) return _object_spread_props(_object_spread({}, options), {
            fields: this._options.defaultFieldSelector
        });
        // if empty field selector then the full user object is explicitly requested, so obey
        const keys = Object.keys(options.fields);
        if (!keys.length) return options;
        // if the requested fields are +ve then ignore defaultFieldSelector
        // assume they are all either +ve or -ve because Mongo doesn't like mixed
        if (!!options.fields[keys[0]]) return options;
        // The requested fields are -ve.
        // If the defaultFieldSelector is +ve then use requested fields, otherwise merge them
        const keys2 = Object.keys(this._options.defaultFieldSelector);
        return this._options.defaultFieldSelector[keys2[0]] ? options : _object_spread_props(_object_spread({}, options), {
            fields: _object_spread({}, options.fields, this._options.defaultFieldSelector)
        });
    }
    /**
   * @summary Get the current user record, or `null` if no user is logged in. A reactive data source. In the server this fuction returns a promise.
   * @locus Anywhere
   * @param {Object} [options]
   * @param {MongoFieldSpecifier} options.fields Dictionary of fields to return or exclude.
   */ user(options) {
        if (Meteor.isServer) {
            console.warn([
                "`Meteor.user()` is deprecated on the server side.",
                "    To fetch the current user record on the server,",
                "    use `Meteor.userAsync()` instead."
            ].join("\n"));
        }
        const self = this;
        const userId = self.userId();
        const findOne = (...args)=>Meteor.isClient ? self.users.findOne(...args) : self.users.findOneAsync(...args);
        return userId ? findOne(userId, this._addDefaultFieldSelector(options)) : null;
    }
    /**
   * @summary Get the current user record, or `null` if no user is logged in.
   * @locus Anywhere
   * @param {Object} [options]
   * @param {MongoFieldSpecifier} options.fields Dictionary of fields to return or exclude.
   */ userAsync(options) {
        return _async_to_generator(function*() {
            const userId = this.userId();
            return userId ? this.users.findOneAsync(userId, this._addDefaultFieldSelector(options)) : null;
        }).call(this);
    }
    /**
   * @summary Set global accounts options. You can also set these in `Meteor.settings.packages.accounts` without the need to call this function.
   * @locus Anywhere
   * @param {Object} options
   * @param {Boolean} options.sendVerificationEmail New users with an email address will receive an address verification email.
   * @param {Boolean} options.forbidClientAccountCreation Calls to [`createUser`](#accounts_createuser) from the client will be rejected. In addition, if you are using [accounts-ui](#accountsui), the "Create account" link will not be available. **Important**: This option must be set on both the client and server to take full effect. If only set on the server, account creation will be blocked but the UI will still show the "Create account" link.
   * @param {String | Function} options.restrictCreationByEmailDomain If set to a string, only allows new users if the domain part of their email address matches the string. If set to a function, only allows new users if the function returns true.  The function is passed the full email address of the proposed new user.  Works with password-based sign-in and external services that expose email addresses (Google, Facebook, GitHub). All existing users still can log in after enabling this option. Example: `Accounts.config({ restrictCreationByEmailDomain: 'school.edu' })`.
   * @param {Number} options.loginExpiration The number of milliseconds from when a user logs in until their token expires and they are logged out, for a more granular control. If `loginExpirationInDays` is set, it takes precedent.
   * @param {Number} options.loginExpirationInDays The number of days from when a user logs in until their token expires and they are logged out. Defaults to 90. Set to `null` to disable login expiration.
   * @param {String} options.oauthSecretKey When using the `oauth-encryption` package, the 16 byte key using to encrypt sensitive account credentials in the database, encoded in base64.  This option may only be specified on the server.  See packages/oauth-encryption/README.md for details.
   * @param {Number} options.passwordResetTokenExpirationInDays The number of days from when a link to reset password is sent until token expires and user can't reset password with the link anymore. Defaults to 3.
   * @param {Number} options.passwordResetTokenExpiration The number of milliseconds from when a link to reset password is sent until token expires and user can't reset password with the link anymore. If `passwordResetTokenExpirationInDays` is set, it takes precedent.
   * @param {Number} options.passwordEnrollTokenExpirationInDays The number of days from when a link to set initial password is sent until token expires and user can't set password with the link anymore. Defaults to 30.
   * @param {Number} options.passwordEnrollTokenExpiration The number of milliseconds from when a link to set initial password is sent until token expires and user can't set password with the link anymore. If `passwordEnrollTokenExpirationInDays` is set, it takes precedent.
   * @param {Boolean} options.ambiguousErrorMessages Return ambiguous error messages from login failures to prevent user enumeration. Defaults to `true`.
   * @param {Number} options.bcryptRounds Allows override of number of bcrypt rounds (aka work factor) used to store passwords. The default is 10.
   * @param {Boolean} options.argon2Enabled Enable argon2 algorithm usage in replacement for bcrypt. The default is `false`.
   * @param {'argon2id' | 'argon2i' | 'argon2d'} options.argon2Type Allows override of the argon2 algorithm type. The default is `argon2id`.
   * @param {Number} options.argon2TimeCost Allows override of number of argon2 iterations (aka time cost) used to store passwords. The default is 2.
   * @param {Number} options.argon2MemoryCost Allows override of the amount of memory (in KiB) used by the argon2 algorithm. The default is 19456 (19MB).
   * @param {Number} options.argon2Parallelism Allows override of the number of threads used by the argon2 algorithm. The default is 1.
   * @param {MongoFieldSpecifier} options.defaultFieldSelector To exclude by default large custom fields from `Meteor.user()` and `Meteor.findUserBy...()` functions when called without a field selector, and all `onLogin`, `onLoginFailure` and `onLogout` callbacks.  Example: `Accounts.config({ defaultFieldSelector: { myBigArray: 0 }})`. Beware when using this. If, for instance, you do not include `email` when excluding the fields, you can have problems with functions like `forgotPassword` that will break because they won't have the required data available. It's recommend that you always keep the fields `_id`, `username`, and `email`.
   * @param {String|Mongo.Collection} options.collection A collection name or a Mongo.Collection object to hold the users.
   * @param {Number} options.loginTokenExpirationHours When using the package `accounts-2fa`, use this to set the amount of time a token sent is valid. As it's just a number, you can use, for example, 0.5 to make the token valid for just half hour. The default is 1 hour.
   * @param {Number} options.tokenSequenceLength When using the package `accounts-2fa`, use this to the size of the token sequence generated. The default is 6.
   * @param {'session' | 'local'} options.clientStorage By default login credentials are stored in local storage, setting this to true will switch to using session storage.
   * 
   * @example
   * // For UI-related options like forbidClientAccountCreation, call Accounts.config on both client and server
   * // Create a shared configuration file (e.g., lib/accounts-config.js):
   * import { Accounts } from 'meteor/accounts-base';
   * 
   * Accounts.config({
   *   forbidClientAccountCreation: true,
   *   sendVerificationEmail: true,
   * });
   * 
   * // Then import this file in both client/main.js and server/main.js:
   * // import '../lib/accounts-config.js';
   */ config(options) {
        // We don't want users to accidentally only call Accounts.config on the
        // client, where some of the options will have partial effects (eg removing
        // the "create account" button from accounts-ui if forbidClientAccountCreation
        // is set, or redirecting Google login to a specific-domain page) without
        // having their full effects.
        if (Meteor.isServer) {
            __meteor_runtime_config__.accountsConfigCalled = true;
        } else if (!__meteor_runtime_config__.accountsConfigCalled) {
            // XXX would be nice to "crash" the client and replace the UI with an error
            // message, but there's no trivial way to do this.
            Meteor._debug('Accounts.config was called on the client but not on the ' + 'server; some configuration options may not take effect.');
        }
        // We need to validate the oauthSecretKey option at the time
        // Accounts.config is called. We also deliberately don't store the
        // oauthSecretKey in Accounts._options.
        if (Object.prototype.hasOwnProperty.call(options, 'oauthSecretKey')) {
            if (Meteor.isClient) {
                throw new Error('The oauthSecretKey option may only be specified on the server');
            }
            if (!Package['oauth-encryption']) {
                throw new Error('The oauth-encryption package must be loaded to set oauthSecretKey');
            }
            Package['oauth-encryption'].OAuthEncryption.loadKey(options.oauthSecretKey);
            options = _object_spread({}, options);
            delete options.oauthSecretKey;
        }
        // Validate config options keys
        for (const key of Object.keys(options)){
            if (!VALID_CONFIG_KEYS.includes(key)) {
                console.error(`Accounts.config: Invalid key: ${key}`);
            }
        }
        // set values in Accounts._options
        for (const key of VALID_CONFIG_KEYS){
            if (key in options) {
                if (key in this._options) {
                    if (key !== 'collection' && Meteor.isTest && key !== 'clientStorage') {
                        throw new Meteor.Error(`Can't set \`${key}\` more than once`);
                    }
                }
                this._options[key] = options[key];
            }
        }
        if (options.collection && options.collection !== this.users._name && options.collection !== this.users) {
            this.users = this._initializeCollection(options);
        }
    }
    /**
   * @summary Register a callback to be called after a login attempt succeeds.
   * @locus Anywhere
   * @param {Function} func The callback to be called when login is successful.
   *                        The callback receives a single object that
   *                        holds login details. This object contains the login
   *                        result type (password, resume, etc.) on both the
   *                        client and server. `onLogin` callbacks registered
   *                        on the server also receive extra data, such
   *                        as user details, connection information, etc.
   */ onLogin(func) {
        let ret = this._onLoginHook.register(func);
        // call the just registered callback if already logged in
        this._startupCallback(ret.callback);
        return ret;
    }
    /**
   * @summary Register a callback to be called after a login attempt fails.
   * @locus Anywhere
   * @param {Function} func The callback to be called after the login has failed.
   */ onLoginFailure(func) {
        return this._onLoginFailureHook.register(func);
    }
    /**
   * @summary Register a callback to be called after a logout attempt succeeds.
   * @locus Anywhere
   * @param {Function} func The callback to be called when logout is successful.
   */ onLogout(func) {
        return this._onLogoutHook.register(func);
    }
    _initConnection(options) {
        if (!Meteor.isClient) {
            return;
        }
        // The connection used by the Accounts system. This is the connection
        // that will get logged in by Meteor.login(), and this is the
        // connection whose login state will be reflected by Meteor.userId().
        //
        // It would be much preferable for this to be in accounts_client.js,
        // but it has to be here because it's needed to create the
        // Meteor.users collection.
        if (options.connection) {
            this.connection = options.connection;
        } else if (options.ddpUrl) {
            this.connection = DDP.connect(options.ddpUrl);
        } else if (typeof __meteor_runtime_config__ !== 'undefined' && __meteor_runtime_config__.ACCOUNTS_CONNECTION_URL) {
            // Temporary, internal hook to allow the server to point the client
            // to a different authentication server. This is for a very
            // particular use case that comes up when implementing a oauth
            // server. Unsupported and may go away at any point in time.
            //
            // We will eventually provide a general way to use account-base
            // against any DDP connection, not just one special one.
            this.connection = DDP.connect(__meteor_runtime_config__.ACCOUNTS_CONNECTION_URL);
        } else {
            this.connection = Meteor.connection;
        }
    }
    _getTokenLifetimeMs() {
        // When loginExpirationInDays is set to null, we'll use a really high
        // number of days (LOGIN_UNEXPIRABLE_TOKEN_DAYS) to simulate an
        // unexpiring token.
        const loginExpirationInDays = this._options.loginExpirationInDays === null ? LOGIN_UNEXPIRING_TOKEN_DAYS : this._options.loginExpirationInDays;
        return this._options.loginExpiration || (loginExpirationInDays || DEFAULT_LOGIN_EXPIRATION_DAYS) * 86400000;
    }
    _getPasswordResetTokenLifetimeMs() {
        return this._options.passwordResetTokenExpiration || (this._options.passwordResetTokenExpirationInDays || DEFAULT_PASSWORD_RESET_TOKEN_EXPIRATION_DAYS) * 86400000;
    }
    _getPasswordEnrollTokenLifetimeMs() {
        return this._options.passwordEnrollTokenExpiration || (this._options.passwordEnrollTokenExpirationInDays || DEFAULT_PASSWORD_ENROLL_TOKEN_EXPIRATION_DAYS) * 86400000;
    }
    _tokenExpiration(when) {
        // We pass when through the Date constructor for backwards compatibility;
        // `when` used to be a number.
        return new Date(new Date(when).getTime() + this._getTokenLifetimeMs());
    }
    _tokenExpiresSoon(when) {
        let minLifetimeMs = 0.1 * this._getTokenLifetimeMs();
        const minLifetimeCapMs = MIN_TOKEN_LIFETIME_CAP_SECS * 1000;
        if (minLifetimeMs > minLifetimeCapMs) {
            minLifetimeMs = minLifetimeCapMs;
        }
        return new Date() > new Date(when) - minLifetimeMs;
    }
    // No-op on the server, overridden on the client.
    _startupCallback(callback) {}
    constructor(options){
        // Validate config options keys
        for (const key of Object.keys(options)){
            if (!VALID_CONFIG_KEYS.includes(key)) {
                console.error(`Accounts.config: Invalid key: ${key}`);
            }
        }
        // Currently this is read directly by packages like accounts-password
        // and accounts-ui-unstyled.
        this._options = options || {};
        // Note that setting this.connection = null causes this.users to be a
        // LocalCollection, which is not what we want.
        this.connection = undefined;
        this._initConnection(options || {});
        // There is an allow call in accounts_server.js that restricts writes to
        // this collection.
        this.users = this._initializeCollection(options || {});
        // Callback exceptions are printed with Meteor._debug and ignored.
        this._onLoginHook = new Hook({
            bindEnvironment: false,
            debugPrintExceptions: 'onLogin callback'
        });
        this._onLoginFailureHook = new Hook({
            bindEnvironment: false,
            debugPrintExceptions: 'onLoginFailure callback'
        });
        this._onLogoutHook = new Hook({
            bindEnvironment: false,
            debugPrintExceptions: 'onLogout callback'
        });
        // Expose for testing.
        this.DEFAULT_LOGIN_EXPIRATION_DAYS = DEFAULT_LOGIN_EXPIRATION_DAYS;
        this.LOGIN_UNEXPIRING_TOKEN_DAYS = LOGIN_UNEXPIRING_TOKEN_DAYS;
        // Thrown when the user cancels the login process (eg, closes an oauth
        // popup, declines retina scan, etc)
        const lceName = 'Accounts.LoginCancelledError';
        this.LoginCancelledError = Meteor.makeErrorType(lceName, function(description) {
            this.message = description;
        });
        this.LoginCancelledError.prototype.name = lceName;
        // This is used to transmit specific subclass errors over the wire. We
        // should come up with a more generic way to do this (eg, with some sort of
        // symbolic error code rather than a number).
        this.LoginCancelledError.numericError = 0x8acdc2f;
    }
}
// Note that Accounts is defined separately in accounts_client.js and
// accounts_server.js.
/**
 * @summary Get the current user id, or `null` if no user is logged in. A reactive data source.
 * @locus Anywhere
 * @importFromPackage meteor
 */ Meteor.userId = ()=>Accounts.userId();
/**
 * @summary Get the current user record, or `null` if no user is logged in. A reactive data source.
 * @locus Anywhere
 * @importFromPackage meteor
 * @param {Object} [options]
 * @param {MongoFieldSpecifier} options.fields Dictionary of fields to return or exclude.
 */ Meteor.user = (options)=>Accounts.user(options);
/**
 * @summary Get the current user record, or `null` if no user is logged in. A reactive data source.
 * @locus Anywhere
 * @importFromPackage meteor
 * @param {Object} [options]
 * @param {MongoFieldSpecifier} options.fields Dictionary of fields to return or exclude.
 */ Meteor.userAsync = (options)=>Accounts.userAsync(options);
// how long (in days) until a login token expires
const DEFAULT_LOGIN_EXPIRATION_DAYS = 90;
// how long (in days) until reset password token expires
const DEFAULT_PASSWORD_RESET_TOKEN_EXPIRATION_DAYS = 3;
// how long (in days) until enrol password token expires
const DEFAULT_PASSWORD_ENROLL_TOKEN_EXPIRATION_DAYS = 30;
// Clients don't try to auto-login with a token that is going to expire within
// .1 * DEFAULT_LOGIN_EXPIRATION_DAYS, capped at MIN_TOKEN_LIFETIME_CAP_SECS.
// Tries to avoid abrupt disconnects from expiring tokens.
const MIN_TOKEN_LIFETIME_CAP_SECS = 3600; // one hour
// how often (in milliseconds) we check for expired tokens
const EXPIRE_TOKENS_INTERVAL_MS = 600 * 1000; // 10 minutes
// A large number of expiration days (approximately 100 years worth) that is
// used when creating unexpiring tokens.
const LOGIN_UNEXPIRING_TOKEN_DAYS = 365 * 100;

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"accounts_server.js":function module(require,exports,module){

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                     //
// packages/accounts-base/accounts_server.js                                                                           //
//                                                                                                                     //
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                       //
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {"use strict"; try {module.export({AccountsServer:()=>AccountsServer});let crypto;module.link('crypto',{default(v){crypto=v}},0);let Meteor;module.link('meteor/meteor',{Meteor(v){Meteor=v}},1);let check,Match;module.link('meteor/check',{check(v){check=v},Match(v){Match=v}},2);let AccountsCommon,EXPIRE_TOKENS_INTERVAL_MS;module.link('./accounts_common.js',{AccountsCommon(v){AccountsCommon=v},EXPIRE_TOKENS_INTERVAL_MS(v){EXPIRE_TOKENS_INTERVAL_MS=v}},3);let URL;module.link('meteor/url',{URL(v){URL=v}},4);if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();function _async_iterator(iterable) {
    var method, async, sync, retry = 2;
    for("undefined" != typeof Symbol && (async = Symbol.asyncIterator, sync = Symbol.iterator); retry--;){
        if (async && null != (method = iterable[async])) return method.call(iterable);
        if (sync && null != (method = iterable[sync])) return new AsyncFromSyncIterator(method.call(iterable));
        async = "@@asyncIterator", sync = "@@iterator";
    }
    throw new TypeError("Object is not async iterable");
}
function AsyncFromSyncIterator(s) {
    function AsyncFromSyncIteratorContinuation(r) {
        if (Object(r) !== r) return Promise.reject(new TypeError(r + " is not an object."));
        var done = r.done;
        return Promise.resolve(r.value).then(function(value) {
            return {
                value: value,
                done: done
            };
        });
    }
    return AsyncFromSyncIterator = function(s) {
        this.s = s, this.n = s.next;
    }, AsyncFromSyncIterator.prototype = {
        s: null,
        n: null,
        next: function() {
            return AsyncFromSyncIteratorContinuation(this.n.apply(this.s, arguments));
        },
        return: function(value) {
            var ret = this.s.return;
            return void 0 === ret ? Promise.resolve({
                value: value,
                done: !0
            }) : AsyncFromSyncIteratorContinuation(ret.apply(this.s, arguments));
        },
        throw: function(value) {
            var thr = this.s.return;
            return void 0 === thr ? Promise.reject(value) : AsyncFromSyncIteratorContinuation(thr.apply(this.s, arguments));
        }
    }, new AsyncFromSyncIterator(s);
}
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
var _Package_oauthencryption;





const hasOwn = Object.prototype.hasOwnProperty;
/**
 * @summary Constructor for the `Accounts` namespace on the server.
 * @locus Server
 * @class AccountsServer
 * @extends AccountsCommon
 * @instancename accountsServer
 * @param {Object} server A server object such as `Meteor.server`.
 */ class AccountsServer extends AccountsCommon {
    ///
    /// CURRENT USER
    ///
    // @override of "abstract" non-implementation in accounts_common.js
    userId() {
        // This function only works if called inside a method or a pubication.
        // Using any of the information from Meteor.user() in a method or
        // publish function will always use the value from when the function first
        // runs. This is likely not what the user expects. The way to make this work
        // in a method or publish function is to do Meteor.find(this.userId).observe
        // and recompute when the user record changes.
        const currentInvocation = DDP._CurrentMethodInvocation.get() || DDP._CurrentPublicationInvocation.get();
        if (!currentInvocation) throw new Error("Meteor.userId can only be invoked in method calls or publications.");
        return currentInvocation.userId;
    }
    init() {
        return _async_to_generator(function*() {
            yield setupUsersCollection(this.users);
        }).call(this);
    }
    ///
    /// LOGIN HOOKS
    ///
    /**
   * @summary Validate login attempts.
   * @locus Server
   * @param {Function} func Called whenever a login is attempted (either successful or unsuccessful).  A login can be aborted by returning a falsy value or throwing an exception.
   */ validateLoginAttempt(func) {
        // Exceptions inside the hook callback are passed up to us.
        return this._validateLoginHook.register(func);
    }
    /**
   * @summary Set restrictions on new user creation.
   * @locus Server
   * @param {Function} func Called whenever a new user is created. Takes the new user object, and returns true to allow the creation or false to abort.
   */ validateNewUser(func) {
        this._validateNewUserHooks.push(func);
    }
    /**
   * @summary Validate login from external service
   * @locus Server
   * @param {Function} func Called whenever login/user creation from external service is attempted. Login or user creation based on this login can be aborted by passing a falsy value or throwing an exception.
   */ beforeExternalLogin(func) {
        if (this._beforeExternalLoginHook) {
            throw new Error("Can only call beforeExternalLogin once");
        }
        this._beforeExternalLoginHook = func;
    }
    /**
   * @summary Customize new user creation.
   * @locus Server
   * @param {Function} func Called whenever a new user is created. Return the new user object, or throw an `Error` to abort the creation.
   */ onCreateUser(func) {
        if (this._onCreateUserHook) {
            throw new Error("Can only call onCreateUser once");
        }
        this._onCreateUserHook = Meteor.wrapFn(func);
    }
    /**
   * @summary Customize oauth user profile updates
   * @locus Server
   * @param {Function} func Called whenever a user is logged in via oauth. Return the profile object to be merged, or throw an `Error` to abort the creation.
   */ onExternalLogin(func) {
        if (this._onExternalLoginHook) {
            throw new Error("Can only call onExternalLogin once");
        }
        this._onExternalLoginHook = func;
    }
    /**
   * @summary Customize user selection on external logins
   * @locus Server
   * @param {Function} func Called whenever a user is logged in via oauth and a
   * user is not found with the service id. Return the user or undefined.
   */ setAdditionalFindUserOnExternalLogin(func) {
        if (this._additionalFindUserOnExternalLogin) {
            throw new Error("Can only call setAdditionalFindUserOnExternalLogin once");
        }
        this._additionalFindUserOnExternalLogin = func;
    }
    _validateLogin(connection, attempt) {
        return _async_to_generator(function*() {
            yield this._validateLoginHook.forEachAsync((callback)=>_async_to_generator(function*() {
                    let ret;
                    try {
                        ret = yield callback(cloneAttemptWithConnection(connection, attempt));
                    } catch (e) {
                        attempt.allowed = false;
                        // XXX this means the last thrown error overrides previous error
                        // messages. Maybe this is surprising to users and we should make
                        // overriding errors more explicit. (see
                        // https://github.com/meteor/meteor/issues/1960)
                        attempt.error = e;
                        return true;
                    }
                    if (!ret) {
                        attempt.allowed = false;
                        // don't override a specific error provided by a previous
                        // validator or the initial attempt (eg "incorrect password").
                        if (!attempt.error) attempt.error = new Meteor.Error(403, "Login forbidden");
                    }
                    return true;
                })());
        }).call(this);
    }
    _successfulLogin(connection, attempt) {
        return _async_to_generator(function*() {
            yield this._onLoginHook.forEachAsync((callback)=>_async_to_generator(function*() {
                    yield callback(cloneAttemptWithConnection(connection, attempt));
                    return true;
                })());
        }).call(this);
    }
    _failedLogin(connection, attempt) {
        return _async_to_generator(function*() {
            yield this._onLoginFailureHook.forEachAsync((callback)=>_async_to_generator(function*() {
                    yield callback(cloneAttemptWithConnection(connection, attempt));
                    return true;
                })());
        }).call(this);
    }
    _successfulLogout(connection, userId) {
        return _async_to_generator(function*() {
            // don't fetch the user object unless there are some callbacks registered
            let user;
            yield this._onLogoutHook.forEachAsync((callback)=>_async_to_generator(function*() {
                    if (!user && userId) user = yield this.users.findOneAsync(userId, {
                        fields: this._options.defaultFieldSelector
                    });
                    callback({
                        user,
                        connection
                    });
                    return true;
                }).call(this));
        }).call(this);
    }
    ///
    /// LOGIN METHODS
    ///
    // Login methods return to the client an object containing these
    // fields when the user was logged in successfully:
    //
    //   id: userId
    //   token: *
    //   tokenExpires: *
    //
    // tokenExpires is optional and intends to provide a hint to the
    // client as to when the token will expire. If not provided, the
    // client will call Accounts._tokenExpiration, passing it the date
    // that it received the token.
    //
    // The login method will throw an error back to the client if the user
    // failed to log in.
    //
    //
    // Login handlers and service specific login methods such as
    // `createUser` internally return a `result` object containing these
    // fields:
    //
    //   type:
    //     optional string; the service name, overrides the handler
    //     default if present.
    //
    //   error:
    //     exception; if the user is not allowed to login, the reason why.
    //
    //   userId:
    //     string; the user id of the user attempting to login (if
    //     known), required for an allowed login.
    //
    //   options:
    //     optional object merged into the result returned by the login
    //     method; used by HAMK from SRP.
    //
    //   stampedLoginToken:
    //     optional object with `token` and `when` indicating the login
    //     token is already present in the database, returned by the
    //     "resume" login handler.
    //
    // For convenience, login methods can also throw an exception, which
    // is converted into an {error} result.  However, if the id of the
    // user attempting the login is known, a {userId, error} result should
    // be returned instead since the user id is not captured when an
    // exception is thrown.
    //
    // This internal `result` object is automatically converted into the
    // public {id, token, tokenExpires} object returned to the client.
    // Try a login method, converting thrown exceptions into an {error}
    // result.  The `type` argument is a default, inserted into the result
    // object if not explicitly returned.
    //
    // Log in a user on a connection.
    //
    // We use the method invocation to set the user id on the connection,
    // not the connection object directly. setUserId is tied to methods to
    // enforce clear ordering of method application (using wait methods on
    // the client, and a no setUserId after unblock restriction on the
    // server)
    //
    // The `stampedLoginToken` parameter is optional.  When present, it
    // indicates that the login token has already been inserted into the
    // database and doesn't need to be inserted again.  (It's used by the
    // "resume" login handler).
    _loginUser(methodInvocation, userId, stampedLoginToken) {
        return _async_to_generator(function*() {
            if (!stampedLoginToken) {
                stampedLoginToken = this._generateStampedLoginToken();
                yield this._insertLoginToken(userId, stampedLoginToken);
            }
            // This order (and the avoidance of yields) is important to make
            // sure that when publish functions are rerun, they see a
            // consistent view of the world: the userId is set and matches
            // the login token on the connection (not that there is
            // currently a public API for reading the login token on a
            // connection).
            Meteor._noYieldsAllowed(()=>this._setLoginToken(userId, methodInvocation.connection, this._hashLoginToken(stampedLoginToken.token)));
            yield methodInvocation.setUserId(userId);
            return {
                id: userId,
                token: stampedLoginToken.token,
                tokenExpires: this._tokenExpiration(stampedLoginToken.when)
            };
        }).call(this);
    }
    // After a login method has completed, call the login hooks.  Note
    // that `attemptLogin` is called for *all* login attempts, even ones
    // which aren't successful (such as an invalid password, etc).
    //
    // If the login is allowed and isn't aborted by a validate login hook
    // callback, log in the user.
    //
    _attemptLogin(methodInvocation, methodName, methodArgs, result) {
        return _async_to_generator(function*() {
            if (!result) throw new Error("result is required");
            // XXX A programming error in a login handler can lead to this occurring, and
            // then we don't call onLogin or onLoginFailure callbacks. Should
            // tryLoginMethod catch this case and turn it into an error?
            if (!result.userId && !result.error) throw new Error("A login method must specify a userId or an error");
            let user;
            if (result.userId) user = yield this.users.findOneAsync(result.userId, {
                fields: this._options.defaultFieldSelector
            });
            const attempt = {
                type: result.type || "unknown",
                allowed: !!(result.userId && !result.error),
                methodName: methodName,
                methodArguments: Array.from(methodArgs)
            };
            if (result.error) {
                attempt.error = result.error;
            }
            if (user) {
                attempt.user = user;
            }
            // _validateLogin may mutate `attempt` by adding an error and changing allowed
            // to false, but that's the only change it can make (and the user's callbacks
            // only get a clone of `attempt`).
            yield this._validateLogin(methodInvocation.connection, attempt);
            if (attempt.allowed) {
                const o = yield this._loginUser(methodInvocation, result.userId, result.stampedLoginToken);
                const ret = _object_spread({}, o, result.options);
                ret.type = attempt.type;
                yield this._successfulLogin(methodInvocation.connection, attempt);
                return ret;
            } else {
                yield this._failedLogin(methodInvocation.connection, attempt);
                throw attempt.error;
            }
        }).call(this);
    }
    // All service specific login methods should go through this function.
    // Ensure that thrown exceptions are caught and that login hook
    // callbacks are still called.
    //
    _loginMethod(methodInvocation, methodName, methodArgs, type, fn) {
        return _async_to_generator(function*() {
            return this._attemptLogin(methodInvocation, methodName, methodArgs, (yield tryLoginMethod(type, fn)));
        }).call(this);
    }
    // Report a login attempt failed outside the context of a normal login
    // method. This is for use in the case where there is a multi-step login
    // procedure (eg SRP based password login). If a method early in the
    // chain fails, it should call this function to report a failure. There
    // is no corresponding method for a successful login; methods that can
    // succeed at logging a user in should always be actual login methods
    // (using either Accounts._loginMethod or Accounts.registerLoginHandler).
    _reportLoginFailure(methodInvocation, methodName, methodArgs, result) {
        return _async_to_generator(function*() {
            const attempt = {
                type: result.type || "unknown",
                allowed: false,
                error: result.error,
                methodName: methodName,
                methodArguments: Array.from(methodArgs)
            };
            if (result.userId) {
                attempt.user = this.users.findOneAsync(result.userId, {
                    fields: this._options.defaultFieldSelector
                });
            }
            yield this._validateLogin(methodInvocation.connection, attempt);
            yield this._failedLogin(methodInvocation.connection, attempt);
            // _validateLogin may mutate attempt to set a new error message. Return
            // the modified version.
            return attempt;
        }).call(this);
    }
    ///
    /// LOGIN HANDLERS
    ///
    /**
   * @summary Registers a new login handler.
   * @locus Server
   * @param {String} [name] The type of login method like oauth, password, etc.
   * @param {Function} handler A function that receives an options object
   * (as passed as an argument to the `login` method) and returns one of
   * `undefined`, meaning don't handle or a login method result object.
   */ registerLoginHandler(name, handler) {
        if (!handler) {
            handler = name;
            name = null;
        }
        this._loginHandlers.push({
            name: name,
            handler: Meteor.wrapFn(handler)
        });
    }
    // Checks a user's credentials against all the registered login
    // handlers, and returns a login token if the credentials are valid. It
    // is like the login method, except that it doesn't set the logged-in
    // user on the connection. Throws a Meteor.Error if logging in fails,
    // including the case where none of the login handlers handled the login
    // request. Otherwise, returns {id: userId, token: *, tokenExpires: *}.
    //
    // For example, if you want to login with a plaintext password, `options` could be
    //   { user: { username: <username> }, password: <password> }, or
    //   { user: { email: <email> }, password: <password> }.
    // Try all of the registered login handlers until one of them doesn't
    // return `undefined`, meaning it handled this call to `login`. Return
    // that return value.
    _runLoginHandlers(methodInvocation, options) {
        return _async_to_generator(function*() {
            for (let handler of this._loginHandlers){
                const result = yield tryLoginMethod(handler.name, ()=>_async_to_generator(function*() {
                        return yield handler.handler.call(methodInvocation, options);
                    })());
                if (result) {
                    return result;
                }
                if (result !== undefined) {
                    throw new Meteor.Error(400, 'A login handler should return a result or undefined');
                }
            }
            return {
                type: null,
                error: new Meteor.Error(400, "Unrecognized options for login request")
            };
        }).call(this);
    }
    // Deletes the given loginToken from the database.
    //
    // For new-style hashed token, this will cause all connections
    // associated with the token to be closed.
    //
    // Any connections associated with old-style unhashed tokens will be
    // in the process of becoming associated with hashed tokens and then
    // they'll get closed.
    destroyToken(userId, loginToken) {
        return _async_to_generator(function*() {
            yield this.users.updateAsync(userId, {
                $pull: {
                    "services.resume.loginTokens": {
                        $or: [
                            {
                                hashedToken: loginToken
                            },
                            {
                                token: loginToken
                            }
                        ]
                    }
                }
            });
        }).call(this);
    }
    _initServerMethods() {
        // The methods created in this function need to be created here so that
        // this variable is available in their scope.
        const accounts = this;
        // This object will be populated with methods and then passed to
        // accounts._server.methods further below.
        const methods = {};
        // @returns {Object|null}
        //   If successful, returns {token: reconnectToken, id: userId}
        //   If unsuccessful (for example, if the user closed the oauth login popup),
        //     throws an error describing the reason
        methods.login = function(_0) {
            return _async_to_generator(function*(options) {
                // Login handlers should really also check whatever field they look at in
                // options, but we don't enforce it.
                check(options, Object);
                const result = yield accounts._runLoginHandlers(this, options);
                //console.log({result});
                return accounts._attemptLogin(this, "login", arguments, result);
            }).apply(this, arguments);
        };
        methods.logout = function() {
            return _async_to_generator(function*() {
                const token = accounts._getLoginToken(this.connection.id);
                accounts._setLoginToken(this.userId, this.connection, null);
                if (token && this.userId) {
                    yield accounts.destroyToken(this.userId, token);
                }
                yield accounts._successfulLogout(this.connection, this.userId);
                yield this.setUserId(null);
            }).call(this);
        };
        // Logs out the current user and closes all the connections
        // associated with the user.
        //
        methods.logoutAllClients = function() {
            return _async_to_generator(function*() {
                const logoutUserId = this.userId;
                accounts._setLoginToken(logoutUserId, this.connection, null);
                accounts._clearAllLoginTokens(logoutUserId);
                yield accounts._successfulLogout(this.connection, logoutUserId);
                yield this.setUserId(null);
            }).call(this);
        };
        // Generates a new login token with the same expiration as the
        // connection's current token and saves it to the database. Associates
        // the connection with this new token and returns it. Throws an error
        // if called on a connection that isn't logged in.
        //
        // @returns Object
        //   If successful, returns { token: <new token>, id: <user id>,
        //   tokenExpires: <expiration date> }.
        methods.getNewToken = function() {
            return _async_to_generator(function*() {
                const user = yield accounts.users.findOneAsync(this.userId, {
                    fields: {
                        "services.resume.loginTokens": 1
                    }
                });
                if (!this.userId || !user) {
                    throw new Meteor.Error("You are not logged in.");
                }
                // Be careful not to generate a new token that has a later
                // expiration than the curren token. Otherwise, a bad guy with a
                // stolen token could use this method to stop his stolen token from
                // ever expiring.
                const currentHashedToken = accounts._getLoginToken(this.connection.id);
                const currentStampedToken = user.services.resume.loginTokens.find((stampedToken)=>stampedToken.hashedToken === currentHashedToken);
                if (!currentStampedToken) {
                    throw new Meteor.Error("Invalid login token");
                }
                const newStampedToken = accounts._generateStampedLoginToken();
                newStampedToken.when = currentStampedToken.when;
                yield accounts._insertLoginToken(this.userId, newStampedToken);
                return accounts._loginUser(this, this.userId, newStampedToken);
            }).call(this);
        };
        // Removes all tokens except the token associated with the current
        // connection. Throws an error if the connection is not logged
        // in. Returns nothing on success.
        methods.removeOtherTokens = function() {
            return _async_to_generator(function*() {
                if (!this.userId) {
                    throw new Meteor.Error("You are not logged in.");
                }
                const currentToken = accounts._getLoginToken(this.connection.id);
                yield accounts.users.updateAsync(this.userId, {
                    $pull: {
                        "services.resume.loginTokens": {
                            hashedToken: {
                                $ne: currentToken
                            }
                        }
                    }
                });
            }).call(this);
        };
        // Allow a one-time configuration for a login service. Modifications
        // to this collection are also allowed in insecure mode.
        methods.configureLoginService = (options)=>_async_to_generator(function*() {
                check(options, Match.ObjectIncluding({
                    service: String
                }));
                // Don't let random users configure a service we haven't added yet (so
                // that when we do later add it, it's set up with their configuration
                // instead of ours).
                // XXX if service configuration is oauth-specific then this code should
                //     be in accounts-oauth; if it's not then the registry should be
                //     in this package
                if (!(accounts.oauth && accounts.oauth.serviceNames().includes(options.service))) {
                    throw new Meteor.Error(403, "Service unknown");
                }
                if (Package['service-configuration']) {
                    const { ServiceConfiguration } = Package['service-configuration'];
                    const service = yield ServiceConfiguration.configurations.findOneAsync({
                        service: options.service
                    });
                    if (service) throw new Meteor.Error(403, `Service ${options.service} already configured`);
                    if (Package["oauth-encryption"]) {
                        const { OAuthEncryption } = Package["oauth-encryption"];
                        if (hasOwn.call(options, 'secret') && OAuthEncryption.keyIsLoaded()) options.secret = OAuthEncryption.seal(options.secret);
                    }
                    yield ServiceConfiguration.configurations.insertAsync(options);
                }
            })();
        accounts._server.methods(methods);
    }
    _initAccountDataHooks() {
        this._server.onConnection((connection)=>{
            this._accountData[connection.id] = {
                connection: connection
            };
            connection.onClose(()=>{
                this._removeTokenFromConnection(connection.id);
                delete this._accountData[connection.id];
            });
        });
    }
    _initServerPublications() {
        // Bring into lexical scope for publish callbacks that need `this`
        const { users, _autopublishFields, _defaultPublishFields } = this;
        // Publish all login service configuration fields other than secret.
        this._server.publish("meteor.loginServiceConfiguration", function() {
            if (Package['service-configuration']) {
                const { ServiceConfiguration } = Package['service-configuration'];
                return ServiceConfiguration.configurations.find({}, {
                    fields: {
                        secret: 0
                    }
                });
            }
            this.ready();
        }, {
            is_auto: true
        }); // not technically autopublish, but stops the warning.
        // Use Meteor.startup to give other packages a chance to call
        // setDefaultPublishFields.
        Meteor.startup(()=>{
            // Merge custom fields selector and default publish fields so that the client
            // gets all the necessary fields to run properly
            const customFields = this._addDefaultFieldSelector().fields || {};
            const keys = Object.keys(customFields);
            // If the custom fields are negative, then ignore them and only send the necessary fields
            const fields = keys.length > 0 && customFields[keys[0]] ? _object_spread({}, this._addDefaultFieldSelector().fields, _defaultPublishFields.projection) : _defaultPublishFields.projection;
            // Publish the current user's record to the client.
            this._server.publish(null, function() {
                if (this.userId) {
                    return users.find({
                        _id: this.userId
                    }, {
                        fields
                    });
                } else {
                    return null;
                }
            }, /*suppress autopublish warning*/ {
                is_auto: true
            });
        });
        // Use Meteor.startup to give other packages a chance to call
        // addAutopublishFields.
        Package.autopublish && Meteor.startup(()=>{
            // ['profile', 'username'] -> {profile: 1, username: 1}
            const toFieldSelector = (fields)=>fields.reduce((prev, field)=>_object_spread_props(_object_spread({}, prev), {
                        [field]: 1
                    }), {});
            this._server.publish(null, function() {
                if (this.userId) {
                    return users.find({
                        _id: this.userId
                    }, {
                        fields: toFieldSelector(_autopublishFields.loggedInUser)
                    });
                } else {
                    return null;
                }
            }, /*suppress autopublish warning*/ {
                is_auto: true
            });
            // XXX this publish is neither dedup-able nor is it optimized by our special
            // treatment of queries on a specific _id. Therefore this will have O(n^2)
            // run-time performance every time a user document is changed (eg someone
            // logging in). If this is a problem, we can instead write a manual publish
            // function which filters out fields based on 'this.userId'.
            this._server.publish(null, function() {
                const selector = this.userId ? {
                    _id: {
                        $ne: this.userId
                    }
                } : {};
                return users.find(selector, {
                    fields: toFieldSelector(_autopublishFields.otherUsers)
                });
            }, /*suppress autopublish warning*/ {
                is_auto: true
            });
        });
    }
    // Add to the list of fields or subfields to be automatically
    // published if autopublish is on. Must be called from top-level
    // code (ie, before Meteor.startup hooks run).
    //
    // @param opts {Object} with:
    //   - forLoggedInUser {Array} Array of fields published to the logged-in user
    //   - forOtherUsers {Array} Array of fields published to users that aren't logged in
    addAutopublishFields(opts) {
        this._autopublishFields.loggedInUser.push.apply(this._autopublishFields.loggedInUser, opts.forLoggedInUser);
        this._autopublishFields.otherUsers.push.apply(this._autopublishFields.otherUsers, opts.forOtherUsers);
    }
    // Replaces the fields to be automatically
    // published when the user logs in
    //
    // @param {MongoFieldSpecifier} fields Dictionary of fields to return or exclude.
    setDefaultPublishFields(fields) {
        this._defaultPublishFields.projection = fields;
    }
    ///
    /// ACCOUNT DATA
    ///
    // HACK: This is used by 'meteor-accounts' to get the loginToken for a
    // connection. Maybe there should be a public way to do that.
    _getAccountData(connectionId, field) {
        const data = this._accountData[connectionId];
        return data && data[field];
    }
    _setAccountData(connectionId, field, value) {
        const data = this._accountData[connectionId];
        // safety belt. shouldn't happen. accountData is set in onConnection,
        // we don't have a connectionId until it is set.
        if (!data) return;
        if (value === undefined) delete data[field];
        else data[field] = value;
    }
    ///
    /// RECONNECT TOKENS
    ///
    /// support reconnecting using a meteor login token
    _hashLoginToken(loginToken) {
        const hash = crypto.createHash('sha256');
        hash.update(loginToken);
        return hash.digest('base64');
    }
    // {token, when} => {hashedToken, when}
    _hashStampedToken(stampedToken) {
        const { token } = stampedToken, hashedStampedToken = _object_without_properties(stampedToken, [
            "token"
        ]);
        return _object_spread_props(_object_spread({}, hashedStampedToken), {
            hashedToken: this._hashLoginToken(token)
        });
    }
    // Using $addToSet avoids getting an index error if another client
    // logging in simultaneously has already inserted the new hashed
    // token.
    _insertHashedLoginToken(userId, hashedToken, query) {
        return _async_to_generator(function*() {
            query = query ? _object_spread({}, query) : {};
            query._id = userId;
            yield this.users.updateAsync(query, {
                $addToSet: {
                    "services.resume.loginTokens": hashedToken
                }
            });
        }).call(this);
    }
    // Exported for tests.
    _insertLoginToken(userId, stampedToken, query) {
        return _async_to_generator(function*() {
            yield this._insertHashedLoginToken(userId, this._hashStampedToken(stampedToken), query);
        }).call(this);
    }
    /**
   *
   * @param userId
   * @private
   * @returns {Promise<void>}
   */ _clearAllLoginTokens(userId) {
        this.users.updateAsync(userId, {
            $set: {
                'services.resume.loginTokens': []
            }
        });
    }
    // test hook
    _getUserObserve(connectionId) {
        return this._userObservesForConnections[connectionId];
    }
    // Clean up this connection's association with the token: that is, stop
    // the observe that we started when we associated the connection with
    // this token.
    _removeTokenFromConnection(connectionId) {
        if (hasOwn.call(this._userObservesForConnections, connectionId)) {
            const observe = this._userObservesForConnections[connectionId];
            if (typeof observe === 'number') {
                // We're in the process of setting up an observe for this connection. We
                // can't clean up that observe yet, but if we delete the placeholder for
                // this connection, then the observe will get cleaned up as soon as it has
                // been set up.
                delete this._userObservesForConnections[connectionId];
            } else {
                delete this._userObservesForConnections[connectionId];
                observe.stop();
            }
        }
    }
    _getLoginToken(connectionId) {
        return this._getAccountData(connectionId, 'loginToken');
    }
    // newToken is a hashed token.
    _setLoginToken(userId, connection, newToken) {
        this._removeTokenFromConnection(connection.id);
        this._setAccountData(connection.id, 'loginToken', newToken);
        if (newToken) {
            // Set up an observe for this token. If the token goes away, we need
            // to close the connection.  We defer the observe because there's
            // no need for it to be on the critical path for login; we just need
            // to ensure that the connection will get closed at some point if
            // the token gets deleted.
            //
            // Initially, we set the observe for this connection to a number; this
            // signifies to other code (which might run while we yield) that we are in
            // the process of setting up an observe for this connection. Once the
            // observe is ready to go, we replace the number with the real observe
            // handle (unless the placeholder has been deleted or replaced by a
            // different placehold number, signifying that the connection was closed
            // already -- in this case we just clean up the observe that we started).
            const myObserveNumber = ++this._nextUserObserveNumber;
            this._userObservesForConnections[connection.id] = myObserveNumber;
            Meteor.defer(()=>_async_to_generator(function*() {
                    // If something else happened on this connection in the meantime (it got
                    // closed, or another call to _setLoginToken happened), just do
                    // nothing. We don't need to start an observe for an old connection or old
                    // token.
                    if (this._userObservesForConnections[connection.id] !== myObserveNumber) {
                        return;
                    }
                    let foundMatchingUser;
                    // Because we upgrade unhashed login tokens to hashed tokens at
                    // login time, sessions will only be logged in with a hashed
                    // token. Thus we only need to observe hashed tokens here.
                    const observe = yield this.users.find({
                        _id: userId,
                        'services.resume.loginTokens.hashedToken': newToken
                    }, {
                        fields: {
                            _id: 1
                        }
                    }).observeChanges({
                        added: ()=>{
                            foundMatchingUser = true;
                        },
                        removed: connection.close
                    }, {
                        nonMutatingCallbacks: true
                    });
                    // If the user ran another login or logout command we were waiting for the
                    // defer or added to fire (ie, another call to _setLoginToken occurred),
                    // then we let the later one win (start an observe, etc) and just stop our
                    // observe now.
                    //
                    // Similarly, if the connection was already closed, then the onClose
                    // callback would have called _removeTokenFromConnection and there won't
                    // be an entry in _userObservesForConnections. We can stop the observe.
                    if (this._userObservesForConnections[connection.id] !== myObserveNumber) {
                        observe.stop();
                        return;
                    }
                    this._userObservesForConnections[connection.id] = observe;
                    if (!foundMatchingUser) {
                        // We've set up an observe on the user associated with `newToken`,
                        // so if the new token is removed from the database, we'll close
                        // the connection. But the token might have already been deleted
                        // before we set up the observe, which wouldn't have closed the
                        // connection because the observe wasn't running yet.
                        connection.close();
                    }
                }).call(this));
        }
    }
    // (Also used by Meteor Accounts server and tests).
    //
    _generateStampedLoginToken() {
        return {
            token: Random.secret(),
            when: new Date
        };
    }
    ///
    /// TOKEN EXPIRATION
    ///
    // Deletes expired password reset tokens from the database.
    //
    // Exported for tests. Also, the arguments are only used by
    // tests. oldestValidDate is simulate expiring tokens without waiting
    // for them to actually expire. userId is used by tests to only expire
    // tokens for the test user.
    _expirePasswordResetTokens(oldestValidDate, userId) {
        return _async_to_generator(function*() {
            const tokenLifetimeMs = this._getPasswordResetTokenLifetimeMs();
            // when calling from a test with extra arguments, you must specify both!
            if (oldestValidDate && !userId || !oldestValidDate && userId) {
                throw new Error("Bad test. Must specify both oldestValidDate and userId.");
            }
            oldestValidDate = oldestValidDate || new Date(new Date() - tokenLifetimeMs);
            const tokenFilter = {
                $or: [
                    {
                        "services.password.reset.reason": "reset"
                    },
                    {
                        "services.password.reset.reason": {
                            $exists: false
                        }
                    }
                ]
            };
            yield expirePasswordToken(this, oldestValidDate, tokenFilter, userId);
        }).call(this);
    }
    // Deletes expired password enroll tokens from the database.
    //
    // Exported for tests. Also, the arguments are only used by
    // tests. oldestValidDate is simulate expiring tokens without waiting
    // for them to actually expire. userId is used by tests to only expire
    // tokens for the test user.
    _expirePasswordEnrollTokens(oldestValidDate, userId) {
        return _async_to_generator(function*() {
            const tokenLifetimeMs = this._getPasswordEnrollTokenLifetimeMs();
            // when calling from a test with extra arguments, you must specify both!
            if (oldestValidDate && !userId || !oldestValidDate && userId) {
                throw new Error("Bad test. Must specify both oldestValidDate and userId.");
            }
            oldestValidDate = oldestValidDate || new Date(new Date() - tokenLifetimeMs);
            const tokenFilter = {
                "services.password.enroll.reason": "enroll"
            };
            yield expirePasswordToken(this, oldestValidDate, tokenFilter, userId);
        }).call(this);
    }
    // Deletes expired tokens from the database and closes all open connections
    // associated with these tokens.
    //
    // Exported for tests. Also, the arguments are only used by
    // tests. oldestValidDate is simulate expiring tokens without waiting
    // for them to actually expire. userId is used by tests to only expire
    // tokens for the test user.
    /**
   *
   * @param oldestValidDate
   * @param userId
   * @private
   * @return {Promise<void>}
   */ _expireTokens(oldestValidDate, userId) {
        return _async_to_generator(function*() {
            const tokenLifetimeMs = this._getTokenLifetimeMs();
            // when calling from a test with extra arguments, you must specify both!
            if (oldestValidDate && !userId || !oldestValidDate && userId) {
                throw new Error("Bad test. Must specify both oldestValidDate and userId.");
            }
            oldestValidDate = oldestValidDate || new Date(new Date() - tokenLifetimeMs);
            const userFilter = userId ? {
                _id: userId
            } : {};
            // Backwards compatible with older versions of meteor that stored login token
            // timestamps as numbers.
            yield this.users.updateAsync(_object_spread_props(_object_spread({}, userFilter), {
                $or: [
                    {
                        "services.resume.loginTokens.when": {
                            $lt: oldestValidDate
                        }
                    },
                    {
                        "services.resume.loginTokens.when": {
                            $lt: +oldestValidDate
                        }
                    }
                ]
            }), {
                $pull: {
                    "services.resume.loginTokens": {
                        $or: [
                            {
                                when: {
                                    $lt: oldestValidDate
                                }
                            },
                            {
                                when: {
                                    $lt: +oldestValidDate
                                }
                            }
                        ]
                    }
                }
            }, {
                multi: true
            });
        // The observe on Meteor.users will take care of closing connections for
        // expired tokens.
        }).call(this);
    }
    // @override from accounts_common.js
    config(options) {
        // Call the overridden implementation of the method.
        const superResult = AccountsCommon.prototype.config.apply(this, arguments);
        // If the user set loginExpirationInDays to null, then we need to clear the
        // timer that periodically expires tokens.
        if (hasOwn.call(this._options, 'loginExpirationInDays') && this._options.loginExpirationInDays === null && this.expireTokenInterval) {
            Meteor.clearInterval(this.expireTokenInterval);
            this.expireTokenInterval = null;
        }
        return superResult;
    }
    // Called by accounts-password
    insertUserDoc(options, user) {
        return _async_to_generator(function*() {
            // - clone user document, to protect from modification
            // - add createdAt timestamp
            // - prepare an _id, so that you can modify other collections (eg
            // create a first task for every new user)
            //
            // XXX If the onCreateUser or validateNewUser hooks fail, we might
            // end up having modified some other collection
            // inappropriately. The solution is probably to have onCreateUser
            // accept two callbacks - one that gets called before inserting
            // the user document (in which you can modify its contents), and
            // one that gets called after (in which you should change other
            // collections)
            user = _object_spread({
                createdAt: new Date(),
                _id: Random.id()
            }, user);
            if (user.services) {
                Object.keys(user.services).forEach((service)=>pinEncryptedFieldsToUser(user.services[service], user._id));
            }
            let fullUser;
            if (this._onCreateUserHook) {
                // Allows _onCreateUserHook to be a promise returning func
                fullUser = yield this._onCreateUserHook(options, user);
                // This is *not* part of the API. We need this because we can't isolate
                // the global server environment between tests, meaning we can't test
                // both having a create user hook set and not having one set.
                if (fullUser === 'TEST DEFAULT HOOK') fullUser = defaultCreateUserHook(options, user);
            } else {
                fullUser = defaultCreateUserHook(options, user);
            }
            {
                var _iteratorAbruptCompletion = false, _didIteratorError = false, _iteratorError;
                try {
                    for(var _iterator = _async_iterator(this._validateNewUserHooks), _step; _iteratorAbruptCompletion = !(_step = yield _iterator.next()).done; _iteratorAbruptCompletion = false){
                        let _value = _step.value;
                        const hook = _value;
                        if (!(yield hook(fullUser))) throw new Meteor.Error(403, "User validation failed");
                    }
                } catch (err) {
                    _didIteratorError = true;
                    _iteratorError = err;
                } finally{
                    try {
                        if (_iteratorAbruptCompletion && _iterator.return != null) {
                            yield _iterator.return();
                        }
                    } finally{
                        if (_didIteratorError) {
                            throw _iteratorError;
                        }
                    }
                }
            }
            let userId;
            try {
                userId = yield this.users.insertAsync(fullUser);
            } catch (e) {
                // XXX string parsing sucks, maybe
                // https://jira.mongodb.org/browse/SERVER-3069 will get fixed one day
                // https://jira.mongodb.org/browse/SERVER-4637
                if (!e.errmsg) throw e;
                if (e.errmsg.includes('emails.address')) throw new Meteor.Error(403, "Email already exists.");
                if (e.errmsg.includes('username')) throw new Meteor.Error(403, "Username already exists.");
                throw e;
            }
            return userId;
        }).call(this);
    }
    // Helper function: returns false if email does not match company domain from
    // the configuration.
    _testEmailDomain(email) {
        const domain = this._options.restrictCreationByEmailDomain;
        return !domain || typeof domain === 'function' && domain(email) || typeof domain === 'string' && new RegExp(`@${Meteor._escapeRegExp(domain)}$`, 'i').test(email);
    }
    ///
    /// CLEAN UP FOR `logoutOtherClients`
    ///
    _deleteSavedTokensForUser(userId, tokensToDelete) {
        return _async_to_generator(function*() {
            if (tokensToDelete) {
                yield this.users.updateAsync(userId, {
                    $unset: {
                        "services.resume.haveLoginTokensToDelete": 1,
                        "services.resume.loginTokensToDelete": 1
                    },
                    $pullAll: {
                        "services.resume.loginTokens": tokensToDelete
                    }
                });
            }
        }).call(this);
    }
    _deleteSavedTokensForAllUsersOnStartup() {
        // If we find users who have saved tokens to delete on startup, delete
        // them now. It's possible that the server could have crashed and come
        // back up before new tokens are found in localStorage, but this
        // shouldn't happen very often. We shouldn't put a delay here because
        // that would give a lot of power to an attacker with a stolen login
        // token and the ability to crash the server.
        Meteor.startup(()=>_async_to_generator(function*() {
                const users = yield this.users.find({
                    "services.resume.haveLoginTokensToDelete": true
                }, {
                    fields: {
                        "services.resume.loginTokensToDelete": 1
                    }
                });
                users.forEach((user)=>{
                    this._deleteSavedTokensForUser(user._id, user.services.resume.loginTokensToDelete)// We don't need to wait for this to complete.
                    .then((_)=>_).catch((err)=>{
                        console.log(err);
                    });
                });
            }).call(this));
    }
    ///
    /// MANAGING USER OBJECTS
    ///
    // Updates or creates a user after we authenticate with a 3rd party.
    //
    // @param serviceName {String} Service name (eg, twitter).
    // @param serviceData {Object} Data to store in the user's record
    //        under services[serviceName]. Must include an "id" field
    //        which is a unique identifier for the user in the service.
    // @param options {Object, optional} Other options to pass to insertUserDoc
    //        (eg, profile)
    // @returns {Object} Object with token and id keys, like the result
    //        of the "login" method.
    //
    updateOrCreateUserFromExternalService(serviceName, serviceData, options) {
        return _async_to_generator(function*() {
            options = _object_spread({}, options);
            if (serviceName === "password" || serviceName === "resume") {
                throw new Error("Can't use updateOrCreateUserFromExternalService with internal service " + serviceName);
            }
            if (!hasOwn.call(serviceData, 'id')) {
                throw new Error(`Service data for service ${serviceName} must include id`);
            }
            // Look for a user with the appropriate service user id.
            const selector = {};
            const serviceIdKey = `services.${serviceName}.id`;
            // XXX Temporary special case for Twitter. (Issue #629)
            //   The serviceData.id will be a string representation of an integer.
            //   We want it to match either a stored string or int representation.
            //   This is to cater to earlier versions of Meteor storing twitter
            //   user IDs in number form, and recent versions storing them as strings.
            //   This can be removed once migration technology is in place, and twitter
            //   users stored with integer IDs have been migrated to string IDs.
            if (serviceName === "twitter" && !isNaN(serviceData.id)) {
                selector["$or"] = [
                    {},
                    {}
                ];
                selector["$or"][0][serviceIdKey] = serviceData.id;
                selector["$or"][1][serviceIdKey] = parseInt(serviceData.id, 10);
            } else {
                selector[serviceIdKey] = serviceData.id;
            }
            let user = yield this.users.findOneAsync(selector, {
                fields: this._options.defaultFieldSelector
            });
            // Check to see if the developer has a custom way to find the user outside
            // of the general selectors above.
            if (!user && this._additionalFindUserOnExternalLogin) {
                user = yield this._additionalFindUserOnExternalLogin({
                    serviceName,
                    serviceData,
                    options
                });
            }
            // Before continuing, run user hook to see if we should continue
            if (this._beforeExternalLoginHook && !(yield this._beforeExternalLoginHook(serviceName, serviceData, user))) {
                throw new Meteor.Error(403, "Login forbidden");
            }
            // When creating a new user we pass through all options. When updating an
            // existing user, by default we only process/pass through the serviceData
            // (eg, so that we keep an unexpired access token and don't cache old email
            // addresses in serviceData.email). The onExternalLogin hook can be used when
            // creating or updating a user, to modify or pass through more options as
            // needed.
            let opts = user ? {} : options;
            if (this._onExternalLoginHook) {
                opts = yield this._onExternalLoginHook(options, user);
            }
            if (user) {
                yield pinEncryptedFieldsToUser(serviceData, user._id);
                let setAttrs = {};
                Object.keys(serviceData).forEach((key)=>setAttrs[`services.${serviceName}.${key}`] = serviceData[key]);
                // XXX Maybe we should re-use the selector above and notice if the update
                //     touches nothing?
                setAttrs = _object_spread({}, setAttrs, opts);
                yield this.users.updateAsync(user._id, {
                    $set: setAttrs
                });
                return {
                    type: serviceName,
                    userId: user._id
                };
            } else {
                // Create a new user with the service data.
                user = {
                    services: {}
                };
                user.services[serviceName] = serviceData;
                const userId = yield this.insertUserDoc(opts, user);
                return {
                    type: serviceName,
                    userId
                };
            }
        }).call(this);
    }
    /**
   * @summary Removes default rate limiting rule
   * @locus Server
   * @importFromPackage accounts-base
   */ removeDefaultRateLimit() {
        const resp = DDPRateLimiter.removeRule(this.defaultRateLimiterRuleId);
        this.defaultRateLimiterRuleId = null;
        return resp;
    }
    /**
   * @summary Add a default rule of limiting logins, creating new users and password reset
   * to 5 times every 10 seconds per connection.
   * @locus Server
   * @importFromPackage accounts-base
   */ addDefaultRateLimit() {
        if (!this.defaultRateLimiterRuleId) {
            this.defaultRateLimiterRuleId = DDPRateLimiter.addRule({
                userId: null,
                clientAddress: null,
                type: 'method',
                name: (name)=>[
                        'login',
                        'createUser',
                        'resetPassword',
                        'forgotPassword'
                    ].includes(name),
                connectionId: (connectionId)=>true
            }, 5, 10000);
        }
    }
    /**
   * @summary Creates options for email sending for reset password and enroll account emails.
   * You can use this function when customizing a reset password or enroll account email sending.
   * @locus Server
   * @param {Object} email Which address of the user's to send the email to.
   * @param {Object} user The user object to generate options for.
   * @param {String} url URL to which user is directed to confirm the email.
   * @param {String} reason `resetPassword` or `enrollAccount`.
   * @returns {Object} Options which can be passed to `Email.send`.
   * @importFromPackage accounts-base
   */ generateOptionsForEmail(_0, _1, _2, _3) {
        return _async_to_generator(function*(email, user, url, reason, extra = {}) {
            const options = {
                to: email,
                from: this.emailTemplates[reason].from ? yield this.emailTemplates[reason].from(user) : this.emailTemplates.from,
                subject: yield this.emailTemplates[reason].subject(user, url, extra)
            };
            if (typeof this.emailTemplates[reason].text === 'function') {
                options.text = yield this.emailTemplates[reason].text(user, url, extra);
            }
            if (typeof this.emailTemplates[reason].html === 'function') {
                options.html = yield this.emailTemplates[reason].html(user, url, extra);
            }
            if (typeof this.emailTemplates.headers === 'object') {
                options.headers = this.emailTemplates.headers;
            }
            return options;
        }).apply(this, arguments);
    }
    _checkForCaseInsensitiveDuplicates(fieldName, displayName, fieldValue, ownUserId) {
        return _async_to_generator(function*() {
            // Some tests need the ability to add users with the same case insensitive
            // value, hence the _skipCaseInsensitiveChecksForTest check
            const skipCheck = Object.prototype.hasOwnProperty.call(this._skipCaseInsensitiveChecksForTest, fieldValue);
            if (fieldValue && !skipCheck) {
                const matchedUsers = yield Meteor.users.find(this._selectorForFastCaseInsensitiveLookup(fieldName, fieldValue), {
                    fields: {
                        _id: 1
                    },
                    // we only need a maximum of 2 users for the logic below to work
                    limit: 2
                }).fetchAsync();
                if (matchedUsers.length > 0 && // If we don't have a userId yet, any match we find is a duplicate
                (!ownUserId || // Otherwise, check to see if there are multiple matches or a match
                // that is not us
                matchedUsers.length > 1 || matchedUsers[0]._id !== ownUserId)) {
                    this._handleError(`${displayName} already exists.`);
                }
            }
        }).call(this);
    }
    _createUserCheckingDuplicates(_0) {
        return _async_to_generator(function*({ user, email, username, options }) {
            const newUser = _object_spread({}, user, username ? {
                username
            } : {}, email ? {
                emails: [
                    {
                        address: email,
                        verified: false
                    }
                ]
            } : {});
            // Perform a case insensitive check before insert
            yield this._checkForCaseInsensitiveDuplicates('username', 'Username', username);
            yield this._checkForCaseInsensitiveDuplicates('emails.address', 'Email', email);
            const userId = yield this.insertUserDoc(options, newUser);
            // Perform another check after insert, in case a matching user has been
            // inserted in the meantime
            try {
                yield this._checkForCaseInsensitiveDuplicates('username', 'Username', username, userId);
                yield this._checkForCaseInsensitiveDuplicates('emails.address', 'Email', email, userId);
            } catch (ex) {
                // Remove inserted user if the check fails
                yield Meteor.users.removeAsync(userId);
                throw ex;
            }
            return userId;
        }).apply(this, arguments);
    }
    // Note that this constructor is less likely to be instantiated multiple
    // times than the `AccountsClient` constructor, because a single server
    // can provide only one set of methods.
    constructor(server, options){
        var _this;
        super(options || {}), _this = this, ///
        /// CREATE USER HOOKS
        ///
        /**
   * @summary Customize login token creation.
   * @locus Server
   * @param {Function} func Called whenever a new token is created.
   * Return the sequence and the user object. Return true to keep sending the default email, or false to override the behavior.
   */ _define_property(_this, "onCreateLoginToken", function(func) {
            if (this._onCreateLoginTokenHook) {
                throw new Error('Can only call onCreateLoginToken once');
            }
            this._onCreateLoginTokenHook = func;
        }), // Generates a MongoDB selector that can be used to perform a fast case
        // insensitive lookup for the given fieldName and string. Since MongoDB does
        // not support case insensitive indexes, and case insensitive regex queries
        // are slow, we construct a set of prefix selectors for all permutations of
        // the first 4 characters ourselves. We first attempt to matching against
        // these, and because 'prefix expression' regex queries do use indexes (see
        // http://docs.mongodb.org/v2.6/reference/operator/query/regex/#index-use),
        // this has been found to greatly improve performance (from 1200ms to 5ms in a
        // test with 1.000.000 users).
        _define_property(_this, "_selectorForFastCaseInsensitiveLookup", (fieldName, string)=>{
            // Performance seems to improve up to 4 prefix characters
            const prefix = string.substring(0, Math.min(string.length, 4));
            const orClause = generateCasePermutationsForString(prefix).map((prefixPermutation)=>{
                const selector = {};
                selector[fieldName] = new RegExp(`^${Meteor._escapeRegExp(prefixPermutation)}`);
                return selector;
            });
            const caseInsensitiveClause = {};
            caseInsensitiveClause[fieldName] = new RegExp(`^${Meteor._escapeRegExp(string)}$`, 'i');
            return {
                $and: [
                    {
                        $or: orClause
                    },
                    caseInsensitiveClause
                ]
            };
        }), _define_property(_this, "_findUserByQuery", (query, options)=>_async_to_generator(function*() {
                let user = null;
                if (query.id) {
                    // default field selector is added within getUserById()
                    user = yield Meteor.users.findOneAsync(query.id, _this._addDefaultFieldSelector(options));
                } else {
                    options = _this._addDefaultFieldSelector(options);
                    let fieldName;
                    let fieldValue;
                    if (query.username) {
                        fieldName = 'username';
                        fieldValue = query.username;
                    } else if (query.email) {
                        fieldName = 'emails.address';
                        fieldValue = query.email;
                    } else {
                        throw new Error("shouldn't happen (validation missed something)");
                    }
                    let selector = {};
                    selector[fieldName] = fieldValue;
                    user = yield Meteor.users.findOneAsync(selector, options);
                    // If user is not found, try a case insensitive lookup
                    if (!user) {
                        selector = _this._selectorForFastCaseInsensitiveLookup(fieldName, fieldValue);
                        const candidateUsers = yield Meteor.users.find(selector, _object_spread_props(_object_spread({}, options), {
                            limit: 2
                        })).fetchAsync();
                        // No match if multiple candidates are found
                        if (candidateUsers.length === 1) {
                            user = candidateUsers[0];
                        }
                    }
                }
                return user;
            })()), /**
   * @summary Find a user by one of their email addresses.
   * @locus Server
   * @param {String} email The email address to look for
   * @param {Object} [options]
   * @param {Object} options.fields Limit the fields to return from the user document
   * @returns {Promise<Object>} A user if found, else null
   * @memberof Accounts
   * @importFromPackage accounts-base
   */ _define_property(_this, "findUserByEmail", (email, options)=>_async_to_generator(function*() {
                return yield _this._findUserByQuery({
                    email
                }, options);
            })()), /**
   * @summary Find a user by their username.
   * @locus Server
   * @param {String} username The username to look for
   * @param {Object} [options]
   * @param {Object} options.fields Limit the fields to return from the user document
   * @returns {Promise<Object>} A user if found, else null
   * @memberof Accounts
   * @importFromPackage accounts-base
   */ _define_property(_this, "findUserByUsername", (username, options)=>_async_to_generator(function*() {
                return yield _this._findUserByQuery({
                    username
                }, options);
            })()), _define_property(_this, "_handleError", (msg, throwError = true, errorCode = 403)=>{
            var _this__options_ambiguousErrorMessages;
            const isErrorAmbiguous = (_this__options_ambiguousErrorMessages = _this._options.ambiguousErrorMessages) !== null && _this__options_ambiguousErrorMessages !== void 0 ? _this__options_ambiguousErrorMessages : true;
            const error = new Meteor.Error(errorCode, isErrorAmbiguous ? 'Something went wrong. Please check your credentials.' : msg);
            if (throwError) {
                throw error;
            }
            return error;
        }), _define_property(_this, "_userQueryValidator", Match.Where((user)=>{
            check(user, {
                id: Match.Optional(Match.NonEmptyString),
                username: Match.Optional(Match.NonEmptyString),
                email: Match.Optional(Match.NonEmptyString)
            });
            if (Object.keys(user).length !== 1) throw new Match.Error("User property must have exactly one field");
            return true;
        }));
        _this._server = server || Meteor.server;
        // Set up the server's methods, as if by calling Meteor.methods.
        _this._initServerMethods();
        _this._initAccountDataHooks();
        // If autopublish is on, publish these user fields. Login service
        // packages (eg accounts-google) add to these by calling
        // addAutopublishFields.  Notably, this isn't implemented with multiple
        // publishes since DDP only merges only across top-level fields, not
        // subfields (such as 'services.facebook.accessToken')
        _this._autopublishFields = {
            loggedInUser: [
                'profile',
                'username',
                'emails'
            ],
            otherUsers: [
                'profile',
                'username'
            ]
        };
        // use object to keep the reference when used in functions
        // where _defaultPublishFields is destructured into lexical scope
        // for publish callbacks that need `this`
        _this._defaultPublishFields = {
            projection: {
                profile: 1,
                username: 1,
                emails: 1
            }
        };
        _this._initServerPublications();
        // connectionId -> {connection, loginToken}
        _this._accountData = {};
        // connection id -> observe handle for the login token that this connection is
        // currently associated with, or a number. The number indicates that we are in
        // the process of setting up the observe (using a number instead of a single
        // sentinel allows multiple attempts to set up the observe to identify which
        // one was theirs).
        _this._userObservesForConnections = {};
        _this._nextUserObserveNumber = 1; // for the number described above.
        // list of all registered handlers.
        _this._loginHandlers = [];
        setupDefaultLoginHandlers(_this);
        setExpireTokensInterval(_this);
        _this._validateLoginHook = new Hook({
            bindEnvironment: false
        });
        _this._validateNewUserHooks = [
            defaultValidateNewUserHook.bind(_this)
        ];
        _this._deleteSavedTokensForAllUsersOnStartup();
        _this._skipCaseInsensitiveChecksForTest = {};
        // Helper function to resolve promises if needed
        _this._resolvePromise = (value)=>_async_to_generator(function*() {
                return Meteor._isPromise(value) ? yield value : value;
            })();
        /**
     * @summary Object containing functions that generate URLs for account-related emails.
     * Override these to customize URLs in emails sent by
     * [`Accounts.sendResetPasswordEmail`](#Accounts-sendResetPasswordEmail),
     * [`Accounts.sendEnrollmentEmail`](#Accounts-sendEnrollmentEmail), and
     * [`Accounts.sendVerificationEmail`](#Accounts-sendVerificationEmail).
     *
     * By default, URLs use hash fragments (e.g., `#/reset-password/:token`) for security:
     * hash fragments are not sent to the server in HTTP requests, preventing tokens from
     * appearing in server logs or referrer headers.
     * @locus Server
     * @memberof Accounts
     * @name urls
     * @type {Object}
     * @property {Function} resetPassword - `(token, extraParams) => string` - Generates password reset URL.
     * @property {Function} verifyEmail - `(token, extraParams) => string` - Generates email verification URL.
     * @property {Function} enrollAccount - `(token, extraParams) => string` - Generates account enrollment URL.
     * @property {Function} loginToken - `(selector, token, extraParams) => string` - Generates login token URL.
     */ _this.urls = {
            resetPassword: (token, extraParams)=>_this.buildEmailUrl(`#/reset-password/${token}`, extraParams),
            verifyEmail: (token, extraParams)=>_this.buildEmailUrl(`#/verify-email/${token}`, extraParams),
            loginToken: (selector, token, extraParams)=>_this.buildEmailUrl(`/?loginToken=${token}&selector=${selector}`, extraParams),
            enrollAccount: (token, extraParams)=>_this.buildEmailUrl(`#/enroll-account/${token}`, extraParams)
        };
        _this.addDefaultRateLimit();
        /**
     * @summary Builds a URL for account-related emails by combining the app's
     * root URL with a path and optional extra parameters.
     * @locus Server
     * @memberof Accounts
     * @name buildEmailUrl
     * @param {String} path - The path to append to the root URL (e.g., `#/reset-password/TOKEN`).
     * @param {Object} [extraParams={}] - Additional query parameters to include in the URL.
     * @returns {String} The complete URL.
     */ _this.buildEmailUrl = (path, extraParams = {})=>{
            const url = new URL(Meteor.absoluteUrl(path));
            const params = Object.entries(extraParams);
            if (params.length > 0) {
                // Add additional parameters to the url
                for (const [key, value] of params){
                    url.searchParams.append(key, value);
                }
            }
            return url.toString();
        };
    }
}
// Give each login hook callback a fresh cloned copy of the attempt
// object, but don't clone the connection.
//
const cloneAttemptWithConnection = (connection, attempt)=>{
    const clonedAttempt = EJSON.clone(attempt);
    clonedAttempt.connection = connection;
    return clonedAttempt;
};
const tryLoginMethod = (type, fn)=>_async_to_generator(function*() {
        let result;
        try {
            result = yield fn();
        } catch (e) {
            result = {
                error: e
            };
        }
        if (result && !result.type && type) result.type = type;
        return result;
    })();
const setupDefaultLoginHandlers = (accounts)=>{
    accounts.registerLoginHandler("resume", function(options) {
        return defaultResumeLoginHandler.call(this, accounts, options);
    });
};
// Login handler for resume tokens.
const defaultResumeLoginHandler = (accounts, options)=>_async_to_generator(function*() {
        if (!options.resume) return undefined;
        check(options.resume, String);
        const hashedToken = accounts._hashLoginToken(options.resume);
        // First look for just the new-style hashed login token, to avoid
        // sending the unhashed token to the database in a query if we don't
        // need to.
        let user = yield accounts.users.findOneAsync({
            "services.resume.loginTokens.hashedToken": hashedToken
        }, {
            fields: {
                "services.resume.loginTokens.$": 1
            }
        });
        if (!user) {
            // If we didn't find the hashed login token, try also looking for
            // the old-style unhashed token.  But we need to look for either
            // the old-style token OR the new-style token, because another
            // client connection logging in simultaneously might have already
            // converted the token.
            user = yield accounts.users.findOneAsync({
                $or: [
                    {
                        "services.resume.loginTokens.hashedToken": hashedToken
                    },
                    {
                        "services.resume.loginTokens.token": options.resume
                    }
                ]
            }, // Note: Cannot use ...loginTokens.$ positional operator with $or query.
            {
                fields: {
                    "services.resume.loginTokens": 1
                }
            });
        }
        if (!user) return {
            error: new Meteor.Error(403, "You've been logged out by the server. Please log in again.")
        };
        // Find the token, which will either be an object with fields
        // {hashedToken, when} for a hashed token or {token, when} for an
        // unhashed token.
        let oldUnhashedStyleToken;
        let token = user.services.resume.loginTokens.find((token)=>token.hashedToken === hashedToken);
        if (token) {
            oldUnhashedStyleToken = false;
        } else {
            token = user.services.resume.loginTokens.find((token)=>token.token === options.resume);
            oldUnhashedStyleToken = true;
        }
        const tokenExpires = accounts._tokenExpiration(token.when);
        if (new Date() >= tokenExpires) return {
            userId: user._id,
            error: new Meteor.Error(403, "Your session has expired. Please log in again.")
        };
        // Update to a hashed token when an unhashed token is encountered.
        if (oldUnhashedStyleToken) {
            // Only add the new hashed token if the old unhashed token still
            // exists (this avoids resurrecting the token if it was deleted
            // after we read it).  Using $addToSet avoids getting an index
            // error if another client logging in simultaneously has already
            // inserted the new hashed token.
            yield accounts.users.updateAsync({
                _id: user._id,
                "services.resume.loginTokens.token": options.resume
            }, {
                $addToSet: {
                    "services.resume.loginTokens": {
                        "hashedToken": hashedToken,
                        "when": token.when
                    }
                }
            });
            // Remove the old token *after* adding the new, since otherwise
            // another client trying to login between our removing the old and
            // adding the new wouldn't find a token to login with.
            yield accounts.users.updateAsync(user._id, {
                $pull: {
                    "services.resume.loginTokens": {
                        "token": options.resume
                    }
                }
            });
        }
        return {
            userId: user._id,
            stampedLoginToken: {
                token: options.resume,
                when: token.when
            }
        };
    })();
const expirePasswordToken = (accounts, oldestValidDate, tokenFilter, userId)=>_async_to_generator(function*() {
        // boolean value used to determine if this method was called from enroll account workflow
        let isEnroll = false;
        const userFilter = userId ? {
            _id: userId
        } : {};
        // check if this method was called from enroll account workflow
        if (tokenFilter['services.password.enroll.reason']) {
            isEnroll = true;
        }
        let resetRangeOr = {
            $or: [
                {
                    "services.password.reset.when": {
                        $lt: oldestValidDate
                    }
                },
                {
                    "services.password.reset.when": {
                        $lt: +oldestValidDate
                    }
                }
            ]
        };
        if (isEnroll) {
            resetRangeOr = {
                $or: [
                    {
                        "services.password.enroll.when": {
                            $lt: oldestValidDate
                        }
                    },
                    {
                        "services.password.enroll.when": {
                            $lt: +oldestValidDate
                        }
                    }
                ]
            };
        }
        const expireFilter = {
            $and: [
                tokenFilter,
                resetRangeOr
            ]
        };
        if (isEnroll) {
            yield accounts.users.updateAsync(_object_spread({}, userFilter, expireFilter), {
                $unset: {
                    "services.password.enroll": ""
                }
            }, {
                multi: true
            });
        } else {
            yield accounts.users.updateAsync(_object_spread({}, userFilter, expireFilter), {
                $unset: {
                    "services.password.reset": ""
                }
            }, {
                multi: true
            });
        }
    })();
const setExpireTokensInterval = (accounts)=>{
    accounts.expireTokenInterval = Meteor.setInterval(()=>_async_to_generator(function*() {
            yield accounts._expireTokens();
            yield accounts._expirePasswordResetTokens();
            yield accounts._expirePasswordEnrollTokens();
        })(), EXPIRE_TOKENS_INTERVAL_MS);
};
const OAuthEncryption = (_Package_oauthencryption = Package["oauth-encryption"]) === null || _Package_oauthencryption === void 0 ? void 0 : _Package_oauthencryption.OAuthEncryption;
// OAuth service data is temporarily stored in the pending credentials
// collection during the oauth authentication process.  Sensitive data
// such as access tokens are encrypted without the user id because
// we don't know the user id yet.  We re-encrypt these fields with the
// user id included when storing the service data permanently in
// the users collection.
//
const pinEncryptedFieldsToUser = (serviceData, userId)=>{
    Object.keys(serviceData).forEach((key)=>{
        let value = serviceData[key];
        if (OAuthEncryption === null || OAuthEncryption === void 0 ? void 0 : OAuthEncryption.isSealed(value)) value = OAuthEncryption.seal(OAuthEncryption.open(value), userId);
        serviceData[key] = value;
    });
};
// XXX see comment on Accounts.createUser in passwords_server about adding a
// second "server options" argument.
const defaultCreateUserHook = (options, user)=>{
    if (options.profile) user.profile = options.profile;
    return user;
};
// Validate new user's email or Google/Facebook/GitHub account's email
function defaultValidateNewUserHook(user) {
    const domain = this._options.restrictCreationByEmailDomain;
    if (!domain) {
        return true;
    }
    let emailIsGood = false;
    if (user.emails && user.emails.length > 0) {
        emailIsGood = user.emails.reduce((prev, email)=>prev || this._testEmailDomain(email.address), false);
    } else if (user.services && Object.values(user.services).length > 0) {
        // Find any email of any service and check it
        emailIsGood = Object.values(user.services).reduce((prev, service)=>service.email && this._testEmailDomain(service.email), false);
    }
    if (emailIsGood) {
        return true;
    }
    if (typeof domain === 'string') {
        throw new Meteor.Error(403, `@${domain} email required`);
    } else {
        throw new Meteor.Error(403, "Email doesn't match the criteria.");
    }
}
const setupUsersCollection = (users)=>_async_to_generator(function*() {
        ///
        /// RESTRICTING WRITES TO USER OBJECTS
        ///
        users.allow({
            // clients can modify the profile field of their own document, and
            // nothing else.
            update: (userId, user, fields, modifier)=>{
                // make sure it is our record
                if (user._id !== userId) {
                    return false;
                }
                // user can only modify the 'profile' field. sets to multiple
                // sub-keys (eg profile.foo and profile.bar) are merged into entry
                // in the fields list.
                if (fields.length !== 1 || fields[0] !== 'profile') {
                    return false;
                }
                return true;
            },
            fetch: [
                '_id'
            ] // we only look at _id.
        });
        /// DEFAULT INDEXES ON USERS
        yield users.createIndexAsync('username', {
            unique: true,
            sparse: true
        });
        yield users.createIndexAsync('emails.address', {
            unique: true,
            sparse: true
        });
        yield users.createIndexAsync('services.resume.loginTokens.hashedToken', {
            unique: true,
            sparse: true
        });
        yield users.createIndexAsync('services.resume.loginTokens.token', {
            unique: true,
            sparse: true
        });
        // For taking care of logoutOtherClients calls that crashed before the
        // tokens were deleted.
        yield users.createIndexAsync('services.resume.haveLoginTokensToDelete', {
            sparse: true
        });
        // For expiring login tokens
        yield users.createIndexAsync("services.resume.loginTokens.when", {
            sparse: true
        });
        // For expiring password tokens
        yield users.createIndexAsync('services.password.reset.when', {
            sparse: true
        });
        yield users.createIndexAsync('services.password.enroll.when', {
            sparse: true
        });
    })();
// Generates permutations of all case variations of a given string.
const generateCasePermutationsForString = (string)=>{
    let permutations = [
        ''
    ];
    for(let i = 0; i < string.length; i++){
        const ch = string.charAt(i);
        permutations = [].concat(...permutations.map((prefix)=>{
            const lowerCaseChar = ch.toLowerCase();
            const upperCaseChar = ch.toUpperCase();
            // Don't add unnecessary permutations when ch is not a letter
            if (lowerCaseChar === upperCaseChar) {
                return [
                    prefix + ch
                ];
            } else {
                return [
                    prefix + lowerCaseChar,
                    prefix + upperCaseChar
                ];
            }
        }));
    }
    return permutations;
};
//*/
__reifyAsyncResult__();} catch (_reifyError) { __reifyAsyncResult__(_reifyError); }}, { self: this, async: false });
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}}}}},{
  "extensions": [
    ".js",
    ".json"
  ]
});


/* Exports */
return {
  export: function () { return {
      Accounts: Accounts
    };},
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/accounts-base/server_main.js"
  ],
  mainModulePath: "/node_modules/meteor/accounts-base/server_main.js"
}});

//# sourceURL=meteor://💻app/packages/accounts-base.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvYWNjb3VudHMtYmFzZS9zZXJ2ZXJfbWFpbi5qcyIsIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvYWNjb3VudHMtYmFzZS9hY2NvdW50c19jb21tb24uanMiLCJtZXRlb3I6Ly/wn5K7YXBwL3BhY2thZ2VzL2FjY291bnRzLWJhc2UvYWNjb3VudHNfc2VydmVyLmpzIl0sIm5hbWVzIjpbIk1ldGVvciIsIkFjY291bnRzIiwiQWNjb3VudHNTZXJ2ZXIiLCJzZXJ2ZXIiLCJzZXR0aW5ncyIsInBhY2thZ2VzIiwiYWNjb3VudHMiLCJpbml0IiwidGhlbiIsInVzZXJzIiwiVkFMSURfQ09ORklHX0tFWVMiLCJBY2NvdW50c0NvbW1vbiIsIl9pbml0aWFsaXplQ29sbGVjdGlvbiIsIm9wdGlvbnMiLCJjb2xsZWN0aW9uIiwiTW9uZ28iLCJDb2xsZWN0aW9uIiwiRXJyb3IiLCJjb2xsZWN0aW9uTmFtZSIsIl9wcmV2ZW50QXV0b3B1Ymxpc2giLCJjb25uZWN0aW9uIiwidXNlcklkIiwiX2FkZERlZmF1bHRGaWVsZFNlbGVjdG9yIiwiX29wdGlvbnMiLCJkZWZhdWx0RmllbGRTZWxlY3RvciIsImZpZWxkcyIsImtleXMiLCJPYmplY3QiLCJsZW5ndGgiLCJrZXlzMiIsInVzZXIiLCJpc1NlcnZlciIsImNvbnNvbGUiLCJ3YXJuIiwiam9pbiIsInNlbGYiLCJmaW5kT25lIiwiYXJncyIsImlzQ2xpZW50IiwiZmluZE9uZUFzeW5jIiwidXNlckFzeW5jIiwiY29uZmlnIiwiX19tZXRlb3JfcnVudGltZV9jb25maWdfXyIsImFjY291bnRzQ29uZmlnQ2FsbGVkIiwiX2RlYnVnIiwicHJvdG90eXBlIiwiaGFzT3duUHJvcGVydHkiLCJjYWxsIiwiUGFja2FnZSIsIk9BdXRoRW5jcnlwdGlvbiIsImxvYWRLZXkiLCJvYXV0aFNlY3JldEtleSIsImtleSIsImluY2x1ZGVzIiwiZXJyb3IiLCJpc1Rlc3QiLCJfbmFtZSIsIm9uTG9naW4iLCJmdW5jIiwicmV0IiwiX29uTG9naW5Ib29rIiwicmVnaXN0ZXIiLCJfc3RhcnR1cENhbGxiYWNrIiwiY2FsbGJhY2siLCJvbkxvZ2luRmFpbHVyZSIsIl9vbkxvZ2luRmFpbHVyZUhvb2siLCJvbkxvZ291dCIsIl9vbkxvZ291dEhvb2siLCJfaW5pdENvbm5lY3Rpb24iLCJkZHBVcmwiLCJERFAiLCJjb25uZWN0IiwiQUNDT1VOVFNfQ09OTkVDVElPTl9VUkwiLCJfZ2V0VG9rZW5MaWZldGltZU1zIiwibG9naW5FeHBpcmF0aW9uSW5EYXlzIiwiTE9HSU5fVU5FWFBJUklOR19UT0tFTl9EQVlTIiwibG9naW5FeHBpcmF0aW9uIiwiREVGQVVMVF9MT0dJTl9FWFBJUkFUSU9OX0RBWVMiLCJfZ2V0UGFzc3dvcmRSZXNldFRva2VuTGlmZXRpbWVNcyIsInBhc3N3b3JkUmVzZXRUb2tlbkV4cGlyYXRpb24iLCJwYXNzd29yZFJlc2V0VG9rZW5FeHBpcmF0aW9uSW5EYXlzIiwiREVGQVVMVF9QQVNTV09SRF9SRVNFVF9UT0tFTl9FWFBJUkFUSU9OX0RBWVMiLCJfZ2V0UGFzc3dvcmRFbnJvbGxUb2tlbkxpZmV0aW1lTXMiLCJwYXNzd29yZEVucm9sbFRva2VuRXhwaXJhdGlvbiIsInBhc3N3b3JkRW5yb2xsVG9rZW5FeHBpcmF0aW9uSW5EYXlzIiwiREVGQVVMVF9QQVNTV09SRF9FTlJPTExfVE9LRU5fRVhQSVJBVElPTl9EQVlTIiwiX3Rva2VuRXhwaXJhdGlvbiIsIndoZW4iLCJEYXRlIiwiZ2V0VGltZSIsIl90b2tlbkV4cGlyZXNTb29uIiwibWluTGlmZXRpbWVNcyIsIm1pbkxpZmV0aW1lQ2FwTXMiLCJNSU5fVE9LRU5fTElGRVRJTUVfQ0FQX1NFQ1MiLCJ1bmRlZmluZWQiLCJIb29rIiwiYmluZEVudmlyb25tZW50IiwiZGVidWdQcmludEV4Y2VwdGlvbnMiLCJsY2VOYW1lIiwiTG9naW5DYW5jZWxsZWRFcnJvciIsIm1ha2VFcnJvclR5cGUiLCJkZXNjcmlwdGlvbiIsIm1lc3NhZ2UiLCJuYW1lIiwibnVtZXJpY0Vycm9yIiwiRVhQSVJFX1RPS0VOU19JTlRFUlZBTF9NUyIsImhhc093biIsImN1cnJlbnRJbnZvY2F0aW9uIiwiX0N1cnJlbnRNZXRob2RJbnZvY2F0aW9uIiwiZ2V0IiwiX0N1cnJlbnRQdWJsaWNhdGlvbkludm9jYXRpb24iLCJzZXR1cFVzZXJzQ29sbGVjdGlvbiIsInZhbGlkYXRlTG9naW5BdHRlbXB0IiwiX3ZhbGlkYXRlTG9naW5Ib29rIiwidmFsaWRhdGVOZXdVc2VyIiwiX3ZhbGlkYXRlTmV3VXNlckhvb2tzIiwicHVzaCIsImJlZm9yZUV4dGVybmFsTG9naW4iLCJfYmVmb3JlRXh0ZXJuYWxMb2dpbkhvb2siLCJvbkNyZWF0ZVVzZXIiLCJfb25DcmVhdGVVc2VySG9vayIsIndyYXBGbiIsIm9uRXh0ZXJuYWxMb2dpbiIsIl9vbkV4dGVybmFsTG9naW5Ib29rIiwic2V0QWRkaXRpb25hbEZpbmRVc2VyT25FeHRlcm5hbExvZ2luIiwiX2FkZGl0aW9uYWxGaW5kVXNlck9uRXh0ZXJuYWxMb2dpbiIsIl92YWxpZGF0ZUxvZ2luIiwiYXR0ZW1wdCIsImZvckVhY2hBc3luYyIsImNsb25lQXR0ZW1wdFdpdGhDb25uZWN0aW9uIiwiZSIsImFsbG93ZWQiLCJfc3VjY2Vzc2Z1bExvZ2luIiwiX2ZhaWxlZExvZ2luIiwiX3N1Y2Nlc3NmdWxMb2dvdXQiLCJfbG9naW5Vc2VyIiwibWV0aG9kSW52b2NhdGlvbiIsInN0YW1wZWRMb2dpblRva2VuIiwiX2dlbmVyYXRlU3RhbXBlZExvZ2luVG9rZW4iLCJfaW5zZXJ0TG9naW5Ub2tlbiIsIl9ub1lpZWxkc0FsbG93ZWQiLCJfc2V0TG9naW5Ub2tlbiIsIl9oYXNoTG9naW5Ub2tlbiIsInRva2VuIiwic2V0VXNlcklkIiwiaWQiLCJ0b2tlbkV4cGlyZXMiLCJfYXR0ZW1wdExvZ2luIiwibWV0aG9kTmFtZSIsIm1ldGhvZEFyZ3MiLCJyZXN1bHQiLCJ0eXBlIiwibWV0aG9kQXJndW1lbnRzIiwiQXJyYXkiLCJmcm9tIiwibyIsIl9sb2dpbk1ldGhvZCIsImZuIiwidHJ5TG9naW5NZXRob2QiLCJfcmVwb3J0TG9naW5GYWlsdXJlIiwicmVnaXN0ZXJMb2dpbkhhbmRsZXIiLCJoYW5kbGVyIiwiX2xvZ2luSGFuZGxlcnMiLCJfcnVuTG9naW5IYW5kbGVycyIsImRlc3Ryb3lUb2tlbiIsImxvZ2luVG9rZW4iLCJ1cGRhdGVBc3luYyIsIiRwdWxsIiwiJG9yIiwiaGFzaGVkVG9rZW4iLCJfaW5pdFNlcnZlck1ldGhvZHMiLCJtZXRob2RzIiwibG9naW4iLCJjaGVjayIsImFyZ3VtZW50cyIsImxvZ291dCIsIl9nZXRMb2dpblRva2VuIiwibG9nb3V0QWxsQ2xpZW50cyIsImxvZ291dFVzZXJJZCIsIl9jbGVhckFsbExvZ2luVG9rZW5zIiwiZ2V0TmV3VG9rZW4iLCJjdXJyZW50SGFzaGVkVG9rZW4iLCJjdXJyZW50U3RhbXBlZFRva2VuIiwic2VydmljZXMiLCJyZXN1bWUiLCJsb2dpblRva2VucyIsImZpbmQiLCJzdGFtcGVkVG9rZW4iLCJuZXdTdGFtcGVkVG9rZW4iLCJyZW1vdmVPdGhlclRva2VucyIsImN1cnJlbnRUb2tlbiIsIiRuZSIsImNvbmZpZ3VyZUxvZ2luU2VydmljZSIsIk1hdGNoIiwiT2JqZWN0SW5jbHVkaW5nIiwic2VydmljZSIsIlN0cmluZyIsIm9hdXRoIiwic2VydmljZU5hbWVzIiwiU2VydmljZUNvbmZpZ3VyYXRpb24iLCJjb25maWd1cmF0aW9ucyIsImtleUlzTG9hZGVkIiwic2VjcmV0Iiwic2VhbCIsImluc2VydEFzeW5jIiwiX3NlcnZlciIsIl9pbml0QWNjb3VudERhdGFIb29rcyIsIm9uQ29ubmVjdGlvbiIsIl9hY2NvdW50RGF0YSIsIm9uQ2xvc2UiLCJfcmVtb3ZlVG9rZW5Gcm9tQ29ubmVjdGlvbiIsIl9pbml0U2VydmVyUHVibGljYXRpb25zIiwiX2F1dG9wdWJsaXNoRmllbGRzIiwiX2RlZmF1bHRQdWJsaXNoRmllbGRzIiwicHVibGlzaCIsInJlYWR5IiwiaXNfYXV0byIsInN0YXJ0dXAiLCJjdXN0b21GaWVsZHMiLCJwcm9qZWN0aW9uIiwiX2lkIiwiYXV0b3B1Ymxpc2giLCJ0b0ZpZWxkU2VsZWN0b3IiLCJyZWR1Y2UiLCJwcmV2IiwiZmllbGQiLCJsb2dnZWRJblVzZXIiLCJzZWxlY3RvciIsIm90aGVyVXNlcnMiLCJhZGRBdXRvcHVibGlzaEZpZWxkcyIsIm9wdHMiLCJhcHBseSIsImZvckxvZ2dlZEluVXNlciIsImZvck90aGVyVXNlcnMiLCJzZXREZWZhdWx0UHVibGlzaEZpZWxkcyIsIl9nZXRBY2NvdW50RGF0YSIsImNvbm5lY3Rpb25JZCIsImRhdGEiLCJfc2V0QWNjb3VudERhdGEiLCJ2YWx1ZSIsImhhc2giLCJjcnlwdG8iLCJjcmVhdGVIYXNoIiwidXBkYXRlIiwiZGlnZXN0IiwiX2hhc2hTdGFtcGVkVG9rZW4iLCJoYXNoZWRTdGFtcGVkVG9rZW4iLCJfaW5zZXJ0SGFzaGVkTG9naW5Ub2tlbiIsInF1ZXJ5IiwiJGFkZFRvU2V0IiwiJHNldCIsIl9nZXRVc2VyT2JzZXJ2ZSIsIl91c2VyT2JzZXJ2ZXNGb3JDb25uZWN0aW9ucyIsIm9ic2VydmUiLCJzdG9wIiwibmV3VG9rZW4iLCJteU9ic2VydmVOdW1iZXIiLCJfbmV4dFVzZXJPYnNlcnZlTnVtYmVyIiwiZGVmZXIiLCJmb3VuZE1hdGNoaW5nVXNlciIsIm9ic2VydmVDaGFuZ2VzIiwiYWRkZWQiLCJyZW1vdmVkIiwiY2xvc2UiLCJub25NdXRhdGluZ0NhbGxiYWNrcyIsIlJhbmRvbSIsIl9leHBpcmVQYXNzd29yZFJlc2V0VG9rZW5zIiwib2xkZXN0VmFsaWREYXRlIiwidG9rZW5MaWZldGltZU1zIiwidG9rZW5GaWx0ZXIiLCIkZXhpc3RzIiwiZXhwaXJlUGFzc3dvcmRUb2tlbiIsIl9leHBpcmVQYXNzd29yZEVucm9sbFRva2VucyIsIl9leHBpcmVUb2tlbnMiLCJ1c2VyRmlsdGVyIiwiJGx0IiwibXVsdGkiLCJzdXBlclJlc3VsdCIsImV4cGlyZVRva2VuSW50ZXJ2YWwiLCJjbGVhckludGVydmFsIiwiaW5zZXJ0VXNlckRvYyIsImNyZWF0ZWRBdCIsImZvckVhY2giLCJwaW5FbmNyeXB0ZWRGaWVsZHNUb1VzZXIiLCJmdWxsVXNlciIsImRlZmF1bHRDcmVhdGVVc2VySG9vayIsImhvb2siLCJlcnJtc2ciLCJfdGVzdEVtYWlsRG9tYWluIiwiZW1haWwiLCJkb21haW4iLCJyZXN0cmljdENyZWF0aW9uQnlFbWFpbERvbWFpbiIsIlJlZ0V4cCIsIl9lc2NhcGVSZWdFeHAiLCJ0ZXN0IiwiX2RlbGV0ZVNhdmVkVG9rZW5zRm9yVXNlciIsInRva2Vuc1RvRGVsZXRlIiwiJHVuc2V0IiwiJHB1bGxBbGwiLCJfZGVsZXRlU2F2ZWRUb2tlbnNGb3JBbGxVc2Vyc09uU3RhcnR1cCIsImxvZ2luVG9rZW5zVG9EZWxldGUiLCJfIiwiY2F0Y2giLCJlcnIiLCJsb2ciLCJ1cGRhdGVPckNyZWF0ZVVzZXJGcm9tRXh0ZXJuYWxTZXJ2aWNlIiwic2VydmljZU5hbWUiLCJzZXJ2aWNlRGF0YSIsInNlcnZpY2VJZEtleSIsImlzTmFOIiwicGFyc2VJbnQiLCJzZXRBdHRycyIsInJlbW92ZURlZmF1bHRSYXRlTGltaXQiLCJyZXNwIiwiRERQUmF0ZUxpbWl0ZXIiLCJyZW1vdmVSdWxlIiwiZGVmYXVsdFJhdGVMaW1pdGVyUnVsZUlkIiwiYWRkRGVmYXVsdFJhdGVMaW1pdCIsImFkZFJ1bGUiLCJjbGllbnRBZGRyZXNzIiwiZ2VuZXJhdGVPcHRpb25zRm9yRW1haWwiLCJ1cmwiLCJyZWFzb24iLCJleHRyYSIsInRvIiwiZW1haWxUZW1wbGF0ZXMiLCJzdWJqZWN0IiwidGV4dCIsImh0bWwiLCJoZWFkZXJzIiwiX2NoZWNrRm9yQ2FzZUluc2Vuc2l0aXZlRHVwbGljYXRlcyIsImZpZWxkTmFtZSIsImRpc3BsYXlOYW1lIiwiZmllbGRWYWx1ZSIsIm93blVzZXJJZCIsInNraXBDaGVjayIsIl9za2lwQ2FzZUluc2Vuc2l0aXZlQ2hlY2tzRm9yVGVzdCIsIm1hdGNoZWRVc2VycyIsIl9zZWxlY3RvckZvckZhc3RDYXNlSW5zZW5zaXRpdmVMb29rdXAiLCJsaW1pdCIsImZldGNoQXN5bmMiLCJfaGFuZGxlRXJyb3IiLCJfY3JlYXRlVXNlckNoZWNraW5nRHVwbGljYXRlcyIsInVzZXJuYW1lIiwibmV3VXNlciIsImVtYWlscyIsImFkZHJlc3MiLCJ2ZXJpZmllZCIsImV4IiwicmVtb3ZlQXN5bmMiLCJvbkNyZWF0ZUxvZ2luVG9rZW4iLCJfb25DcmVhdGVMb2dpblRva2VuSG9vayIsInN0cmluZyIsInByZWZpeCIsInN1YnN0cmluZyIsIk1hdGgiLCJtaW4iLCJvckNsYXVzZSIsImdlbmVyYXRlQ2FzZVBlcm11dGF0aW9uc0ZvclN0cmluZyIsIm1hcCIsInByZWZpeFBlcm11dGF0aW9uIiwiY2FzZUluc2Vuc2l0aXZlQ2xhdXNlIiwiJGFuZCIsIl9maW5kVXNlckJ5UXVlcnkiLCJjYW5kaWRhdGVVc2VycyIsImZpbmRVc2VyQnlFbWFpbCIsImZpbmRVc2VyQnlVc2VybmFtZSIsIm1zZyIsInRocm93RXJyb3IiLCJlcnJvckNvZGUiLCJpc0Vycm9yQW1iaWd1b3VzIiwiYW1iaWd1b3VzRXJyb3JNZXNzYWdlcyIsIl91c2VyUXVlcnlWYWxpZGF0b3IiLCJXaGVyZSIsIk9wdGlvbmFsIiwiTm9uRW1wdHlTdHJpbmciLCJwcm9maWxlIiwic2V0dXBEZWZhdWx0TG9naW5IYW5kbGVycyIsInNldEV4cGlyZVRva2Vuc0ludGVydmFsIiwiZGVmYXVsdFZhbGlkYXRlTmV3VXNlckhvb2siLCJiaW5kIiwiX3Jlc29sdmVQcm9taXNlIiwiX2lzUHJvbWlzZSIsInVybHMiLCJyZXNldFBhc3N3b3JkIiwiZXh0cmFQYXJhbXMiLCJidWlsZEVtYWlsVXJsIiwidmVyaWZ5RW1haWwiLCJlbnJvbGxBY2NvdW50IiwicGF0aCIsIlVSTCIsImFic29sdXRlVXJsIiwicGFyYW1zIiwiZW50cmllcyIsInNlYXJjaFBhcmFtcyIsImFwcGVuZCIsInRvU3RyaW5nIiwiY2xvbmVkQXR0ZW1wdCIsIkVKU09OIiwiY2xvbmUiLCJkZWZhdWx0UmVzdW1lTG9naW5IYW5kbGVyIiwib2xkVW5oYXNoZWRTdHlsZVRva2VuIiwiaXNFbnJvbGwiLCJyZXNldFJhbmdlT3IiLCJleHBpcmVGaWx0ZXIiLCJzZXRJbnRlcnZhbCIsImlzU2VhbGVkIiwib3BlbiIsImVtYWlsSXNHb29kIiwidmFsdWVzIiwiYWxsb3ciLCJtb2RpZmllciIsImZldGNoIiwiY3JlYXRlSW5kZXhBc3luYyIsInVuaXF1ZSIsInNwYXJzZSIsInBlcm11dGF0aW9ucyIsImkiLCJjaCIsImNoYXJBdCIsImNvbmNhdCIsImxvd2VyQ2FzZUNoYXIiLCJ0b0xvd2VyQ2FzZSIsInVwcGVyQ2FzZUNoYXIiLCJ0b1VwcGVyQ2FzZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztJQU1rREEsMkJBQXVDQTtBQU5uQztBQUV0RDs7O0NBR0MsR0FDREMsV0FBVyxJQUFJQyxlQUFlRixPQUFPRyxNQUFNLEVBQUUsb0JBQUtILG1DQUFPSSxRQUFRLENBQUNDLFFBQVEsY0FBeEJMLDBFQUEwQk0sUUFBUSxHQUFLTixvQ0FBT0ksUUFBUSxDQUFDQyxRQUFRLGNBQXhCTCwyRUFBMEIsQ0FBQyxnQkFBZ0I7QUFDcEksMkJBQTJCO0FBQzNCQyxTQUFTTSxJQUFJLEdBQUdDLElBQUk7QUFFcEIsdUVBQXVFO0FBQ3ZFLGtFQUFrRTtBQUNsRSxxREFBcUQ7QUFFckQ7Ozs7O0NBS0MsR0FDRFIsT0FBT1MsS0FBSyxHQUFHUixTQUFTUSxLQUFLO0FBR3dDO0FBQ0k7QUFDRDtBQUM3QztBQUV6Qjs7Ozs7Ozs7Ozs7Ozs7OztBQzVCcUM7QUFFdkMscUJBQXFCO0FBQ3JCLE1BQU1DLG9CQUFvQjtJQUN4QjtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7SUFDQTtJQUNBO0lBQ0E7Q0FDRDtBQUVEOzs7Ozs7Ozs7O0NBVUMsR0FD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NkRBQTZEO1lBQzdELElBQUlILGtCQUFrQkUsZUFBZTtnQkFDbkMsT0FBTztvQkFBQ3RFLFNBQVNpRTtpQkFBRztZQUN0QixPQUFPO2dCQUNMLE9BQU87b0JBQUNqRSxTQUFTb0U7b0JBQWVwRSxTQUFTc0U7aUJBQWM7WUFDekQ7UUFDRjtJQUNGO0lBQ0EsT0FBT1A7QUFDVCIsImZpbGUiOiIvcGFja2FnZXMvYWNjb3VudHMtYmFzZS5qcyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IEFjY291bnRzU2VydmVyIH0gZnJvbSBcIi4vYWNjb3VudHNfc2VydmVyLmpzXCI7XG5cbi8qKlxuICogQG5hbWVzcGFjZSBBY2NvdW50c1xuICogQHN1bW1hcnkgVGhlIG5hbWVzcGFjZSBmb3IgYWxsIHNlcnZlci1zaWRlIGFjY291bnRzLXJlbGF0ZWQgbWV0aG9kcy5cbiAqL1xuQWNjb3VudHMgPSBuZXcgQWNjb3VudHNTZXJ2ZXIoTWV0ZW9yLnNlcnZlciwgeyAuLi5NZXRlb3Iuc2V0dGluZ3MucGFja2FnZXM/LmFjY291bnRzLCAuLi5NZXRlb3Iuc2V0dGluZ3MucGFja2FnZXM/LlsnYWNjb3VudHMtYmFzZSddIH0pO1xuLy8gVE9ET1tGSUJFUlNdOiBJIG5lZWQgVExBXG5BY2NvdW50cy5pbml0KCkudGhlbigpO1xuXG4vLyBVc2VycyB0YWJsZS4gRG9uJ3QgdXNlIHRoZSBub3JtYWwgYXV0b3B1Ymxpc2gsIHNpbmNlIHdlIHdhbnQgdG8gaGlkZVxuLy8gc29tZSBmaWVsZHMuIENvZGUgdG8gYXV0b3B1Ymxpc2ggdGhpcyBpcyBpbiBhY2NvdW50c19zZXJ2ZXIuanMuXG4vLyBYWFggQWxsb3cgdXNlcnMgdG8gY29uZmlndXJlIHRoaXMgY29sbGVjdGlvbiBuYW1lLlxuXG4vKipcbiAqIEBzdW1tYXJ5IEEgW01vbmdvLkNvbGxlY3Rpb25dKCNjb2xsZWN0aW9ucykgY29udGFpbmluZyB1c2VyIGRvY3VtZW50cy5cbiAqIEBsb2N1cyBBbnl3aGVyZVxuICogQHR5cGUge01vbmdvLkNvbGxlY3Rpb259XG4gKiBAaW1wb3J0RnJvbVBhY2thZ2UgbWV0ZW9yXG4gKi9cbk1ldGVvci51c2VycyA9IEFjY291bnRzLnVzZXJzO1xuXG5leHBvcnQge1xuICAvLyBTaW5jZSB0aGlzIGZpbGUgaXMgdGhlIG1haW4gbW9kdWxlIGZvciB0aGUgc2VydmVyIHZlcnNpb24gb2YgdGhlXG4gIC8vIGFjY291bnRzLWJhc2UgcGFja2FnZSwgcHJvcGVydGllcyBvZiBub24tZW50cnktcG9pbnQgbW9kdWxlcyBuZWVkIHRvXG4gIC8vIGJlIHJlLWV4cG9ydGVkIGluIG9yZGVyIHRvIGJlIGFjY2Vzc2libGUgdG8gbW9kdWxlcyB0aGF0IGltcG9ydCB0aGVcbiAgLy8gYWNjb3VudHMtYmFzZSBwYWNrYWdlLlxuICBBY2NvdW50c1NlcnZlclxufTtcbiIsImltcG9ydCB7IE1ldGVvciB9IGZyb20gJ21ldGVvci9tZXRlb3InO1xuXG4vLyBjb25maWcgb3B0aW9uIGtleXNcbmNvbnN0IFZBTElEX0NPTkZJR19LRVlTID0gW1xuICAnc2VuZFZlcmlmaWNhdGlvbkVtYWlsJyxcbiAgJ2ZvcmJpZENsaWVudEFjY291bnRDcmVhdGlvbicsXG4gICdyZXN0cmljdENyZWF0aW9uQnlFbWFpbERvbWFpbicsXG4gICdsb2dpbkV4cGlyYXRpb24nLFxuICAnbG9naW5FeHBpcmF0aW9uSW5EYXlzJyxcbiAgJ29hdXRoU2VjcmV0S2V5JyxcbiAgJ3Bhc3N3b3JkUmVzZXRUb2tlbkV4cGlyYXRpb25JbkRheXMnLFxuICAncGFzc3dvcmRSZXNldFRva2VuRXhwaXJhdGlvbicsXG4gICdwYXNzd29yZEVucm9sbFRva2VuRXhwaXJhdGlvbkluRGF5cycsXG4gICdwYXNzd29yZEVucm9sbFRva2VuRXhwaXJhdGlvbicsXG4gICdhbWJpZ3VvdXNFcnJvck1lc3NhZ2VzJyxcbiAgJ2JjcnlwdFJvdW5kcycsXG4gICdhcmdvbjJFbmFibGVkJyxcbiAgJ2FyZ29uMlR5cGUnLFxuICAnYXJnb24yVGltZUNvc3QnLFxuICAnYXJnb24yTWVtb3J5Q29zdCcsXG4gICdhcmdvbjJQYXJhbGxlbGlzbScsXG4gICdkZWZhdWx0RmllbGRTZWxlY3RvcicsXG4gICdjb2xsZWN0aW9uJyxcbiAgJ2xvZ2luVG9rZW5FeHBpcmF0aW9uSG91cnMnLFxuICAndG9rZW5TZXF1ZW5jZUxlbmd0aCcsXG4gICdjbGllbnRTdG9yYWdlJyxcbiAgJ2RkcFVybCcsXG4gICdjb25uZWN0aW9uJyxcbl07XG5cbi8qKlxuICogQHN1bW1hcnkgU3VwZXItY29uc3RydWN0b3IgZm9yIEFjY291bnRzQ2xpZW50IGFuZCBBY2NvdW50c1NlcnZlci5cbiAqIEBsb2N1cyBBbnl3aGVyZVxuICogQGNsYXNzIEFjY291bnRzQ29tbW9uXG4gKiBAaW5zdGFuY2VuYW1lIGFjY291bnRzQ2xpZW50T3JTZXJ2ZXJcbiAqIEBwYXJhbSBvcHRpb25zIHtPYmplY3R9IGFuIG9iamVjdCB3aXRoIGZpZWxkczpcbiAqIC0gY29ubmVjdGlvbiB7T2JqZWN0fSBPcHRpb25hbCBERFAgY29ubmVjdGlvbiB0byByZXVzZS5cbiAqIC0gZGRwVXJsIHtTdHJpbmd9IE9wdGlvbmFsIFVSTCBmb3IgY3JlYXRpbmcgYSBuZXcgRERQIGNvbm5lY3Rpb24uXG4gKiAtIGNvbGxlY3Rpb24ge1N0cmluZ3xNb25nby5Db2xsZWN0aW9ufSBUaGUgbmFtZSBvZiB0aGUgTW9uZ28uQ29sbGVjdGlvblxuICogICAgIG9yIHRoZSBNb25nby5Db2xsZWN0aW9uIG9iamVjdCB0byBob2xkIHRoZSB1c2Vycy5cbiAqL1xuZXhwb3J0IGNsYXNzIEFjY291bnRzQ29tbW9uIHtcbiAgY29uc3RydWN0b3Iob3B0aW9ucykge1xuICAgIC8vIFZhbGlkYXRlIGNvbmZpZyBvcHRpb25zIGtleXNcbiAgICBmb3IgKGNvbnN0IGtleSBvZiBPYmplY3Qua2V5cyhvcHRpb25zKSkge1xuICAgICAgaWYgKCFWQUxJRF9DT05GSUdfS0VZUy5pbmNsdWRlcyhrZXkpKSB7XG4gICAgICAgIGNvbnNvbGUuZXJyb3IoYEFjY291bnRzLmNvbmZpZzogSW52YWxpZCBrZXk6ICR7a2V5fWApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEN1cnJlbnRseSB0aGlzIGlzIHJlYWQgZGlyZWN0bHkgYnkgcGFja2FnZXMgbGlrZSBhY2NvdW50cy1wYXNzd29yZFxuICAgIC8vIGFuZCBhY2NvdW50cy11aS11bnN0eWxlZC5cbiAgICB0aGlzLl9vcHRpb25zID0gb3B0aW9ucyB8fCB7fTtcblxuICAgIC8vIE5vdGUgdGhhdCBzZXR0aW5nIHRoaXMuY29ubmVjdGlvbiA9IG51bGwgY2F1c2VzIHRoaXMudXNlcnMgdG8gYmUgYVxuICAgIC8vIExvY2FsQ29sbGVjdGlvbiwgd2hpY2ggaXMgbm90IHdoYXQgd2Ugd2FudC5cbiAgICB0aGlzLmNvbm5lY3Rpb24gPSB1bmRlZmluZWQ7XG4gICAgdGhpcy5faW5pdENvbm5lY3Rpb24ob3B0aW9ucyB8fCB7fSk7XG5cbiAgICAvLyBUaGVyZSBpcyBhbiBhbGxvdyBjYWxsIGluIGFjY291bnRzX3NlcnZlci5qcyB0aGF0IHJlc3RyaWN0cyB3cml0ZXMgdG9cbiAgICAvLyB0aGlzIGNvbGxlY3Rpb24uXG4gICAgdGhpcy51c2VycyA9IHRoaXMuX2luaXRpYWxpemVDb2xsZWN0aW9uKG9wdGlvbnMgfHwge30pO1xuXG4gICAgLy8gQ2FsbGJhY2sgZXhjZXB0aW9ucyBhcmUgcHJpbnRlZCB3aXRoIE1ldGVvci5fZGVidWcgYW5kIGlnbm9yZWQuXG4gICAgdGhpcy5fb25Mb2dpbkhvb2sgPSBuZXcgSG9vayh7XG4gICAgICBiaW5kRW52aXJvbm1lbnQ6IGZhbHNlLFxuICAgICAgZGVidWdQcmludEV4Y2VwdGlvbnM6ICdvbkxvZ2luIGNhbGxiYWNrJyxcbiAgICB9KTtcblxuICAgIHRoaXMuX29uTG9naW5GYWlsdXJlSG9vayA9IG5ldyBIb29rKHtcbiAgICAgIGJpbmRFbnZpcm9ubWVudDogZmFsc2UsXG4gICAgICBkZWJ1Z1ByaW50RXhjZXB0aW9uczogJ29uTG9naW5GYWlsdXJlIGNhbGxiYWNrJyxcbiAgICB9KTtcblxuICAgIHRoaXMuX29uTG9nb3V0SG9vayA9IG5ldyBIb29rKHtcbiAgICAgIGJpbmRFbnZpcm9ubWVudDogZmFsc2UsXG4gICAgICBkZWJ1Z1ByaW50RXhjZXB0aW9uczogJ29uTG9nb3V0IGNhbGxiYWNrJyxcbiAgICB9KTtcblxuICAgIC8vIEV4cG9zZSBmb3IgdGVzdGluZy5cbiAgICB0aGlzLkRFRkFVTFRfTE9HSU5fRVhQSVJBVElPTl9EQVlTID0gREVGQVVMVF9MT0dJTl9FWFBJUkFUSU9OX0RBWVM7XG4gICAgdGhpcy5MT0dJTl9VTkVYUElSSU5HX1RPS0VOX0RBWVMgPSBMT0dJTl9VTkVYUElSSU5HX1RPS0VOX0RBWVM7XG5cbiAgICAvLyBUaHJvd24gd2hlbiB0aGUgdXNlciBjYW5jZWxzIHRoZSBsb2dpbiBwcm9jZXNzIChlZywgY2xvc2VzIGFuIG9hdXRoXG4gICAgLy8gcG9wdXAsIGRlY2xpbmVzIHJldGluYSBzY2FuLCBldGMpXG4gICAgY29uc3QgbGNlTmFtZSA9ICdBY2NvdW50cy5Mb2dpbkNhbmNlbGxlZEVycm9yJztcbiAgICB0aGlzLkxvZ2luQ2FuY2VsbGVkRXJyb3IgPSBNZXRlb3IubWFrZUVycm9yVHlwZShsY2VOYW1lLCBmdW5jdGlvbihcbiAgICAgIGRlc2NyaXB0aW9uXG4gICAgKSB7XG4gICAgICB0aGlzLm1lc3NhZ2UgPSBkZXNjcmlwdGlvbjtcbiAgICB9KTtcbiAgICB0aGlzLkxvZ2luQ2FuY2VsbGVkRXJyb3IucHJvdG90eXBlLm5hbWUgPSBsY2VOYW1lO1xuXG4gICAgLy8gVGhpcyBpcyB1c2VkIHRvIHRyYW5zbWl0IHNwZWNpZmljIHN1YmNsYXNzIGVycm9ycyBvdmVyIHRoZSB3aXJlLiBXZVxuICAgIC8vIHNob3VsZCBjb21lIHVwIHdpdGggYSBtb3JlIGdlbmVyaWMgd2F5IHRvIGRvIHRoaXMgKGVnLCB3aXRoIHNvbWUgc29ydCBvZlxuICAgIC8vIHN5bWJvbGljIGVycm9yIGNvZGUgcmF0aGVyIHRoYW4gYSBudW1iZXIpLlxuICAgIHRoaXMuTG9naW5DYW5jZWxsZWRFcnJvci5udW1lcmljRXJyb3IgPSAweDhhY2RjMmY7XG4gIH1cblxuICBfaW5pdGlhbGl6ZUNvbGxlY3Rpb24ob3B0aW9ucykge1xuICAgIGlmIChvcHRpb25zLmNvbGxlY3Rpb24gJiYgdHlwZW9mIG9wdGlvbnMuY29sbGVjdGlvbiAhPT0gJ3N0cmluZycgJiYgIShvcHRpb25zLmNvbGxlY3Rpb24gaW5zdGFuY2VvZiBNb25nby5Db2xsZWN0aW9uKSkge1xuICAgICAgdGhyb3cgbmV3IE1ldGVvci5FcnJvcignQ29sbGVjdGlvbiBwYXJhbWV0ZXIgY2FuIGJlIG9ubHkgb2YgdHlwZSBzdHJpbmcgb3IgXCJNb25nby5Db2xsZWN0aW9uXCInKTtcbiAgICB9XG5cbiAgICBsZXQgY29sbGVjdGlvbk5hbWUgPSAndXNlcnMnO1xuICAgIGlmICh0eXBlb2Ygb3B0aW9ucy5jb2xsZWN0aW9uID09PSAnc3RyaW5nJykge1xuICAgICAgY29sbGVjdGlvbk5hbWUgPSBvcHRpb25zLmNvbGxlY3Rpb247XG4gICAgfVxuXG4gICAgbGV0IGNvbGxlY3Rpb247XG4gICAgaWYgKG9wdGlvbnMuY29sbGVjdGlvbiBpbnN0YW5jZW9mIE1vbmdvLkNvbGxlY3Rpb24pIHtcbiAgICAgIGNvbGxlY3Rpb24gPSBvcHRpb25zLmNvbGxlY3Rpb247XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbGxlY3Rpb24gPSBuZXcgTW9uZ28uQ29sbGVjdGlvbihjb2xsZWN0aW9uTmFtZSwge1xuICAgICAgICBfcHJldmVudEF1dG9wdWJsaXNoOiB0cnVlLFxuICAgICAgICBjb25uZWN0aW9uOiB0aGlzLmNvbm5lY3Rpb24sXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICByZXR1cm4gY29sbGVjdGlvbjtcbiAgfVxuXG4gIC8qKlxuICAgKiBAc3VtbWFyeSBHZXQgdGhlIGN1cnJlbnQgdXNlciBpZCwgb3IgYG51bGxgIGlmIG5vIHVzZXIgaXMgbG9nZ2VkIGluLiBBIHJlYWN0aXZlIGRhdGEgc291cmNlLlxuICAgKiBAbG9jdXMgQW55d2hlcmVcbiAgICovXG4gIHVzZXJJZCgpIHtcbiAgICB0aHJvdyBuZXcgRXJyb3IoJ3VzZXJJZCBtZXRob2Qgbm90IGltcGxlbWVudGVkJyk7XG4gIH1cblxuICAvLyBtZXJnZSB0aGUgZGVmYXVsdEZpZWxkU2VsZWN0b3Igd2l0aCBhbiBleGlzdGluZyBvcHRpb25zIG9iamVjdFxuICBfYWRkRGVmYXVsdEZpZWxkU2VsZWN0b3Iob3B0aW9ucyA9IHt9KSB7XG4gICAgLy8gdGhpcyB3aWxsIGJlIHRoZSBtb3N0IGNvbW1vbiBjYXNlIGZvciBtb3N0IHBlb3BsZSwgc28gbWFrZSBpdCBxdWlja1xuICAgIGlmICghdGhpcy5fb3B0aW9ucy5kZWZhdWx0RmllbGRTZWxlY3RvcikgcmV0dXJuIG9wdGlvbnM7XG5cbiAgICAvLyBpZiBubyBmaWVsZCBzZWxlY3RvciB0aGVuIGp1c3QgdXNlIGRlZmF1bHRGaWVsZFNlbGVjdG9yXG4gICAgaWYgKCFvcHRpb25zLmZpZWxkcylcbiAgICAgIHJldHVybiB7XG4gICAgICAgIC4uLm9wdGlvbnMsXG4gICAgICAgIGZpZWxkczogdGhpcy5fb3B0aW9ucy5kZWZhdWx0RmllbGRTZWxlY3RvcixcbiAgICAgIH07XG5cbiAgICAvLyBpZiBlbXB0eSBmaWVsZCBzZWxlY3RvciB0aGVuIHRoZSBmdWxsIHVzZXIgb2JqZWN0IGlzIGV4cGxpY2l0bHkgcmVxdWVzdGVkLCBzbyBvYmV5XG4gICAgY29uc3Qga2V5cyA9IE9iamVjdC5rZXlzKG9wdGlvbnMuZmllbGRzKTtcbiAgICBpZiAoIWtleXMubGVuZ3RoKSByZXR1cm4gb3B0aW9ucztcblxuICAgIC8vIGlmIHRoZSByZXF1ZXN0ZWQgZmllbGRzIGFyZSArdmUgdGhlbiBpZ25vcmUgZGVmYXVsdEZpZWxkU2VsZWN0b3JcbiAgICAvLyBhc3N1bWUgdGhleSBhcmUgYWxsIGVpdGhlciArdmUgb3IgLXZlIGJlY2F1c2UgTW9uZ28gZG9lc24ndCBsaWtlIG1peGVkXG4gICAgaWYgKCEhb3B0aW9ucy5maWVsZHNba2V5c1swXV0pIHJldHVybiBvcHRpb25zO1xuXG4gICAgLy8gVGhlIHJlcXVlc3RlZCBmaWVsZHMgYXJlIC12ZS5cbiAgICAvLyBJZiB0aGUgZGVmYXVsdEZpZWxkU2VsZWN0b3IgaXMgK3ZlIHRoZW4gdXNlIHJlcXVlc3RlZCBmaWVsZHMsIG90aGVyd2lzZSBtZXJnZSB0aGVtXG4gICAgY29uc3Qga2V5czIgPSBPYmplY3Qua2V5cyh0aGlzLl9vcHRpb25zLmRlZmF1bHRGaWVsZFNlbGVjdG9yKTtcbiAgICByZXR1cm4gdGhpcy5fb3B0aW9ucy5kZWZhdWx0RmllbGRTZWxlY3RvcltrZXlzMlswXV1cbiAgICAgID8gb3B0aW9uc1xuICAgICAgOiB7XG4gICAgICAgICAgLi4ub3B0aW9ucyxcbiAgICAgICAgICBmaWVsZHM6IHtcbiAgICAgICAgICAgIC4uLm9wdGlvbnMuZmllbGRzLFxuICAgICAgICAgICAgLi4udGhpcy5fb3B0aW9ucy5kZWZhdWx0RmllbGRTZWxlY3RvcixcbiAgICAgICAgICB9LFxuICAgICAgICB9O1xuICB9XG5cbiAgLyoqXG4gICAqIEBzdW1tYXJ5IEdldCB0aGUgY3VycmVudCB1c2VyIHJlY29yZCwgb3IgYG51bGxgIGlmIG5vIHVzZXIgaXMgbG9nZ2VkIGluLiBBIHJlYWN0aXZlIGRhdGEgc291cmNlLiBJbiB0aGUgc2VydmVyIHRoaXMgZnVjdGlvbiByZXR1cm5zIGEgcHJvbWlzZS5cbiAgICogQGxvY3VzIEFueXdoZXJlXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBbb3B0aW9uc11cbiAgICogQHBhcmFtIHtNb25nb0ZpZWxkU3BlY2lmaWVyfSBvcHRpb25zLmZpZWxkcyBEaWN0aW9uYXJ5IG9mIGZpZWxkcyB0byByZXR1cm4gb3IgZXhjbHVkZS5cbiAgICovXG4gIHVzZXIob3B0aW9ucykge1xuICAgIGlmIChNZXRlb3IuaXNTZXJ2ZXIpIHtcbiAgICAgIGNvbnNvbGUud2FybihbXG4gICAgICAgIFwiYE1ldGVvci51c2VyKClgIGlzIGRlcHJlY2F0ZWQgb24gdGhlIHNlcnZlciBzaWRlLlwiLFxuICAgICAgICBcIiAgICBUbyBmZXRjaCB0aGUgY3VycmVudCB1c2VyIHJlY29yZCBvbiB0aGUgc2VydmVyLFwiLFxuICAgICAgICBcIiAgICB1c2UgYE1ldGVvci51c2VyQXN5bmMoKWAgaW5zdGVhZC5cIixcbiAgICAgIF0uam9pbihcIlxcblwiKSk7XG4gICAgfVxuXG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgY29uc3QgdXNlcklkID0gc2VsZi51c2VySWQoKTtcbiAgICBjb25zdCBmaW5kT25lID0gKC4uLmFyZ3MpID0+IE1ldGVvci5pc0NsaWVudFxuICAgICAgPyBzZWxmLnVzZXJzLmZpbmRPbmUoLi4uYXJncylcbiAgICAgIDogc2VsZi51c2Vycy5maW5kT25lQXN5bmMoLi4uYXJncyk7XG4gICAgcmV0dXJuIHVzZXJJZFxuICAgICAgPyBmaW5kT25lKHVzZXJJZCwgdGhpcy5fYWRkRGVmYXVsdEZpZWxkU2VsZWN0b3Iob3B0aW9ucykpXG4gICAgICA6IG51bGw7XG4gIH1cblxuICAvKipcbiAgICogQHN1bW1hcnkgR2V0IHRoZSBjdXJyZW50IHVzZXIgcmVjb3JkLCBvciBgbnVsbGAgaWYgbm8gdXNlciBpcyBsb2dnZWQgaW4uXG4gICAqIEBsb2N1cyBBbnl3aGVyZVxuICAgKiBAcGFyYW0ge09iamVjdH0gW29wdGlvbnNdXG4gICAqIEBwYXJhbSB7TW9uZ29GaWVsZFNwZWNpZmllcn0gb3B0aW9ucy5maWVsZHMgRGljdGlvbmFyeSBvZiBmaWVsZHMgdG8gcmV0dXJuIG9yIGV4Y2x1ZGUuXG4gICAqL1xuICBhc3luYyB1c2VyQXN5bmMob3B0aW9ucykge1xuICAgIGNvbnN0IHVzZXJJZCA9IHRoaXMudXNlcklkKCk7XG4gICAgcmV0dXJuIHVzZXJJZFxuICAgICAgPyB0aGlzLnVzZXJzLmZpbmRPbmVBc3luYyh1c2VySWQsIHRoaXMuX2FkZERlZmF1bHRGaWVsZFNlbGVjdG9yKG9wdGlvbnMpKVxuICAgICAgOiBudWxsO1xuICB9XG5cbiAgLyoqXG4gICAqIEBzdW1tYXJ5IFNldCBnbG9iYWwgYWNjb3VudHMgb3B0aW9ucy4gWW91IGNhbiBhbHNvIHNldCB0aGVzZSBpbiBgTWV0ZW9yLnNldHRpbmdzLnBhY2thZ2VzLmFjY291bnRzYCB3aXRob3V0IHRoZSBuZWVkIHRvIGNhbGwgdGhpcyBmdW5jdGlvbi5cbiAgICogQGxvY3VzIEFueXdoZXJlXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBvcHRpb25zXG4gICAqIEBwYXJhbSB7Qm9vbGVhbn0gb3B0aW9ucy5zZW5kVmVyaWZpY2F0aW9uRW1haWwgTmV3IHVzZXJzIHdpdGggYW4gZW1haWwgYWRkcmVzcyB3aWxsIHJlY2VpdmUgYW4gYWRkcmVzcyB2ZXJpZmljYXRpb24gZW1haWwuXG4gICAqIEBwYXJhbSB7Qm9vbGVhbn0gb3B0aW9ucy5mb3JiaWRDbGllbnRBY2NvdW50Q3JlYXRpb24gQ2FsbHMgdG8gW2BjcmVhdGVVc2VyYF0oI2FjY291bnRzX2NyZWF0ZXVzZXIpIGZyb20gdGhlIGNsaWVudCB3aWxsIGJlIHJlamVjdGVkLiBJbiBhZGRpdGlvbiwgaWYgeW91IGFyZSB1c2luZyBbYWNjb3VudHMtdWldKCNhY2NvdW50c3VpKSwgdGhlIFwiQ3JlYXRlIGFjY291bnRcIiBsaW5rIHdpbGwgbm90IGJlIGF2YWlsYWJsZS4gKipJbXBvcnRhbnQqKjogVGhpcyBvcHRpb24gbXVzdCBiZSBzZXQgb24gYm90aCB0aGUgY2xpZW50IGFuZCBzZXJ2ZXIgdG8gdGFrZSBmdWxsIGVmZmVjdC4gSWYgb25seSBzZXQgb24gdGhlIHNlcnZlciwgYWNjb3VudCBjcmVhdGlvbiB3aWxsIGJlIGJsb2NrZWQgYnV0IHRoZSBVSSB3aWxsIHN0aWxsIHNob3cgdGhlIFwiQ3JlYXRlIGFjY291bnRcIiBsaW5rLlxuICAgKiBAcGFyYW0ge1N0cmluZyB8IEZ1bmN0aW9ufSBvcHRpb25zLnJlc3RyaWN0Q3JlYXRpb25CeUVtYWlsRG9tYWluIElmIHNldCB0byBhIHN0cmluZywgb25seSBhbGxvd3MgbmV3IHVzZXJzIGlmIHRoZSBkb21haW4gcGFydCBvZiB0aGVpciBlbWFpbCBhZGRyZXNzIG1hdGNoZXMgdGhlIHN0cmluZy4gSWYgc2V0IHRvIGEgZnVuY3Rpb24sIG9ubHkgYWxsb3dzIG5ldyB1c2VycyBpZiB0aGUgZnVuY3Rpb24gcmV0dXJucyB0cnVlLiAgVGhlIGZ1bmN0aW9uIGlzIHBhc3NlZCB0aGUgZnVsbCBlbWFpbCBhZGRyZXNzIG9mIHRoZSBwcm9wb3NlZCBuZXcgdXNlci4gIFdvcmtzIHdpdGggcGFzc3dvcmQtYmFzZWQgc2lnbi1pbiBhbmQgZXh0ZXJuYWwgc2VydmljZXMgdGhhdCBleHBvc2UgZW1haWwgYWRkcmVzc2VzIChHb29nbGUsIEZhY2Vib29rLCBHaXRIdWIpLiBBbGwgZXhpc3RpbmcgdXNlcnMgc3RpbGwgY2FuIGxvZyBpbiBhZnRlciBlbmFibGluZyB0aGlzIG9wdGlvbi4gRXhhbXBsZTogYEFjY291bnRzLmNvbmZpZyh7IHJlc3RyaWN0Q3JlYXRpb25CeUVtYWlsRG9tYWluOiAnc2Nob29sLmVkdScgfSlgLlxuICAgKiBAcGFyYW0ge051bWJlcn0gb3B0aW9ucy5sb2dpbkV4cGlyYXRpb24gVGhlIG51bWJlciBvZiBtaWxsaXNlY29uZHMgZnJvbSB3aGVuIGEgdXNlciBsb2dzIGluIHVudGlsIHRoZWlyIHRva2VuIGV4cGlyZXMgYW5kIHRoZXkgYXJlIGxvZ2dlZCBvdXQsIGZvciBhIG1vcmUgZ3JhbnVsYXIgY29udHJvbC4gSWYgYGxvZ2luRXhwaXJhdGlvbkluRGF5c2AgaXMgc2V0LCBpdCB0YWtlcyBwcmVjZWRlbnQuXG4gICAqIEBwYXJhbSB7TnVtYmVyfSBvcHRpb25zLmxvZ2luRXhwaXJhdGlvbkluRGF5cyBUaGUgbnVtYmVyIG9mIGRheXMgZnJvbSB3aGVuIGEgdXNlciBsb2dzIGluIHVudGlsIHRoZWlyIHRva2VuIGV4cGlyZXMgYW5kIHRoZXkgYXJlIGxvZ2dlZCBvdXQuIERlZmF1bHRzIHRvIDkwLiBTZXQgdG8gYG51bGxgIHRvIGRpc2FibGUgbG9naW4gZXhwaXJhdGlvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IG9wdGlvbnMub2F1dGhTZWNyZXRLZXkgV2hlbiB1c2luZyB0aGUgYG9hdXRoLWVuY3J5cHRpb25gIHBhY2thZ2UsIHRoZSAxNiBieXRlIGtleSB1c2luZyB0byBlbmNyeXB0IHNlbnNpdGl2ZSBhY2NvdW50IGNyZWRlbnRpYWxzIGluIHRoZSBkYXRhYmFzZSwgZW5jb2RlZCBpbiBiYXNlNjQuICBUaGlzIG9wdGlvbiBtYXkgb25seSBiZSBzcGVjaWZpZWQgb24gdGhlIHNlcnZlci4gIFNlZSBwYWNrYWdlcy9vYXV0aC1lbmNyeXB0aW9uL1JFQURNRS5tZCBmb3IgZGV0YWlscy5cbiAgICogQHBhcmFtIHtOdW1iZXJ9IG9wdGlvbnMucGFzc3dvcmRSZXNldFRva2VuRXhwaXJhdGlvbkluRGF5cyBUaGUgbnVtYmVyIG9mIGRheXMgZnJvbSB3aGVuIGEgbGluayB0byByZXNldCBwYXNzd29yZCBpcyBzZW50IHVudGlsIHRva2VuIGV4cGlyZXMgYW5kIHVzZXIgY2FuJ3QgcmVzZXQgcGFzc3dvcmQgd2l0aCB0aGUgbGluayBhbnltb3JlLiBEZWZhdWx0cyB0byAzLlxuICAgKiBAcGFyYW0ge051bWJlcn0gb3B0aW9ucy5wYXNzd29yZFJlc2V0VG9rZW5FeHBpcmF0aW9uIFRoZSBudW1iZXIgb2YgbWlsbGlzZWNvbmRzIGZyb20gd2hlbiBhIGxpbmsgdG8gcmVzZXQgcGFzc3dvcmQgaXMgc2VudCB1bnRpbCB0b2tlbiBleHBpcmVzIGFuZCB1c2VyIGNhbid0IHJlc2V0IHBhc3N3b3JkIHdpdGggdGhlIGxpbmsgYW55bW9yZS4gSWYgYHBhc3N3b3JkUmVzZXRUb2tlbkV4cGlyYXRpb25JbkRheXNgIGlzIHNldCwgaXQgdGFrZXMgcHJlY2VkZW50LlxuICAgKiBAcGFyYW0ge051bWJlcn0gb3B0aW9ucy5wYXNzd29yZEVucm9sbFRva2VuRXhwaXJhdGlvbkluRGF5cyBUaGUgbnVtYmVyIG9mIGRheXMgZnJvbSB3aGVuIGEgbGluayB0byBzZXQgaW5pdGlhbCBwYXNzd29yZCBpcyBzZW50IHVudGlsIHRva2VuIGV4cGlyZXMgYW5kIHVzZXIgY2FuJ3Qgc2V0IHBhc3N3b3JkIHdpdGggdGhlIGxpbmsgYW55bW9yZS4gRGVmYXVsdHMgdG8gMzAuXG4gICAqIEBwYXJhbSB7TnVtYmVyfSBvcHRpb25zLnBhc3N3b3JkRW5yb2xsVG9rZW5FeHBpcmF0aW9uIFRoZSBudW1iZXIgb2YgbWlsbGlzZWNvbmRzIGZyb20gd2hlbiBhIGxpbmsgdG8gc2V0IGluaXRpYWwgcGFzc3dvcmQgaXMgc2VudCB1bnRpbCB0b2tlbiBleHBpcmVzIGFuZCB1c2VyIGNhbid0IHNldCBwYXNzd29yZCB3aXRoIHRoZSBsaW5rIGFueW1vcmUuIElmIGBwYXNzd29yZEVucm9sbFRva2VuRXhwaXJhdGlvbkluRGF5c2AgaXMgc2V0LCBpdCB0YWtlcyBwcmVjZWRlbnQuXG4gICAqIEBwYXJhbSB7Qm9vbGVhbn0gb3B0aW9ucy5hbWJpZ3VvdXNFcnJvck1lc3NhZ2VzIFJldHVybiBhbWJpZ3VvdXMgZXJyb3IgbWVzc2FnZXMgZnJvbSBsb2dpbiBmYWlsdXJlcyB0byBwcmV2ZW50IHVzZXIgZW51bWVyYXRpb24uIERlZmF1bHRzIHRvIGB0cnVlYC5cbiAgICogQHBhcmFtIHtOdW1iZXJ9IG9wdGlvbnMuYmNyeXB0Um91bmRzIEFsbG93cyBvdmVycmlkZSBvZiBudW1iZXIgb2YgYmNyeXB0IHJvdW5kcyAoYWthIHdvcmsgZmFjdG9yKSB1c2VkIHRvIHN0b3JlIHBhc3N3b3Jkcy4gVGhlIGRlZmF1bHQgaXMgMTAuXG4gICAqIEBwYXJhbSB7Qm9vbGVhbn0gb3B0aW9ucy5hcmdvbjJFbmFibGVkIEVuYWJsZSBhcmdvbjIgYWxnb3JpdGhtIHVzYWdlIGluIHJlcGxhY2VtZW50IGZvciBiY3J5cHQuIFRoZSBkZWZhdWx0IGlzIGBmYWxzZWAuXG4gICAqIEBwYXJhbSB7J2FyZ29uMmlkJyB8ICdhcmdvbjJpJyB8ICdhcmdvbjJkJ30gb3B0aW9ucy5hcmdvbjJUeXBlIEFsbG93cyBvdmVycmlkZSBvZiB0aGUgYXJnb24yIGFsZ29yaXRobSB0eXBlLiBUaGUgZGVmYXVsdCBpcyBgYXJnb24yaWRgLlxuICAgKiBAcGFyYW0ge051bWJlcn0gb3B0aW9ucy5hcmdvbjJUaW1lQ29zdCBBbGxvd3Mgb3ZlcnJpZGUgb2YgbnVtYmVyIG9mIGFyZ29uMiBpdGVyYXRpb25zIChha2EgdGltZSBjb3N0KSB1c2VkIHRvIHN0b3JlIHBhc3N3b3Jkcy4gVGhlIGRlZmF1bHQgaXMgMi5cbiAgICogQHBhcmFtIHtOdW1iZXJ9IG9wdGlvbnMuYXJnb24yTWVtb3J5Q29zdCBBbGxvd3Mgb3ZlcnJpZGUgb2YgdGhlIGFtb3VudCBvZiBtZW1vcnkgKGluIEtpQikgdXNlZCBieSB0aGUgYXJnb24yIGFsZ29yaXRobS4gVGhlIGRlZmF1bHQgaXMgMTk0NTYgKDE5TUIpLlxuICAgKiBAcGFyYW0ge051bWJlcn0gb3B0aW9ucy5hcmdvbjJQYXJhbGxlbGlzbSBBbGxvd3Mgb3ZlcnJpZGUgb2YgdGhlIG51bWJlciBvZiB0aHJlYWRzIHVzZWQgYnkgdGhlIGFyZ29uMiBhbGdvcml0aG0uIFRoZSBkZWZhdWx0IGlzIDEuXG4gICAqIEBwYXJhbSB7TW9uZ29GaWVsZFNwZWNpZmllcn0gb3B0aW9ucy5kZWZhdWx0RmllbGRTZWxlY3RvciBUbyBleGNsdWRlIGJ5IGRlZmF1bHQgbGFyZ2UgY3VzdG9tIGZpZWxkcyBmcm9tIGBNZXRlb3IudXNlcigpYCBhbmQgYE1ldGVvci5maW5kVXNlckJ5Li4uKClgIGZ1bmN0aW9ucyB3aGVuIGNhbGxlZCB3aXRob3V0IGEgZmllbGQgc2VsZWN0b3IsIGFuZCBhbGwgYG9uTG9naW5gLCBgb25Mb2dpbkZhaWx1cmVgIGFuZCBgb25Mb2dvdXRgIGNhbGxiYWNrcy4gIEV4YW1wbGU6IGBBY2NvdW50cy5jb25maWcoeyBkZWZhdWx0RmllbGRTZWxlY3RvcjogeyBteUJpZ0FycmF5OiAwIH19KWAuIEJld2FyZSB3aGVuIHVzaW5nIHRoaXMuIElmLCBmb3IgaW5zdGFuY2UsIHlvdSBkbyBub3QgaW5jbHVkZSBgZW1haWxgIHdoZW4gZXhjbHVkaW5nIHRoZSBmaWVsZHMsIHlvdSBjYW4gaGF2ZSBwcm9ibGVtcyB3aXRoIGZ1bmN0aW9ucyBsaWtlIGBmb3Jnb3RQYXNzd29yZGAgdGhhdCB3aWxsIGJyZWFrIGJlY2F1c2UgdGhleSB3b24ndCBoYXZlIHRoZSByZXF1aXJlZCBkYXRhIGF2YWlsYWJsZS4gSXQncyByZWNvbW1lbmQgdGhhdCB5b3UgYWx3YXlzIGtlZXAgdGhlIGZpZWxkcyBgX2lkYCwgYHVzZXJuYW1lYCwgYW5kIGBlbWFpbGAuXG4gICAqIEBwYXJhbSB7U3RyaW5nfE1vbmdvLkNvbGxlY3Rpb259IG9wdGlvbnMuY29sbGVjdGlvbiBBIGNvbGxlY3Rpb24gbmFtZSBvciBhIE1vbmdvLkNvbGxlY3Rpb24gb2JqZWN0IHRvIGhvbGQgdGhlIHVzZXJzLlxuICAgKiBAcGFyYW0ge051bWJlcn0gb3B0aW9ucy5sb2dpblRva2VuRXhwaXJhdGlvbkhvdXJzIFdoZW4gdXNpbmcgdGhlIHBhY2thZ2UgYGFjY291bnRzLTJmYWAsIHVzZSB0aGlzIHRvIHNldCB0aGUgYW1vdW50IG9mIHRpbWUgYSB0b2tlbiBzZW50IGlzIHZhbGlkLiBBcyBpdCdzIGp1c3QgYSBudW1iZXIsIHlvdSBjYW4gdXNlLCBmb3IgZXhhbXBsZSwgMC41IHRvIG1ha2UgdGhlIHRva2VuIHZhbGlkIGZvciBqdXN0IGhhbGYgaG91ci4gVGhlIGRlZmF1bHQgaXMgMSBob3VyLlxuICAgKiBAcGFyYW0ge051bWJlcn0gb3B0aW9ucy50b2tlblNlcXVlbmNlTGVuZ3RoIFdoZW4gdXNpbmcgdGhlIHBhY2thZ2UgYGFjY291bnRzLTJmYWAsIHVzZSB0aGlzIHRvIHRoZSBzaXplIG9mIHRoZSB0b2tlbiBzZXF1ZW5jZSBnZW5lcmF0ZWQuIFRoZSBkZWZhdWx0IGlzIDYuXG4gICAqIEBwYXJhbSB7J3Nlc3Npb24nIHwgJ2xvY2FsJ30gb3B0aW9ucy5jbGllbnRTdG9yYWdlIEJ5IGRlZmF1bHQgbG9naW4gY3JlZGVudGlhbHMgYXJlIHN0b3JlZCBpbiBsb2NhbCBzdG9yYWdlLCBzZXR0aW5nIHRoaXMgdG8gdHJ1ZSB3aWxsIHN3aXRjaCB0byB1c2luZyBzZXNzaW9uIHN0b3JhZ2UuXG4gICAqIFxuICAgKiBAZXhhbXBsZVxuICAgKiAvLyBGb3IgVUktcmVsYXRlZCBvcHRpb25zIGxpa2UgZm9yYmlkQ2xpZW50QWNjb3VudENyZWF0aW9uLCBjYWxsIEFjY291bnRzLmNvbmZpZyBvbiBib3RoIGNsaWVudCBhbmQgc2VydmVyXG4gICAqIC8vIENyZWF0ZSBhIHNoYXJlZCBjb25maWd1cmF0aW9uIGZpbGUgKGUuZy4sIGxpYi9hY2NvdW50cy1jb25maWcuanMpOlxuICAgKiBpbXBvcnQgeyBBY2NvdW50cyB9IGZyb20gJ21ldGVvci9hY2NvdW50cy1iYXNlJztcbiAgICogXG4gICAqIEFjY291bnRzLmNvbmZpZyh7XG4gICAqICAgZm9yYmlkQ2xpZW50QWNjb3VudENyZWF0aW9uOiB0cnVlLFxuICAgKiAgIHNlbmRWZXJpZmljYXRpb25FbWFpbDogdHJ1ZSxcbiAgICogfSk7XG4gICAqIFxuICAgKiAvLyBUaGVuIGltcG9ydCB0aGlzIGZpbGUgaW4gYm90aCBjbGllbnQvbWFpbi5qcyBhbmQgc2VydmVyL21haW4uanM6XG4gICAqIC8vIGltcG9ydCAnLi4vbGliL2FjY291bnRzLWNvbmZpZy5qcyc7XG4gICAqL1xuICBjb25maWcob3B0aW9ucykge1xuICAgIC8vIFdlIGRvbid0IHdhbnQgdXNlcnMgdG8gYWNjaWRlbnRhbGx5IG9ubHkgY2FsbCBBY2NvdW50cy5jb25maWcgb24gdGhlXG4gICAgLy8gY2xpZW50LCB3aGVyZSBzb21lIG9mIHRoZSBvcHRpb25zIHdpbGwgaGF2ZSBwYXJ0aWFsIGVmZmVjdHMgKGVnIHJlbW92aW5nXG4gICAgLy8gdGhlIFwiY3JlYXRlIGFjY291bnRcIiBidXR0b24gZnJvbSBhY2NvdW50cy11aSBpZiBmb3JiaWRDbGllbnRBY2NvdW50Q3JlYXRpb25cbiAgICAvLyBpcyBzZXQsIG9yIHJlZGlyZWN0aW5nIEdvb2dsZSBsb2dpbiB0byBhIHNwZWNpZmljLWRvbWFpbiBwYWdlKSB3aXRob3V0XG4gICAgLy8gaGF2aW5nIHRoZWlyIGZ1bGwgZWZmZWN0cy5cbiAgICBpZiAoTWV0ZW9yLmlzU2VydmVyKSB7XG4gICAgICBfX21ldGVvcl9ydW50aW1lX2NvbmZpZ19fLmFjY291bnRzQ29uZmlnQ2FsbGVkID0gdHJ1ZTtcbiAgICB9IGVsc2UgaWYgKCFfX21ldGVvcl9ydW50aW1lX2NvbmZpZ19fLmFjY291bnRzQ29uZmlnQ2FsbGVkKSB7XG4gICAgICAvLyBYWFggd291bGQgYmUgbmljZSB0byBcImNyYXNoXCIgdGhlIGNsaWVudCBhbmQgcmVwbGFjZSB0aGUgVUkgd2l0aCBhbiBlcnJvclxuICAgICAgLy8gbWVzc2FnZSwgYnV0IHRoZXJlJ3Mgbm8gdHJpdmlhbCB3YXkgdG8gZG8gdGhpcy5cbiAgICAgIE1ldGVvci5fZGVidWcoXG4gICAgICAgICdBY2NvdW50cy5jb25maWcgd2FzIGNhbGxlZCBvbiB0aGUgY2xpZW50IGJ1dCBub3Qgb24gdGhlICcgK1xuICAgICAgICAgICdzZXJ2ZXI7IHNvbWUgY29uZmlndXJhdGlvbiBvcHRpb25zIG1heSBub3QgdGFrZSBlZmZlY3QuJ1xuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBXZSBuZWVkIHRvIHZhbGlkYXRlIHRoZSBvYXV0aFNlY3JldEtleSBvcHRpb24gYXQgdGhlIHRpbWVcbiAgICAvLyBBY2NvdW50cy5jb25maWcgaXMgY2FsbGVkLiBXZSBhbHNvIGRlbGliZXJhdGVseSBkb24ndCBzdG9yZSB0aGVcbiAgICAvLyBvYXV0aFNlY3JldEtleSBpbiBBY2NvdW50cy5fb3B0aW9ucy5cbiAgICBpZiAoT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eS5jYWxsKG9wdGlvbnMsICdvYXV0aFNlY3JldEtleScpKSB7XG4gICAgICBpZiAoTWV0ZW9yLmlzQ2xpZW50KSB7XG4gICAgICAgIHRocm93IG5ldyBFcnJvcihcbiAgICAgICAgICAnVGhlIG9hdXRoU2VjcmV0S2V5IG9wdGlvbiBtYXkgb25seSBiZSBzcGVjaWZpZWQgb24gdGhlIHNlcnZlcidcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIGlmICghUGFja2FnZVsnb2F1dGgtZW5jcnlwdGlvbiddKSB7XG4gICAgICAgIHRocm93IG5ldyBFcnJvcihcbiAgICAgICAgICAnVGhlIG9hdXRoLWVuY3J5cHRpb24gcGFja2FnZSBtdXN0IGJlIGxvYWRlZCB0byBzZXQgb2F1dGhTZWNyZXRLZXknXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICBQYWNrYWdlWydvYXV0aC1lbmNyeXB0aW9uJ10uT0F1dGhFbmNyeXB0aW9uLmxvYWRLZXkoXG4gICAgICAgIG9wdGlvbnMub2F1dGhTZWNyZXRLZXlcbiAgICAgICk7XG4gICAgICBvcHRpb25zID0geyAuLi5vcHRpb25zIH07XG4gICAgICBkZWxldGUgb3B0aW9ucy5vYXV0aFNlY3JldEtleTtcbiAgICB9XG5cbiAgICAvLyBWYWxpZGF0ZSBjb25maWcgb3B0aW9ucyBrZXlzXG4gICAgZm9yIChjb25zdCBrZXkgb2YgT2JqZWN0LmtleXMob3B0aW9ucykpIHtcbiAgICAgIGlmICghVkFMSURfQ09ORklHX0tFWVMuaW5jbHVkZXMoa2V5KSkge1xuICAgICAgICBjb25zb2xlLmVycm9yKGBBY2NvdW50cy5jb25maWc6IEludmFsaWQga2V5OiAke2tleX1gKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBzZXQgdmFsdWVzIGluIEFjY291bnRzLl9vcHRpb25zXG4gICAgZm9yIChjb25zdCBrZXkgb2YgVkFMSURfQ09ORklHX0tFWVMpIHtcbiAgICAgIGlmIChrZXkgaW4gb3B0aW9ucykge1xuICAgICAgICBpZiAoa2V5IGluIHRoaXMuX29wdGlvbnMpIHtcbiAgICAgICAgICBpZiAoa2V5ICE9PSAnY29sbGVjdGlvbicgJiYgKE1ldGVvci5pc1Rlc3QgJiYga2V5ICE9PSAnY2xpZW50U3RvcmFnZScpKSB7XG4gICAgICAgICAgICB0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKGBDYW4ndCBzZXQgXFxgJHtrZXl9XFxgIG1vcmUgdGhhbiBvbmNlYCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMuX29wdGlvbnNba2V5XSA9IG9wdGlvbnNba2V5XTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAob3B0aW9ucy5jb2xsZWN0aW9uICYmIG9wdGlvbnMuY29sbGVjdGlvbiAhPT0gdGhpcy51c2Vycy5fbmFtZSAmJiBvcHRpb25zLmNvbGxlY3Rpb24gIT09IHRoaXMudXNlcnMpIHtcbiAgICAgIHRoaXMudXNlcnMgPSB0aGlzLl9pbml0aWFsaXplQ29sbGVjdGlvbihvcHRpb25zKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogQHN1bW1hcnkgUmVnaXN0ZXIgYSBjYWxsYmFjayB0byBiZSBjYWxsZWQgYWZ0ZXIgYSBsb2dpbiBhdHRlbXB0IHN1Y2NlZWRzLlxuICAgKiBAbG9jdXMgQW55d2hlcmVcbiAgICogQHBhcmFtIHtGdW5jdGlvbn0gZnVuYyBUaGUgY2FsbGJhY2sgdG8gYmUgY2FsbGVkIHdoZW4gbG9naW4gaXMgc3VjY2Vzc2Z1bC5cbiAgICogICAgICAgICAgICAgICAgICAgICAgICBUaGUgY2FsbGJhY2sgcmVjZWl2ZXMgYSBzaW5nbGUgb2JqZWN0IHRoYXRcbiAgICogICAgICAgICAgICAgICAgICAgICAgICBob2xkcyBsb2dpbiBkZXRhaWxzLiBUaGlzIG9iamVjdCBjb250YWlucyB0aGUgbG9naW5cbiAgICogICAgICAgICAgICAgICAgICAgICAgICByZXN1bHQgdHlwZSAocGFzc3dvcmQsIHJlc3VtZSwgZXRjLikgb24gYm90aCB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICAgICBjbGllbnQgYW5kIHNlcnZlci4gYG9uTG9naW5gIGNhbGxiYWNrcyByZWdpc3RlcmVkXG4gICAqICAgICAgICAgICAgICAgICAgICAgICAgb24gdGhlIHNlcnZlciBhbHNvIHJlY2VpdmUgZXh0cmEgZGF0YSwgc3VjaFxuICAgKiAgICAgICAgICAgICAgICAgICAgICAgIGFzIHVzZXIgZGV0YWlscywgY29ubmVjdGlvbiBpbmZvcm1hdGlvbiwgZXRjLlxuICAgKi9cbiAgb25Mb2dpbihmdW5jKSB7XG4gICAgbGV0IHJldCA9IHRoaXMuX29uTG9naW5Ib29rLnJlZ2lzdGVyKGZ1bmMpO1xuICAgIC8vIGNhbGwgdGhlIGp1c3QgcmVnaXN0ZXJlZCBjYWxsYmFjayBpZiBhbHJlYWR5IGxvZ2dlZCBpblxuICAgIHRoaXMuX3N0YXJ0dXBDYWxsYmFjayhyZXQuY2FsbGJhY2spO1xuICAgIHJldHVybiByZXQ7XG4gIH1cblxuICAvKipcbiAgICogQHN1bW1hcnkgUmVnaXN0ZXIgYSBjYWxsYmFjayB0byBiZSBjYWxsZWQgYWZ0ZXIgYSBsb2dpbiBhdHRlbXB0IGZhaWxzLlxuICAgKiBAbG9jdXMgQW55d2hlcmVcbiAgICogQHBhcmFtIHtGdW5jdGlvbn0gZnVuYyBUaGUgY2FsbGJhY2sgdG8gYmUgY2FsbGVkIGFmdGVyIHRoZSBsb2dpbiBoYXMgZmFpbGVkLlxuICAgKi9cbiAgb25Mb2dpbkZhaWx1cmUoZnVuYykge1xuICAgIHJldHVybiB0aGlzLl9vbkxvZ2luRmFpbHVyZUhvb2sucmVnaXN0ZXIoZnVuYyk7XG4gIH1cblxuICAvKipcbiAgICogQHN1bW1hcnkgUmVnaXN0ZXIgYSBjYWxsYmFjayB0byBiZSBjYWxsZWQgYWZ0ZXIgYSBsb2dvdXQgYXR0ZW1wdCBzdWNjZWVkcy5cbiAgICogQGxvY3VzIEFueXdoZXJlXG4gICAqIEBwYXJhbSB7RnVuY3Rpb259IGZ1bmMgVGhlIGNhbGxiYWNrIHRvIGJlIGNhbGxlZCB3aGVuIGxvZ291dCBpcyBzdWNjZXNzZnVsLlxuICAgKi9cbiAgb25Mb2dvdXQoZnVuYykge1xuICAgIHJldHVybiB0aGlzLl9vbkxvZ291dEhvb2sucmVnaXN0ZXIoZnVuYyk7XG4gIH1cblxuICBfaW5pdENvbm5lY3Rpb24ob3B0aW9ucykge1xuICAgIGlmICghTWV0ZW9yLmlzQ2xpZW50KSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gVGhlIGNvbm5lY3Rpb24gdXNlZCBieSB0aGUgQWNjb3VudHMgc3lzdGVtLiBUaGlzIGlzIHRoZSBjb25uZWN0aW9uXG4gICAgLy8gdGhhdCB3aWxsIGdldCBsb2dnZWQgaW4gYnkgTWV0ZW9yLmxvZ2luKCksIGFuZCB0aGlzIGlzIHRoZVxuICAgIC8vIGNvbm5lY3Rpb24gd2hvc2UgbG9naW4gc3RhdGUgd2lsbCBiZSByZWZsZWN0ZWQgYnkgTWV0ZW9yLnVzZXJJZCgpLlxuICAgIC8vXG4gICAgLy8gSXQgd291bGQgYmUgbXVjaCBwcmVmZXJhYmxlIGZvciB0aGlzIHRvIGJlIGluIGFjY291bnRzX2NsaWVudC5qcyxcbiAgICAvLyBidXQgaXQgaGFzIHRvIGJlIGhlcmUgYmVjYXVzZSBpdCdzIG5lZWRlZCB0byBjcmVhdGUgdGhlXG4gICAgLy8gTWV0ZW9yLnVzZXJzIGNvbGxlY3Rpb24uXG4gICAgaWYgKG9wdGlvbnMuY29ubmVjdGlvbikge1xuICAgICAgdGhpcy5jb25uZWN0aW9uID0gb3B0aW9ucy5jb25uZWN0aW9uO1xuICAgIH0gZWxzZSBpZiAob3B0aW9ucy5kZHBVcmwpIHtcbiAgICAgIHRoaXMuY29ubmVjdGlvbiA9IEREUC5jb25uZWN0KG9wdGlvbnMuZGRwVXJsKTtcbiAgICB9IGVsc2UgaWYgKFxuICAgICAgdHlwZW9mIF9fbWV0ZW9yX3J1bnRpbWVfY29uZmlnX18gIT09ICd1bmRlZmluZWQnICYmXG4gICAgICBfX21ldGVvcl9ydW50aW1lX2NvbmZpZ19fLkFDQ09VTlRTX0NPTk5FQ1RJT05fVVJMXG4gICAgKSB7XG4gICAgICAvLyBUZW1wb3JhcnksIGludGVybmFsIGhvb2sgdG8gYWxsb3cgdGhlIHNlcnZlciB0byBwb2ludCB0aGUgY2xpZW50XG4gICAgICAvLyB0byBhIGRpZmZlcmVudCBhdXRoZW50aWNhdGlvbiBzZXJ2ZXIuIFRoaXMgaXMgZm9yIGEgdmVyeVxuICAgICAgLy8gcGFydGljdWxhciB1c2UgY2FzZSB0aGF0IGNvbWVzIHVwIHdoZW4gaW1wbGVtZW50aW5nIGEgb2F1dGhcbiAgICAgIC8vIHNlcnZlci4gVW5zdXBwb3J0ZWQgYW5kIG1heSBnbyBhd2F5IGF0IGFueSBwb2ludCBpbiB0aW1lLlxuICAgICAgLy9cbiAgICAgIC8vIFdlIHdpbGwgZXZlbnR1YWxseSBwcm92aWRlIGEgZ2VuZXJhbCB3YXkgdG8gdXNlIGFjY291bnQtYmFzZVxuICAgICAgLy8gYWdhaW5zdCBhbnkgRERQIGNvbm5lY3Rpb24sIG5vdCBqdXN0IG9uZSBzcGVjaWFsIG9uZS5cbiAgICAgIHRoaXMuY29ubmVjdGlvbiA9IEREUC5jb25uZWN0KFxuICAgICAgICBfX21ldGVvcl9ydW50aW1lX2NvbmZpZ19fLkFDQ09VTlRTX0NPTk5FQ1RJT05fVVJMXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbm5lY3Rpb24gPSBNZXRlb3IuY29ubmVjdGlvbjtcbiAgICB9XG4gIH1cblxuICBfZ2V0VG9rZW5MaWZldGltZU1zKCkge1xuICAgIC8vIFdoZW4gbG9naW5FeHBpcmF0aW9uSW5EYXlzIGlzIHNldCB0byBudWxsLCB3ZSdsbCB1c2UgYSByZWFsbHkgaGlnaFxuICAgIC8vIG51bWJlciBvZiBkYXlzIChMT0dJTl9VTkVYUElSQUJMRV9UT0tFTl9EQVlTKSB0byBzaW11bGF0ZSBhblxuICAgIC8vIHVuZXhwaXJpbmcgdG9rZW4uXG4gICAgY29uc3QgbG9naW5FeHBpcmF0aW9uSW5EYXlzID1cbiAgICAgIHRoaXMuX29wdGlvbnMubG9naW5FeHBpcmF0aW9uSW5EYXlzID09PSBudWxsXG4gICAgICAgID8gTE9HSU5fVU5FWFBJUklOR19UT0tFTl9EQVlTXG4gICAgICAgIDogdGhpcy5fb3B0aW9ucy5sb2dpbkV4cGlyYXRpb25JbkRheXM7XG4gICAgcmV0dXJuIChcbiAgICAgIHRoaXMuX29wdGlvbnMubG9naW5FeHBpcmF0aW9uIHx8XG4gICAgICAobG9naW5FeHBpcmF0aW9uSW5EYXlzIHx8IERFRkFVTFRfTE9HSU5fRVhQSVJBVElPTl9EQVlTKSAqIDg2NDAwMDAwXG4gICAgKTtcbiAgfVxuXG4gIF9nZXRQYXNzd29yZFJlc2V0VG9rZW5MaWZldGltZU1zKCkge1xuICAgIHJldHVybiAoXG4gICAgICB0aGlzLl9vcHRpb25zLnBhc3N3b3JkUmVzZXRUb2tlbkV4cGlyYXRpb24gfHxcbiAgICAgICh0aGlzLl9vcHRpb25zLnBhc3N3b3JkUmVzZXRUb2tlbkV4cGlyYXRpb25JbkRheXMgfHxcbiAgICAgICAgREVGQVVMVF9QQVNTV09SRF9SRVNFVF9UT0tFTl9FWFBJUkFUSU9OX0RBWVMpICogODY0MDAwMDBcbiAgICApO1xuICB9XG5cbiAgX2dldFBhc3N3b3JkRW5yb2xsVG9rZW5MaWZldGltZU1zKCkge1xuICAgIHJldHVybiAoXG4gICAgICB0aGlzLl9vcHRpb25zLnBhc3N3b3JkRW5yb2xsVG9rZW5FeHBpcmF0aW9uIHx8XG4gICAgICAodGhpcy5fb3B0aW9ucy5wYXNzd29yZEVucm9sbFRva2VuRXhwaXJhdGlvbkluRGF5cyB8fFxuICAgICAgICBERUZBVUxUX1BBU1NXT1JEX0VOUk9MTF9UT0tFTl9FWFBJUkFUSU9OX0RBWVMpICogODY0MDAwMDBcbiAgICApO1xuICB9XG5cbiAgX3Rva2VuRXhwaXJhdGlvbih3aGVuKSB7XG4gICAgLy8gV2UgcGFzcyB3aGVuIHRocm91Z2ggdGhlIERhdGUgY29uc3RydWN0b3IgZm9yIGJhY2t3YXJkcyBjb21wYXRpYmlsaXR5O1xuICAgIC8vIGB3aGVuYCB1c2VkIHRvIGJlIGEgbnVtYmVyLlxuICAgIHJldHVybiBuZXcgRGF0ZShuZXcgRGF0ZSh3aGVuKS5nZXRUaW1lKCkgKyB0aGlzLl9nZXRUb2tlbkxpZmV0aW1lTXMoKSk7XG4gIH1cblxuICBfdG9rZW5FeHBpcmVzU29vbih3aGVuKSB7XG4gICAgbGV0IG1pbkxpZmV0aW1lTXMgPSAwLjEgKiB0aGlzLl9nZXRUb2tlbkxpZmV0aW1lTXMoKTtcbiAgICBjb25zdCBtaW5MaWZldGltZUNhcE1zID0gTUlOX1RPS0VOX0xJRkVUSU1FX0NBUF9TRUNTICogMTAwMDtcbiAgICBpZiAobWluTGlmZXRpbWVNcyA+IG1pbkxpZmV0aW1lQ2FwTXMpIHtcbiAgICAgIG1pbkxpZmV0aW1lTXMgPSBtaW5MaWZldGltZUNhcE1zO1xuICAgIH1cbiAgICByZXR1cm4gbmV3IERhdGUoKSA+IG5ldyBEYXRlKHdoZW4pIC0gbWluTGlmZXRpbWVNcztcbiAgfVxuXG4gIC8vIE5vLW9wIG9uIHRoZSBzZXJ2ZXIsIG92ZXJyaWRkZW4gb24gdGhlIGNsaWVudC5cbiAgX3N0YXJ0dXBDYWxsYmFjayhjYWxsYmFjaykge31cbn1cblxuLy8gTm90ZSB0aGF0IEFjY291bnRzIGlzIGRlZmluZWQgc2VwYXJhdGVseSBpbiBhY2NvdW50c19jbGllbnQuanMgYW5kXG4vLyBhY2NvdW50c19zZXJ2ZXIuanMuXG5cbi8qKlxuICogQHN1bW1hcnkgR2V0IHRoZSBjdXJyZW50IHVzZXIgaWQsIG9yIGBudWxsYCBpZiBubyB1c2VyIGlzIGxvZ2dlZCBpbi4gQSByZWFjdGl2ZSBkYXRhIHNvdXJjZS5cbiAqIEBsb2N1cyBBbnl3aGVyZVxuICogQGltcG9ydEZyb21QYWNrYWdlIG1ldGVvclxuICovXG5NZXRlb3IudXNlcklkID0gKCkgPT4gQWNjb3VudHMudXNlcklkKCk7XG5cbi8qKlxuICogQHN1bW1hcnkgR2V0IHRoZSBjdXJyZW50IHVzZXIgcmVjb3JkLCBvciBgbnVsbGAgaWYgbm8gdXNlciBpcyBsb2dnZWQgaW4uIEEgcmVhY3RpdmUgZGF0YSBzb3VyY2UuXG4gKiBAbG9jdXMgQW55d2hlcmVcbiAqIEBpbXBvcnRGcm9tUGFja2FnZSBtZXRlb3JcbiAqIEBwYXJhbSB7T2JqZWN0fSBbb3B0aW9uc11cbiAqIEBwYXJhbSB7TW9uZ29GaWVsZFNwZWNpZmllcn0gb3B0aW9ucy5maWVsZHMgRGljdGlvbmFyeSBvZiBmaWVsZHMgdG8gcmV0dXJuIG9yIGV4Y2x1ZGUuXG4gKi9cbk1ldGVvci51c2VyID0gb3B0aW9ucyA9PiBBY2NvdW50cy51c2VyKG9wdGlvbnMpO1xuXG4vKipcbiAqIEBzdW1tYXJ5IEdldCB0aGUgY3VycmVudCB1c2VyIHJlY29yZCwgb3IgYG51bGxgIGlmIG5vIHVzZXIgaXMgbG9nZ2VkIGluLiBBIHJlYWN0aXZlIGRhdGEgc291cmNlLlxuICogQGxvY3VzIEFueXdoZXJlXG4gKiBAaW1wb3J0RnJvbVBhY2thZ2UgbWV0ZW9yXG4gKiBAcGFyYW0ge09iamVjdH0gW29wdGlvbnNdXG4gKiBAcGFyYW0ge01vbmdvRmllbGRTcGVjaWZpZXJ9IG9wdGlvbnMuZmllbGRzIERpY3Rpb25hcnkgb2YgZmllbGRzIHRvIHJldHVybiBvciBleGNsdWRlLlxuICovXG5NZXRlb3IudXNlckFzeW5jID0gb3B0aW9ucyA9PiBBY2NvdW50cy51c2VyQXN5bmMob3B0aW9ucyk7XG5cbi8vIGhvdyBsb25nIChpbiBkYXlzKSB1bnRpbCBhIGxvZ2luIHRva2VuIGV4cGlyZXNcbmNvbnN0IERFRkFVTFRfTE9HSU5fRVhQSVJBVElPTl9EQVlTID0gOTA7XG4vLyBob3cgbG9uZyAoaW4gZGF5cykgdW50aWwgcmVzZXQgcGFzc3dvcmQgdG9rZW4gZXhwaXJlc1xuY29uc3QgREVGQVVMVF9QQVNTV09SRF9SRVNFVF9UT0tFTl9FWFBJUkFUSU9OX0RBWVMgPSAzO1xuLy8gaG93IGxvbmcgKGluIGRheXMpIHVudGlsIGVucm9sIHBhc3N3b3JkIHRva2VuIGV4cGlyZXNcbmNvbnN0IERFRkFVTFRfUEFTU1dPUkRfRU5ST0xMX1RPS0VOX0VYUElSQVRJT05fREFZUyA9IDMwO1xuLy8gQ2xpZW50cyBkb24ndCB0cnkgdG8gYXV0by1sb2dpbiB3aXRoIGEgdG9rZW4gdGhhdCBpcyBnb2luZyB0byBleHBpcmUgd2l0aGluXG4vLyAuMSAqIERFRkFVTFRfTE9HSU5fRVhQSVJBVElPTl9EQVlTLCBjYXBwZWQgYXQgTUlOX1RPS0VOX0xJRkVUSU1FX0NBUF9TRUNTLlxuLy8gVHJpZXMgdG8gYXZvaWQgYWJydXB0IGRpc2Nvbm5lY3RzIGZyb20gZXhwaXJpbmcgdG9rZW5zLlxuY29uc3QgTUlOX1RPS0VOX0xJRkVUSU1FX0NBUF9TRUNTID0gMzYwMDsgLy8gb25lIGhvdXJcbi8vIGhvdyBvZnRlbiAoaW4gbWlsbGlzZWNvbmRzKSB3ZSBjaGVjayBmb3IgZXhwaXJlZCB0b2tlbnNcbmV4cG9ydCBjb25zdCBFWFBJUkVfVE9LRU5TX0lOVEVSVkFMX01TID0gNjAwICogMTAwMDsgLy8gMTAgbWludXRlc1xuLy8gQSBsYXJnZSBudW1iZXIgb2YgZXhwaXJhdGlvbiBkYXlzIChhcHByb3hpbWF0ZWx5IDEwMCB5ZWFycyB3b3J0aCkgdGhhdCBpc1xuLy8gdXNlZCB3aGVuIGNyZWF0aW5nIHVuZXhwaXJpbmcgdG9rZW5zLlxuY29uc3QgTE9HSU5fVU5FWFBJUklOR19UT0tFTl9EQVlTID0gMzY1ICogMTAwO1xuIiwiaW1wb3J0IGNyeXB0byBmcm9tICdjcnlwdG8nO1xuaW1wb3J0IHsgTWV0ZW9yIH0gZnJvbSAnbWV0ZW9yL21ldGVvcidcbmltcG9ydCB7IGNoZWNrLCBNYXRjaCB9IGZyb20gJ21ldGVvci9jaGVjayc7XG5pbXBvcnQge1xuICBBY2NvdW50c0NvbW1vbixcbiAgRVhQSVJFX1RPS0VOU19JTlRFUlZBTF9NUyxcbn0gZnJvbSAnLi9hY2NvdW50c19jb21tb24uanMnO1xuaW1wb3J0IHsgVVJMIH0gZnJvbSAnbWV0ZW9yL3VybCc7XG5cbmNvbnN0IGhhc093biA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHk7XG5cbi8qKlxuICogQHN1bW1hcnkgQ29uc3RydWN0b3IgZm9yIHRoZSBgQWNjb3VudHNgIG5hbWVzcGFjZSBvbiB0aGUgc2VydmVyLlxuICogQGxvY3VzIFNlcnZlclxuICogQGNsYXNzIEFjY291bnRzU2VydmVyXG4gKiBAZXh0ZW5kcyBBY2NvdW50c0NvbW1vblxuICogQGluc3RhbmNlbmFtZSBhY2NvdW50c1NlcnZlclxuICogQHBhcmFtIHtPYmplY3R9IHNlcnZlciBBIHNlcnZlciBvYmplY3Qgc3VjaCBhcyBgTWV0ZW9yLnNlcnZlcmAuXG4gKi9cbmV4cG9ydCBjbGFzcyBBY2NvdW50c1NlcnZlciBleHRlbmRzIEFjY291bnRzQ29tbW9uIHtcbiAgLy8gTm90ZSB0aGF0IHRoaXMgY29uc3RydWN0b3IgaXMgbGVzcyBsaWtlbHkgdG8gYmUgaW5zdGFudGlhdGVkIG11bHRpcGxlXG4gIC8vIHRpbWVzIHRoYW4gdGhlIGBBY2NvdW50c0NsaWVudGAgY29uc3RydWN0b3IsIGJlY2F1c2UgYSBzaW5nbGUgc2VydmVyXG4gIC8vIGNhbiBwcm92aWRlIG9ubHkgb25lIHNldCBvZiBtZXRob2RzLlxuICBjb25zdHJ1Y3RvcihzZXJ2ZXIsIG9wdGlvbnMpIHtcbiAgICBzdXBlcihvcHRpb25zIHx8IHt9KTtcblxuICAgIHRoaXMuX3NlcnZlciA9IHNlcnZlciB8fCBNZXRlb3Iuc2VydmVyO1xuICAgIC8vIFNldCB1cCB0aGUgc2VydmVyJ3MgbWV0aG9kcywgYXMgaWYgYnkgY2FsbGluZyBNZXRlb3IubWV0aG9kcy5cbiAgICB0aGlzLl9pbml0U2VydmVyTWV0aG9kcygpO1xuXG4gICAgdGhpcy5faW5pdEFjY291bnREYXRhSG9va3MoKTtcblxuICAgIC8vIElmIGF1dG9wdWJsaXNoIGlzIG9uLCBwdWJsaXNoIHRoZXNlIHVzZXIgZmllbGRzLiBMb2dpbiBzZXJ2aWNlXG4gICAgLy8gcGFja2FnZXMgKGVnIGFjY291bnRzLWdvb2dsZSkgYWRkIHRvIHRoZXNlIGJ5IGNhbGxpbmdcbiAgICAvLyBhZGRBdXRvcHVibGlzaEZpZWxkcy4gIE5vdGFibHksIHRoaXMgaXNuJ3QgaW1wbGVtZW50ZWQgd2l0aCBtdWx0aXBsZVxuICAgIC8vIHB1Ymxpc2hlcyBzaW5jZSBERFAgb25seSBtZXJnZXMgb25seSBhY3Jvc3MgdG9wLWxldmVsIGZpZWxkcywgbm90XG4gICAgLy8gc3ViZmllbGRzIChzdWNoIGFzICdzZXJ2aWNlcy5mYWNlYm9vay5hY2Nlc3NUb2tlbicpXG4gICAgdGhpcy5fYXV0b3B1Ymxpc2hGaWVsZHMgPSB7XG4gICAgICBsb2dnZWRJblVzZXI6IFsncHJvZmlsZScsICd1c2VybmFtZScsICdlbWFpbHMnXSxcbiAgICAgIG90aGVyVXNlcnM6IFsncHJvZmlsZScsICd1c2VybmFtZSddXG4gICAgfTtcblxuICAgIC8vIHVzZSBvYmplY3QgdG8ga2VlcCB0aGUgcmVmZXJlbmNlIHdoZW4gdXNlZCBpbiBmdW5jdGlvbnNcbiAgICAvLyB3aGVyZSBfZGVmYXVsdFB1Ymxpc2hGaWVsZHMgaXMgZGVzdHJ1Y3R1cmVkIGludG8gbGV4aWNhbCBzY29wZVxuICAgIC8vIGZvciBwdWJsaXNoIGNhbGxiYWNrcyB0aGF0IG5lZWQgYHRoaXNgXG4gICAgdGhpcy5fZGVmYXVsdFB1Ymxpc2hGaWVsZHMgPSB7XG4gICAgICBwcm9qZWN0aW9uOiB7XG4gICAgICAgIHByb2ZpbGU6IDEsXG4gICAgICAgIHVzZXJuYW1lOiAxLFxuICAgICAgICBlbWFpbHM6IDEsXG4gICAgICB9XG4gICAgfTtcblxuICAgIHRoaXMuX2luaXRTZXJ2ZXJQdWJsaWNhdGlvbnMoKTtcblxuICAgIC8vIGNvbm5lY3Rpb25JZCAtPiB7Y29ubmVjdGlvbiwgbG9naW5Ub2tlbn1cbiAgICB0aGlzLl9hY2NvdW50RGF0YSA9IHt9O1xuXG4gICAgLy8gY29ubmVjdGlvbiBpZCAtPiBvYnNlcnZlIGhhbmRsZSBmb3IgdGhlIGxvZ2luIHRva2VuIHRoYXQgdGhpcyBjb25uZWN0aW9uIGlzXG4gICAgLy8gY3VycmVudGx5IGFzc29jaWF0ZWQgd2l0aCwgb3IgYSBudW1iZXIuIFRoZSBudW1iZXIgaW5kaWNhdGVzIHRoYXQgd2UgYXJlIGluXG4gICAgLy8gdGhlIHByb2Nlc3Mgb2Ygc2V0dGluZyB1cCB0aGUgb2JzZXJ2ZSAodXNpbmcgYSBudW1iZXIgaW5zdGVhZCBvZiBhIHNpbmdsZVxuICAgIC8vIHNlbnRpbmVsIGFsbG93cyBtdWx0aXBsZSBhdHRlbXB0cyB0byBzZXQgdXAgdGhlIG9ic2VydmUgdG8gaWRlbnRpZnkgd2hpY2hcbiAgICAvLyBvbmUgd2FzIHRoZWlycykuXG4gICAgdGhpcy5fdXNlck9ic2VydmVzRm9yQ29ubmVjdGlvbnMgPSB7fTtcbiAgICB0aGlzLl9uZXh0VXNlck9ic2VydmVOdW1iZXIgPSAxOyAgLy8gZm9yIHRoZSBudW1iZXIgZGVzY3JpYmVkIGFib3ZlLlxuXG4gICAgLy8gbGlzdCBvZiBhbGwgcmVnaXN0ZXJlZCBoYW5kbGVycy5cbiAgICB0aGlzLl9sb2dpbkhhbmRsZXJzID0gW107XG4gICAgc2V0dXBEZWZhdWx0TG9naW5IYW5kbGVycyh0aGlzKTtcbiAgICBzZXRFeHBpcmVUb2tlbnNJbnRlcnZhbCh0aGlzKTtcblxuICAgIHRoaXMuX3ZhbGlkYXRlTG9naW5Ib29rID0gbmV3IEhvb2soeyBiaW5kRW52aXJvbm1lbnQ6IGZhbHNlIH0pO1xuICAgIHRoaXMuX3ZhbGlkYXRlTmV3VXNlckhvb2tzID0gW1xuICAgICAgZGVmYXVsdFZhbGlkYXRlTmV3VXNlckhvb2suYmluZCh0aGlzKVxuICAgIF07XG5cbiAgICB0aGlzLl9kZWxldGVTYXZlZFRva2Vuc0ZvckFsbFVzZXJzT25TdGFydHVwKCk7XG5cbiAgICB0aGlzLl9za2lwQ2FzZUluc2Vuc2l0aXZlQ2hlY2tzRm9yVGVzdCA9IHt9O1xuXG4gICAgLy8gSGVscGVyIGZ1bmN0aW9uIHRvIHJlc29sdmUgcHJvbWlzZXMgaWYgbmVlZGVkXG4gICAgdGhpcy5fcmVzb2x2ZVByb21pc2UgPSBhc3luYyAodmFsdWUpID0+IHtcbiAgICAgIHJldHVybiBNZXRlb3IuX2lzUHJvbWlzZSh2YWx1ZSkgPyBhd2FpdCB2YWx1ZSA6IHZhbHVlO1xuICAgIH07XG5cbiAgICAvKipcbiAgICAgKiBAc3VtbWFyeSBPYmplY3QgY29udGFpbmluZyBmdW5jdGlvbnMgdGhhdCBnZW5lcmF0ZSBVUkxzIGZvciBhY2NvdW50LXJlbGF0ZWQgZW1haWxzLlxuICAgICAqIE92ZXJyaWRlIHRoZXNlIHRvIGN1c3RvbWl6ZSBVUkxzIGluIGVtYWlscyBzZW50IGJ5XG4gICAgICogW2BBY2NvdW50cy5zZW5kUmVzZXRQYXNzd29yZEVtYWlsYF0oI0FjY291bnRzLXNlbmRSZXNldFBhc3N3b3JkRW1haWwpLFxuICAgICAqIFtgQWNjb3VudHMuc2VuZEVucm9sbG1lbnRFbWFpbGBdKCNBY2NvdW50cy1zZW5kRW5yb2xsbWVudEVtYWlsKSwgYW5kXG4gICAgICogW2BBY2NvdW50cy5zZW5kVmVyaWZpY2F0aW9uRW1haWxgXSgjQWNjb3VudHMtc2VuZFZlcmlmaWNhdGlvbkVtYWlsKS5cbiAgICAgKlxuICAgICAqIEJ5IGRlZmF1bHQsIFVSTHMgdXNlIGhhc2ggZnJhZ21lbnRzIChlLmcuLCBgIy9yZXNldC1wYXNzd29yZC86dG9rZW5gKSBmb3Igc2VjdXJpdHk6XG4gICAgICogaGFzaCBmcmFnbWVudHMgYXJlIG5vdCBzZW50IHRvIHRoZSBzZXJ2ZXIgaW4gSFRUUCByZXF1ZXN0cywgcHJldmVudGluZyB0b2tlbnMgZnJvbVxuICAgICAqIGFwcGVhcmluZyBpbiBzZXJ2ZXIgbG9ncyBvciByZWZlcnJlciBoZWFkZXJzLlxuICAgICAqIEBsb2N1cyBTZXJ2ZXJcbiAgICAgKiBAbWVtYmVyb2YgQWNjb3VudHNcbiAgICAgKiBAbmFtZSB1cmxzXG4gICAgICogQHR5cGUge09iamVjdH1cbiAgICAgKiBAcHJvcGVydHkge0Z1bmN0aW9ufSByZXNldFBhc3N3b3JkIC0gYCh0b2tlbiwgZXh0cmFQYXJhbXMpID0+IHN0cmluZ2AgLSBHZW5lcmF0ZXMgcGFzc3dvcmQgcmVzZXQgVVJMLlxuICAgICAqIEBwcm9wZXJ0eSB7RnVuY3Rpb259IHZlcmlmeUVtYWlsIC0gYCh0b2tlbiwgZXh0cmFQYXJhbXMpID0+IHN0cmluZ2AgLSBHZW5lcmF0ZXMgZW1haWwgdmVyaWZpY2F0aW9uIFVSTC5cbiAgICAgKiBAcHJvcGVydHkge0Z1bmN0aW9ufSBlbnJvbGxBY2NvdW50IC0gYCh0b2tlbiwgZXh0cmFQYXJhbXMpID0+IHN0cmluZ2AgLSBHZW5lcmF0ZXMgYWNjb3VudCBlbnJvbGxtZW50IFVSTC5cbiAgICAgKiBAcHJvcGVydHkge0Z1bmN0aW9ufSBsb2dpblRva2VuIC0gYChzZWxlY3RvciwgdG9rZW4sIGV4dHJhUGFyYW1zKSA9PiBzdHJpbmdgIC0gR2VuZXJhdGVzIGxvZ2luIHRva2VuIFVSTC5cbiAgICAgKi9cbiAgICB0aGlzLnVybHMgPSB7XG4gICAgICByZXNldFBhc3N3b3JkOiAodG9rZW4sIGV4dHJhUGFyYW1zKSA9PiB0aGlzLmJ1aWxkRW1haWxVcmwoYCMvcmVzZXQtcGFzc3dvcmQvJHt0b2tlbn1gLCBleHRyYVBhcmFtcyksXG4gICAgICB2ZXJpZnlFbWFpbDogKHRva2VuLCBleHRyYVBhcmFtcykgPT4gdGhpcy5idWlsZEVtYWlsVXJsKGAjL3ZlcmlmeS1lbWFpbC8ke3Rva2VufWAsIGV4dHJhUGFyYW1zKSxcbiAgICAgIGxvZ2luVG9rZW46IChzZWxlY3RvciwgdG9rZW4sIGV4dHJhUGFyYW1zKSA9PlxuICAgICAgICB0aGlzLmJ1aWxkRW1haWxVcmwoYC8/bG9naW5Ub2tlbj0ke3Rva2VufSZzZWxlY3Rvcj0ke3NlbGVjdG9yfWAsIGV4dHJhUGFyYW1zKSxcbiAgICAgIGVucm9sbEFjY291bnQ6ICh0b2tlbiwgZXh0cmFQYXJhbXMpID0+IHRoaXMuYnVpbGRFbWFpbFVybChgIy9lbnJvbGwtYWNjb3VudC8ke3Rva2VufWAsIGV4dHJhUGFyYW1zKSxcbiAgICB9O1xuXG4gICAgdGhpcy5hZGREZWZhdWx0UmF0ZUxpbWl0KCk7XG5cbiAgICAvKipcbiAgICAgKiBAc3VtbWFyeSBCdWlsZHMgYSBVUkwgZm9yIGFjY291bnQtcmVsYXRlZCBlbWFpbHMgYnkgY29tYmluaW5nIHRoZSBhcHAnc1xuICAgICAqIHJvb3QgVVJMIHdpdGggYSBwYXRoIGFuZCBvcHRpb25hbCBleHRyYSBwYXJhbWV0ZXJzLlxuICAgICAqIEBsb2N1cyBTZXJ2ZXJcbiAgICAgKiBAbWVtYmVyb2YgQWNjb3VudHNcbiAgICAgKiBAbmFtZSBidWlsZEVtYWlsVXJsXG4gICAgICogQHBhcmFtIHtTdHJpbmd9IHBhdGggLSBUaGUgcGF0aCB0byBhcHBlbmQgdG8gdGhlIHJvb3QgVVJMIChlLmcuLCBgIy9yZXNldC1wYXNzd29yZC9UT0tFTmApLlxuICAgICAqIEBwYXJhbSB7T2JqZWN0fSBbZXh0cmFQYXJhbXM9e31dIC0gQWRkaXRpb25hbCBxdWVyeSBwYXJhbWV0ZXJzIHRvIGluY2x1ZGUgaW4gdGhlIFVSTC5cbiAgICAgKiBAcmV0dXJucyB7U3RyaW5nfSBUaGUgY29tcGxldGUgVVJMLlxuICAgICAqL1xuICAgIHRoaXMuYnVpbGRFbWFpbFVybCA9IChwYXRoLCBleHRyYVBhcmFtcyA9IHt9KSA9PiB7XG4gICAgICBjb25zdCB1cmwgPSBuZXcgVVJMKE1ldGVvci5hYnNvbHV0ZVVybChwYXRoKSk7XG4gICAgICBjb25zdCBwYXJhbXMgPSBPYmplY3QuZW50cmllcyhleHRyYVBhcmFtcyk7XG4gICAgICBpZiAocGFyYW1zLmxlbmd0aCA+IDApIHtcbiAgICAgICAgLy8gQWRkIGFkZGl0aW9uYWwgcGFyYW1ldGVycyB0byB0aGUgdXJsXG4gICAgICAgIGZvciAoY29uc3QgW2tleSwgdmFsdWVdIG9mIHBhcmFtcykge1xuICAgICAgICAgIHVybC5zZWFyY2hQYXJhbXMuYXBwZW5kKGtleSwgdmFsdWUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm4gdXJsLnRvU3RyaW5nKCk7XG4gICAgfTtcbiAgfVxuXG4gIC8vL1xuICAvLy8gQ1VSUkVOVCBVU0VSXG4gIC8vL1xuXG4gIC8vIEBvdmVycmlkZSBvZiBcImFic3RyYWN0XCIgbm9uLWltcGxlbWVudGF0aW9uIGluIGFjY291bnRzX2NvbW1vbi5qc1xuICB1c2VySWQoKSB7XG4gICAgLy8gVGhpcyBmdW5jdGlvbiBvbmx5IHdvcmtzIGlmIGNhbGxlZCBpbnNpZGUgYSBtZXRob2Qgb3IgYSBwdWJpY2F0aW9uLlxuICAgIC8vIFVzaW5nIGFueSBvZiB0aGUgaW5mb3JtYXRpb24gZnJvbSBNZXRlb3IudXNlcigpIGluIGEgbWV0aG9kIG9yXG4gICAgLy8gcHVibGlzaCBmdW5jdGlvbiB3aWxsIGFsd2F5cyB1c2UgdGhlIHZhbHVlIGZyb20gd2hlbiB0aGUgZnVuY3Rpb24gZmlyc3RcbiAgICAvLyBydW5zLiBUaGlzIGlzIGxpa2VseSBub3Qgd2hhdCB0aGUgdXNlciBleHBlY3RzLiBUaGUgd2F5IHRvIG1ha2UgdGhpcyB3b3JrXG4gICAgLy8gaW4gYSBtZXRob2Qgb3IgcHVibGlzaCBmdW5jdGlvbiBpcyB0byBkbyBNZXRlb3IuZmluZCh0aGlzLnVzZXJJZCkub2JzZXJ2ZVxuICAgIC8vIGFuZCByZWNvbXB1dGUgd2hlbiB0aGUgdXNlciByZWNvcmQgY2hhbmdlcy5cbiAgICBjb25zdCBjdXJyZW50SW52b2NhdGlvbiA9IEREUC5fQ3VycmVudE1ldGhvZEludm9jYXRpb24uZ2V0KCkgfHwgRERQLl9DdXJyZW50UHVibGljYXRpb25JbnZvY2F0aW9uLmdldCgpO1xuICAgIGlmICghY3VycmVudEludm9jYXRpb24pXG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJNZXRlb3IudXNlcklkIGNhbiBvbmx5IGJlIGludm9rZWQgaW4gbWV0aG9kIGNhbGxzIG9yIHB1YmxpY2F0aW9ucy5cIik7XG4gICAgcmV0dXJuIGN1cnJlbnRJbnZvY2F0aW9uLnVzZXJJZDtcbiAgfVxuXG4gIGFzeW5jIGluaXQoKSB7XG4gICAgYXdhaXQgc2V0dXBVc2Vyc0NvbGxlY3Rpb24odGhpcy51c2Vycyk7XG4gIH1cblxuICAvLy9cbiAgLy8vIExPR0lOIEhPT0tTXG4gIC8vL1xuXG4gIC8qKlxuICAgKiBAc3VtbWFyeSBWYWxpZGF0ZSBsb2dpbiBhdHRlbXB0cy5cbiAgICogQGxvY3VzIFNlcnZlclxuICAgKiBAcGFyYW0ge0Z1bmN0aW9ufSBmdW5jIENhbGxlZCB3aGVuZXZlciBhIGxvZ2luIGlzIGF0dGVtcHRlZCAoZWl0aGVyIHN1Y2Nlc3NmdWwgb3IgdW5zdWNjZXNzZnVsKS4gIEEgbG9naW4gY2FuIGJlIGFib3J0ZWQgYnkgcmV0dXJuaW5nIGEgZmFsc3kgdmFsdWUgb3IgdGhyb3dpbmcgYW4gZXhjZXB0aW9uLlxuICAgKi9cbiAgdmFsaWRhdGVMb2dpbkF0dGVtcHQoZnVuYykge1xuICAgIC8vIEV4Y2VwdGlvbnMgaW5zaWRlIHRoZSBob29rIGNhbGxiYWNrIGFyZSBwYXNzZWQgdXAgdG8gdXMuXG4gICAgcmV0dXJuIHRoaXMuX3ZhbGlkYXRlTG9naW5Ib29rLnJlZ2lzdGVyKGZ1bmMpO1xuICB9XG5cbiAgLyoqXG4gICAqIEBzdW1tYXJ5IFNldCByZXN0cmljdGlvbnMgb24gbmV3IHVzZXIgY3JlYXRpb24uXG4gICAqIEBsb2N1cyBTZXJ2ZXJcbiAgICogQHBhcmFtIHtGdW5jdGlvbn0gZnVuYyBDYWxsZWQgd2hlbmV2ZXIgYSBuZXcgdXNlciBpcyBjcmVhdGVkLiBUYWtlcyB0aGUgbmV3IHVzZXIgb2JqZWN0LCBhbmQgcmV0dXJucyB0cnVlIHRvIGFsbG93IHRoZSBjcmVhdGlvbiBvciBmYWxzZSB0byBhYm9ydC5cbiAgICovXG4gIHZhbGlkYXRlTmV3VXNlcihmdW5jKSB7XG4gICAgdGhpcy5fdmFsaWRhdGVOZXdVc2VySG9va3MucHVzaChmdW5jKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBAc3VtbWFyeSBWYWxpZGF0ZSBsb2dpbiBmcm9tIGV4dGVybmFsIHNlcnZpY2VcbiAgICogQGxvY3VzIFNlcnZlclxuICAgKiBAcGFyYW0ge0Z1bmN0aW9ufSBmdW5jIENhbGxlZCB3aGVuZXZlciBsb2dpbi91c2VyIGNyZWF0aW9uIGZyb20gZXh0ZXJuYWwgc2VydmljZSBpcyBhdHRlbXB0ZWQuIExvZ2luIG9yIHVzZXIgY3JlYXRpb24gYmFzZWQgb24gdGhpcyBsb2dpbiBjYW4gYmUgYWJvcnRlZCBieSBwYXNzaW5nIGEgZmFsc3kgdmFsdWUgb3IgdGhyb3dpbmcgYW4gZXhjZXB0aW9uLlxuICAgKi9cbiAgYmVmb3JlRXh0ZXJuYWxMb2dpbihmdW5jKSB7XG4gICAgaWYgKHRoaXMuX2JlZm9yZUV4dGVybmFsTG9naW5Ib29rKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJDYW4gb25seSBjYWxsIGJlZm9yZUV4dGVybmFsTG9naW4gb25jZVwiKTtcbiAgICB9XG5cbiAgICB0aGlzLl9iZWZvcmVFeHRlcm5hbExvZ2luSG9vayA9IGZ1bmM7XG4gIH1cblxuICAvLy9cbiAgLy8vIENSRUFURSBVU0VSIEhPT0tTXG4gIC8vL1xuXG4gIC8qKlxuICAgKiBAc3VtbWFyeSBDdXN0b21pemUgbG9naW4gdG9rZW4gY3JlYXRpb24uXG4gICAqIEBsb2N1cyBTZXJ2ZXJcbiAgICogQHBhcmFtIHtGdW5jdGlvbn0gZnVuYyBDYWxsZWQgd2hlbmV2ZXIgYSBuZXcgdG9rZW4gaXMgY3JlYXRlZC5cbiAgICogUmV0dXJuIHRoZSBzZXF1ZW5jZSBhbmQgdGhlIHVzZXIgb2JqZWN0LiBSZXR1cm4gdHJ1ZSB0byBrZWVwIHNlbmRpbmcgdGhlIGRlZmF1bHQgZW1haWwsIG9yIGZhbHNlIHRvIG92ZXJyaWRlIHRoZSBiZWhhdmlvci5cbiAgICovXG4gIG9uQ3JlYXRlTG9naW5Ub2tlbiA9IGZ1bmN0aW9uKGZ1bmMpIHtcbiAgICBpZiAodGhpcy5fb25DcmVhdGVMb2dpblRva2VuSG9vaykge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDYW4gb25seSBjYWxsIG9uQ3JlYXRlTG9naW5Ub2tlbiBvbmNlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5fb25DcmVhdGVMb2dpblRva2VuSG9vayA9IGZ1bmM7XG4gIH1cblxuICAvKipcbiAgICogQHN1bW1hcnkgQ3VzdG9taXplIG5ldyB1c2VyIGNyZWF0aW9uLlxuICAgKiBAbG9jdXMgU2VydmVyXG4gICAqIEBwYXJhbSB7RnVuY3Rpb259IGZ1bmMgQ2FsbGVkIHdoZW5ldmVyIGEgbmV3IHVzZXIgaXMgY3JlYXRlZC4gUmV0dXJuIHRoZSBuZXcgdXNlciBvYmplY3QsIG9yIHRocm93IGFuIGBFcnJvcmAgdG8gYWJvcnQgdGhlIGNyZWF0aW9uLlxuICAgKi9cbiAgb25DcmVhdGVVc2VyKGZ1bmMpIHtcbiAgICBpZiAodGhpcy5fb25DcmVhdGVVc2VySG9vaykge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQ2FuIG9ubHkgY2FsbCBvbkNyZWF0ZVVzZXIgb25jZVwiKTtcbiAgICB9XG5cbiAgICB0aGlzLl9vbkNyZWF0ZVVzZXJIb29rID0gTWV0ZW9yLndyYXBGbihmdW5jKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBAc3VtbWFyeSBDdXN0b21pemUgb2F1dGggdXNlciBwcm9maWxlIHVwZGF0ZXNcbiAgICogQGxvY3VzIFNlcnZlclxuICAgKiBAcGFyYW0ge0Z1bmN0aW9ufSBmdW5jIENhbGxlZCB3aGVuZXZlciBhIHVzZXIgaXMgbG9nZ2VkIGluIHZpYSBvYXV0aC4gUmV0dXJuIHRoZSBwcm9maWxlIG9iamVjdCB0byBiZSBtZXJnZWQsIG9yIHRocm93IGFuIGBFcnJvcmAgdG8gYWJvcnQgdGhlIGNyZWF0aW9uLlxuICAgKi9cbiAgb25FeHRlcm5hbExvZ2luKGZ1bmMpIHtcbiAgICBpZiAodGhpcy5fb25FeHRlcm5hbExvZ2luSG9vaykge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQ2FuIG9ubHkgY2FsbCBvbkV4dGVybmFsTG9naW4gb25jZVwiKTtcbiAgICB9XG5cbiAgICB0aGlzLl9vbkV4dGVybmFsTG9naW5Ib29rID0gZnVuYztcbiAgfVxuXG4gIC8qKlxuICAgKiBAc3VtbWFyeSBDdXN0b21pemUgdXNlciBzZWxlY3Rpb24gb24gZXh0ZXJuYWwgbG9naW5zXG4gICAqIEBsb2N1cyBTZXJ2ZXJcbiAgICogQHBhcmFtIHtGdW5jdGlvbn0gZnVuYyBDYWxsZWQgd2hlbmV2ZXIgYSB1c2VyIGlzIGxvZ2dlZCBpbiB2aWEgb2F1dGggYW5kIGFcbiAgICogdXNlciBpcyBub3QgZm91bmQgd2l0aCB0aGUgc2VydmljZSBpZC4gUmV0dXJuIHRoZSB1c2VyIG9yIHVuZGVmaW5lZC5cbiAgICovXG4gIHNldEFkZGl0aW9uYWxGaW5kVXNlck9uRXh0ZXJuYWxMb2dpbihmdW5jKSB7XG4gICAgaWYgKHRoaXMuX2FkZGl0aW9uYWxGaW5kVXNlck9uRXh0ZXJuYWxMb2dpbikge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiQ2FuIG9ubHkgY2FsbCBzZXRBZGRpdGlvbmFsRmluZFVzZXJPbkV4dGVybmFsTG9naW4gb25jZVwiKTtcbiAgICB9XG4gICAgdGhpcy5fYWRkaXRpb25hbEZpbmRVc2VyT25FeHRlcm5hbExvZ2luID0gZnVuYztcbiAgfVxuXG4gIGFzeW5jIF92YWxpZGF0ZUxvZ2luKGNvbm5lY3Rpb24sIGF0dGVtcHQpIHtcbiAgICBhd2FpdCB0aGlzLl92YWxpZGF0ZUxvZ2luSG9vay5mb3JFYWNoQXN5bmMoYXN5bmMgKGNhbGxiYWNrKSA9PiB7XG4gICAgICBsZXQgcmV0O1xuICAgICAgdHJ5IHtcbiAgICAgICAgcmV0ID0gYXdhaXQgY2FsbGJhY2soY2xvbmVBdHRlbXB0V2l0aENvbm5lY3Rpb24oY29ubmVjdGlvbiwgYXR0ZW1wdCkpO1xuICAgICAgfVxuICAgICAgY2F0Y2ggKGUpIHtcbiAgICAgICAgYXR0ZW1wdC5hbGxvd2VkID0gZmFsc2U7XG4gICAgICAgIC8vIFhYWCB0aGlzIG1lYW5zIHRoZSBsYXN0IHRocm93biBlcnJvciBvdmVycmlkZXMgcHJldmlvdXMgZXJyb3JcbiAgICAgICAgLy8gbWVzc2FnZXMuIE1heWJlIHRoaXMgaXMgc3VycHJpc2luZyB0byB1c2VycyBhbmQgd2Ugc2hvdWxkIG1ha2VcbiAgICAgICAgLy8gb3ZlcnJpZGluZyBlcnJvcnMgbW9yZSBleHBsaWNpdC4gKHNlZVxuICAgICAgICAvLyBodHRwczovL2dpdGh1Yi5jb20vbWV0ZW9yL21ldGVvci9pc3N1ZXMvMTk2MClcbiAgICAgICAgYXR0ZW1wdC5lcnJvciA9IGU7XG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKCEgcmV0KSB7XG4gICAgICAgIGF0dGVtcHQuYWxsb3dlZCA9IGZhbHNlO1xuICAgICAgICAvLyBkb24ndCBvdmVycmlkZSBhIHNwZWNpZmljIGVycm9yIHByb3ZpZGVkIGJ5IGEgcHJldmlvdXNcbiAgICAgICAgLy8gdmFsaWRhdG9yIG9yIHRoZSBpbml0aWFsIGF0dGVtcHQgKGVnIFwiaW5jb3JyZWN0IHBhc3N3b3JkXCIpLlxuICAgICAgICBpZiAoIWF0dGVtcHQuZXJyb3IpXG4gICAgICAgICAgYXR0ZW1wdC5lcnJvciA9IG5ldyBNZXRlb3IuRXJyb3IoNDAzLCBcIkxvZ2luIGZvcmJpZGRlblwiKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH0pO1xuICB9O1xuXG4gIGFzeW5jIF9zdWNjZXNzZnVsTG9naW4oY29ubmVjdGlvbiwgYXR0ZW1wdCkge1xuICAgIGF3YWl0IHRoaXMuX29uTG9naW5Ib29rLmZvckVhY2hBc3luYyhhc3luYyAoY2FsbGJhY2spID0+IHtcbiAgICAgIGF3YWl0IGNhbGxiYWNrKGNsb25lQXR0ZW1wdFdpdGhDb25uZWN0aW9uKGNvbm5lY3Rpb24sIGF0dGVtcHQpKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH0pO1xuICB9O1xuXG4gIGFzeW5jIF9mYWlsZWRMb2dpbihjb25uZWN0aW9uLCBhdHRlbXB0KSB7XG4gICAgYXdhaXQgdGhpcy5fb25Mb2dpbkZhaWx1cmVIb29rLmZvckVhY2hBc3luYyhhc3luYyAoY2FsbGJhY2spID0+IHtcbiAgICAgIGF3YWl0IGNhbGxiYWNrKGNsb25lQXR0ZW1wdFdpdGhDb25uZWN0aW9uKGNvbm5lY3Rpb24sIGF0dGVtcHQpKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH0pO1xuICB9O1xuXG4gIGFzeW5jIF9zdWNjZXNzZnVsTG9nb3V0KGNvbm5lY3Rpb24sIHVzZXJJZCkge1xuICAgIC8vIGRvbid0IGZldGNoIHRoZSB1c2VyIG9iamVjdCB1bmxlc3MgdGhlcmUgYXJlIHNvbWUgY2FsbGJhY2tzIHJlZ2lzdGVyZWRcbiAgICBsZXQgdXNlcjtcbiAgICBhd2FpdCB0aGlzLl9vbkxvZ291dEhvb2suZm9yRWFjaEFzeW5jKGFzeW5jIGNhbGxiYWNrID0+IHtcbiAgICAgIGlmICghdXNlciAmJiB1c2VySWQpIHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzLmZpbmRPbmVBc3luYyh1c2VySWQsIHsgZmllbGRzOiB0aGlzLl9vcHRpb25zLmRlZmF1bHRGaWVsZFNlbGVjdG9yIH0pO1xuICAgICAgY2FsbGJhY2soeyB1c2VyLCBjb25uZWN0aW9uIH0pO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfSk7XG4gIH07XG5cbiAgLy8gR2VuZXJhdGVzIGEgTW9uZ29EQiBzZWxlY3RvciB0aGF0IGNhbiBiZSB1c2VkIHRvIHBlcmZvcm0gYSBmYXN0IGNhc2VcbiAgLy8gaW5zZW5zaXRpdmUgbG9va3VwIGZvciB0aGUgZ2l2ZW4gZmllbGROYW1lIGFuZCBzdHJpbmcuIFNpbmNlIE1vbmdvREIgZG9lc1xuICAvLyBub3Qgc3VwcG9ydCBjYXNlIGluc2Vuc2l0aXZlIGluZGV4ZXMsIGFuZCBjYXNlIGluc2Vuc2l0aXZlIHJlZ2V4IHF1ZXJpZXNcbiAgLy8gYXJlIHNsb3csIHdlIGNvbnN0cnVjdCBhIHNldCBvZiBwcmVmaXggc2VsZWN0b3JzIGZvciBhbGwgcGVybXV0YXRpb25zIG9mXG4gIC8vIHRoZSBmaXJzdCA0IGNoYXJhY3RlcnMgb3Vyc2VsdmVzLiBXZSBmaXJzdCBhdHRlbXB0IHRvIG1hdGNoaW5nIGFnYWluc3RcbiAgLy8gdGhlc2UsIGFuZCBiZWNhdXNlICdwcmVmaXggZXhwcmVzc2lvbicgcmVnZXggcXVlcmllcyBkbyB1c2UgaW5kZXhlcyAoc2VlXG4gIC8vIGh0dHA6Ly9kb2NzLm1vbmdvZGIub3JnL3YyLjYvcmVmZXJlbmNlL29wZXJhdG9yL3F1ZXJ5L3JlZ2V4LyNpbmRleC11c2UpLFxuICAvLyB0aGlzIGhhcyBiZWVuIGZvdW5kIHRvIGdyZWF0bHkgaW1wcm92ZSBwZXJmb3JtYW5jZSAoZnJvbSAxMjAwbXMgdG8gNW1zIGluIGFcbiAgLy8gdGVzdCB3aXRoIDEuMDAwLjAwMCB1c2VycykuXG4gIF9zZWxlY3RvckZvckZhc3RDYXNlSW5zZW5zaXRpdmVMb29rdXAgPSAoZmllbGROYW1lLCBzdHJpbmcpID0+IHtcbiAgICAvLyBQZXJmb3JtYW5jZSBzZWVtcyB0byBpbXByb3ZlIHVwIHRvIDQgcHJlZml4IGNoYXJhY3RlcnNcbiAgICBjb25zdCBwcmVmaXggPSBzdHJpbmcuc3Vic3RyaW5nKDAsIE1hdGgubWluKHN0cmluZy5sZW5ndGgsIDQpKTtcbiAgICBjb25zdCBvckNsYXVzZSA9IGdlbmVyYXRlQ2FzZVBlcm11dGF0aW9uc0ZvclN0cmluZyhwcmVmaXgpLm1hcChcbiAgICAgICAgcHJlZml4UGVybXV0YXRpb24gPT4ge1xuICAgICAgICAgIGNvbnN0IHNlbGVjdG9yID0ge307XG4gICAgICAgICAgc2VsZWN0b3JbZmllbGROYW1lXSA9XG4gICAgICAgICAgICAgIG5ldyBSZWdFeHAoYF4ke01ldGVvci5fZXNjYXBlUmVnRXhwKHByZWZpeFBlcm11dGF0aW9uKX1gKTtcbiAgICAgICAgICByZXR1cm4gc2VsZWN0b3I7XG4gICAgICAgIH0pO1xuICAgIGNvbnN0IGNhc2VJbnNlbnNpdGl2ZUNsYXVzZSA9IHt9O1xuICAgIGNhc2VJbnNlbnNpdGl2ZUNsYXVzZVtmaWVsZE5hbWVdID1cbiAgICAgICAgbmV3IFJlZ0V4cChgXiR7TWV0ZW9yLl9lc2NhcGVSZWdFeHAoc3RyaW5nKX0kYCwgJ2knKVxuICAgIHJldHVybiB7JGFuZDogW3skb3I6IG9yQ2xhdXNlfSwgY2FzZUluc2Vuc2l0aXZlQ2xhdXNlXX07XG4gIH1cblxuICBfZmluZFVzZXJCeVF1ZXJ5ID0gYXN5bmMgKHF1ZXJ5LCBvcHRpb25zKSA9PiB7XG4gICAgbGV0IHVzZXIgPSBudWxsO1xuXG4gICAgaWYgKHF1ZXJ5LmlkKSB7XG4gICAgICAvLyBkZWZhdWx0IGZpZWxkIHNlbGVjdG9yIGlzIGFkZGVkIHdpdGhpbiBnZXRVc2VyQnlJZCgpXG4gICAgICB1c2VyID0gYXdhaXQgTWV0ZW9yLnVzZXJzLmZpbmRPbmVBc3luYyhxdWVyeS5pZCwgdGhpcy5fYWRkRGVmYXVsdEZpZWxkU2VsZWN0b3Iob3B0aW9ucykpO1xuICAgIH0gZWxzZSB7XG4gICAgICBvcHRpb25zID0gdGhpcy5fYWRkRGVmYXVsdEZpZWxkU2VsZWN0b3Iob3B0aW9ucyk7XG4gICAgICBsZXQgZmllbGROYW1lO1xuICAgICAgbGV0IGZpZWxkVmFsdWU7XG4gICAgICBpZiAocXVlcnkudXNlcm5hbWUpIHtcbiAgICAgICAgZmllbGROYW1lID0gJ3VzZXJuYW1lJztcbiAgICAgICAgZmllbGRWYWx1ZSA9IHF1ZXJ5LnVzZXJuYW1lO1xuICAgICAgfSBlbHNlIGlmIChxdWVyeS5lbWFpbCkge1xuICAgICAgICBmaWVsZE5hbWUgPSAnZW1haWxzLmFkZHJlc3MnO1xuICAgICAgICBmaWVsZFZhbHVlID0gcXVlcnkuZW1haWw7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoXCJzaG91bGRuJ3QgaGFwcGVuICh2YWxpZGF0aW9uIG1pc3NlZCBzb21ldGhpbmcpXCIpO1xuICAgICAgfVxuICAgICAgbGV0IHNlbGVjdG9yID0ge307XG4gICAgICBzZWxlY3RvcltmaWVsZE5hbWVdID0gZmllbGRWYWx1ZTtcbiAgICAgIHVzZXIgPSBhd2FpdCBNZXRlb3IudXNlcnMuZmluZE9uZUFzeW5jKHNlbGVjdG9yLCBvcHRpb25zKTtcbiAgICAgIC8vIElmIHVzZXIgaXMgbm90IGZvdW5kLCB0cnkgYSBjYXNlIGluc2Vuc2l0aXZlIGxvb2t1cFxuICAgICAgaWYgKCF1c2VyKSB7XG4gICAgICAgIHNlbGVjdG9yID0gdGhpcy5fc2VsZWN0b3JGb3JGYXN0Q2FzZUluc2Vuc2l0aXZlTG9va3VwKGZpZWxkTmFtZSwgZmllbGRWYWx1ZSk7XG4gICAgICAgIGNvbnN0IGNhbmRpZGF0ZVVzZXJzID0gYXdhaXQgTWV0ZW9yLnVzZXJzLmZpbmQoc2VsZWN0b3IsIHsgLi4ub3B0aW9ucywgbGltaXQ6IDIgfSkuZmV0Y2hBc3luYygpO1xuICAgICAgICAvLyBObyBtYXRjaCBpZiBtdWx0aXBsZSBjYW5kaWRhdGVzIGFyZSBmb3VuZFxuICAgICAgICBpZiAoY2FuZGlkYXRlVXNlcnMubGVuZ3RoID09PSAxKSB7XG4gICAgICAgICAgdXNlciA9IGNhbmRpZGF0ZVVzZXJzWzBdO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHVzZXI7XG4gIH1cblxuICAvKipcbiAgICogQHN1bW1hcnkgRmluZCBhIHVzZXIgYnkgb25lIG9mIHRoZWlyIGVtYWlsIGFkZHJlc3Nlcy5cbiAgICogQGxvY3VzIFNlcnZlclxuICAgKiBAcGFyYW0ge1N0cmluZ30gZW1haWwgVGhlIGVtYWlsIGFkZHJlc3MgdG8gbG9vayBmb3JcbiAgICogQHBhcmFtIHtPYmplY3R9IFtvcHRpb25zXVxuICAgKiBAcGFyYW0ge09iamVjdH0gb3B0aW9ucy5maWVsZHMgTGltaXQgdGhlIGZpZWxkcyB0byByZXR1cm4gZnJvbSB0aGUgdXNlciBkb2N1bWVudFxuICAgKiBAcmV0dXJucyB7UHJvbWlzZTxPYmplY3Q+fSBBIHVzZXIgaWYgZm91bmQsIGVsc2UgbnVsbFxuICAgKiBAbWVtYmVyb2YgQWNjb3VudHNcbiAgICogQGltcG9ydEZyb21QYWNrYWdlIGFjY291bnRzLWJhc2VcbiAgICovXG4gIGZpbmRVc2VyQnlFbWFpbCA9IGFzeW5jIChlbWFpbCwgb3B0aW9ucykgPT5cbiAgICBhd2FpdCB0aGlzLl9maW5kVXNlckJ5UXVlcnkoeyBlbWFpbCB9LCBvcHRpb25zKTtcblxuICAvKipcbiAgICogQHN1bW1hcnkgRmluZCBhIHVzZXIgYnkgdGhlaXIgdXNlcm5hbWUuXG4gICAqIEBsb2N1cyBTZXJ2ZXJcbiAgICogQHBhcmFtIHtTdHJpbmd9IHVzZXJuYW1lIFRoZSB1c2VybmFtZSB0byBsb29rIGZvclxuICAgKiBAcGFyYW0ge09iamVjdH0gW29wdGlvbnNdXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBvcHRpb25zLmZpZWxkcyBMaW1pdCB0aGUgZmllbGRzIHRvIHJldHVybiBmcm9tIHRoZSB1c2VyIGRvY3VtZW50XG4gICAqIEByZXR1cm5zIHtQcm9taXNlPE9iamVjdD59IEEgdXNlciBpZiBmb3VuZCwgZWxzZSBudWxsXG4gICAqIEBtZW1iZXJvZiBBY2NvdW50c1xuICAgKiBAaW1wb3J0RnJvbVBhY2thZ2UgYWNjb3VudHMtYmFzZVxuICAgKi9cbiAgZmluZFVzZXJCeVVzZXJuYW1lID0gYXN5bmMgKHVzZXJuYW1lLCBvcHRpb25zKSA9PlxuICAgIGF3YWl0IHRoaXMuX2ZpbmRVc2VyQnlRdWVyeSh7IHVzZXJuYW1lIH0sIG9wdGlvbnMpO1xuXG4gIC8vL1xuICAvLy8gTE9HSU4gTUVUSE9EU1xuICAvLy9cblxuICAvLyBMb2dpbiBtZXRob2RzIHJldHVybiB0byB0aGUgY2xpZW50IGFuIG9iamVjdCBjb250YWluaW5nIHRoZXNlXG4gIC8vIGZpZWxkcyB3aGVuIHRoZSB1c2VyIHdhcyBsb2dnZWQgaW4gc3VjY2Vzc2Z1bGx5OlxuICAvL1xuICAvLyAgIGlkOiB1c2VySWRcbiAgLy8gICB0b2tlbjogKlxuICAvLyAgIHRva2VuRXhwaXJlczogKlxuICAvL1xuICAvLyB0b2tlbkV4cGlyZXMgaXMgb3B0aW9uYWwgYW5kIGludGVuZHMgdG8gcHJvdmlkZSBhIGhpbnQgdG8gdGhlXG4gIC8vIGNsaWVudCBhcyB0byB3aGVuIHRoZSB0b2tlbiB3aWxsIGV4cGlyZS4gSWYgbm90IHByb3ZpZGVkLCB0aGVcbiAgLy8gY2xpZW50IHdpbGwgY2FsbCBBY2NvdW50cy5fdG9rZW5FeHBpcmF0aW9uLCBwYXNzaW5nIGl0IHRoZSBkYXRlXG4gIC8vIHRoYXQgaXQgcmVjZWl2ZWQgdGhlIHRva2VuLlxuICAvL1xuICAvLyBUaGUgbG9naW4gbWV0aG9kIHdpbGwgdGhyb3cgYW4gZXJyb3IgYmFjayB0byB0aGUgY2xpZW50IGlmIHRoZSB1c2VyXG4gIC8vIGZhaWxlZCB0byBsb2cgaW4uXG4gIC8vXG4gIC8vXG4gIC8vIExvZ2luIGhhbmRsZXJzIGFuZCBzZXJ2aWNlIHNwZWNpZmljIGxvZ2luIG1ldGhvZHMgc3VjaCBhc1xuICAvLyBgY3JlYXRlVXNlcmAgaW50ZXJuYWxseSByZXR1cm4gYSBgcmVzdWx0YCBvYmplY3QgY29udGFpbmluZyB0aGVzZVxuICAvLyBmaWVsZHM6XG4gIC8vXG4gIC8vICAgdHlwZTpcbiAgLy8gICAgIG9wdGlvbmFsIHN0cmluZzsgdGhlIHNlcnZpY2UgbmFtZSwgb3ZlcnJpZGVzIHRoZSBoYW5kbGVyXG4gIC8vICAgICBkZWZhdWx0IGlmIHByZXNlbnQuXG4gIC8vXG4gIC8vICAgZXJyb3I6XG4gIC8vICAgICBleGNlcHRpb247IGlmIHRoZSB1c2VyIGlzIG5vdCBhbGxvd2VkIHRvIGxvZ2luLCB0aGUgcmVhc29uIHdoeS5cbiAgLy9cbiAgLy8gICB1c2VySWQ6XG4gIC8vICAgICBzdHJpbmc7IHRoZSB1c2VyIGlkIG9mIHRoZSB1c2VyIGF0dGVtcHRpbmcgdG8gbG9naW4gKGlmXG4gIC8vICAgICBrbm93biksIHJlcXVpcmVkIGZvciBhbiBhbGxvd2VkIGxvZ2luLlxuICAvL1xuICAvLyAgIG9wdGlvbnM6XG4gIC8vICAgICBvcHRpb25hbCBvYmplY3QgbWVyZ2VkIGludG8gdGhlIHJlc3VsdCByZXR1cm5lZCBieSB0aGUgbG9naW5cbiAgLy8gICAgIG1ldGhvZDsgdXNlZCBieSBIQU1LIGZyb20gU1JQLlxuICAvL1xuICAvLyAgIHN0YW1wZWRMb2dpblRva2VuOlxuICAvLyAgICAgb3B0aW9uYWwgb2JqZWN0IHdpdGggYHRva2VuYCBhbmQgYHdoZW5gIGluZGljYXRpbmcgdGhlIGxvZ2luXG4gIC8vICAgICB0b2tlbiBpcyBhbHJlYWR5IHByZXNlbnQgaW4gdGhlIGRhdGFiYXNlLCByZXR1cm5lZCBieSB0aGVcbiAgLy8gICAgIFwicmVzdW1lXCIgbG9naW4gaGFuZGxlci5cbiAgLy9cbiAgLy8gRm9yIGNvbnZlbmllbmNlLCBsb2dpbiBtZXRob2RzIGNhbiBhbHNvIHRocm93IGFuIGV4Y2VwdGlvbiwgd2hpY2hcbiAgLy8gaXMgY29udmVydGVkIGludG8gYW4ge2Vycm9yfSByZXN1bHQuICBIb3dldmVyLCBpZiB0aGUgaWQgb2YgdGhlXG4gIC8vIHVzZXIgYXR0ZW1wdGluZyB0aGUgbG9naW4gaXMga25vd24sIGEge3VzZXJJZCwgZXJyb3J9IHJlc3VsdCBzaG91bGRcbiAgLy8gYmUgcmV0dXJuZWQgaW5zdGVhZCBzaW5jZSB0aGUgdXNlciBpZCBpcyBub3QgY2FwdHVyZWQgd2hlbiBhblxuICAvLyBleGNlcHRpb24gaXMgdGhyb3duLlxuICAvL1xuICAvLyBUaGlzIGludGVybmFsIGByZXN1bHRgIG9iamVjdCBpcyBhdXRvbWF0aWNhbGx5IGNvbnZlcnRlZCBpbnRvIHRoZVxuICAvLyBwdWJsaWMge2lkLCB0b2tlbiwgdG9rZW5FeHBpcmVzfSBvYmplY3QgcmV0dXJuZWQgdG8gdGhlIGNsaWVudC5cblxuICAvLyBUcnkgYSBsb2dpbiBtZXRob2QsIGNvbnZlcnRpbmcgdGhyb3duIGV4Y2VwdGlvbnMgaW50byBhbiB7ZXJyb3J9XG4gIC8vIHJlc3VsdC4gIFRoZSBgdHlwZWAgYXJndW1lbnQgaXMgYSBkZWZhdWx0LCBpbnNlcnRlZCBpbnRvIHRoZSByZXN1bHRcbiAgLy8gb2JqZWN0IGlmIG5vdCBleHBsaWNpdGx5IHJldHVybmVkLlxuICAvL1xuICAvLyBMb2cgaW4gYSB1c2VyIG9uIGEgY29ubmVjdGlvbi5cbiAgLy9cbiAgLy8gV2UgdXNlIHRoZSBtZXRob2QgaW52b2NhdGlvbiB0byBzZXQgdGhlIHVzZXIgaWQgb24gdGhlIGNvbm5lY3Rpb24sXG4gIC8vIG5vdCB0aGUgY29ubmVjdGlvbiBvYmplY3QgZGlyZWN0bHkuIHNldFVzZXJJZCBpcyB0aWVkIHRvIG1ldGhvZHMgdG9cbiAgLy8gZW5mb3JjZSBjbGVhciBvcmRlcmluZyBvZiBtZXRob2QgYXBwbGljYXRpb24gKHVzaW5nIHdhaXQgbWV0aG9kcyBvblxuICAvLyB0aGUgY2xpZW50LCBhbmQgYSBubyBzZXRVc2VySWQgYWZ0ZXIgdW5ibG9jayByZXN0cmljdGlvbiBvbiB0aGVcbiAgLy8gc2VydmVyKVxuICAvL1xuICAvLyBUaGUgYHN0YW1wZWRMb2dpblRva2VuYCBwYXJhbWV0ZXIgaXMgb3B0aW9uYWwuICBXaGVuIHByZXNlbnQsIGl0XG4gIC8vIGluZGljYXRlcyB0aGF0IHRoZSBsb2dpbiB0b2tlbiBoYXMgYWxyZWFkeSBiZWVuIGluc2VydGVkIGludG8gdGhlXG4gIC8vIGRhdGFiYXNlIGFuZCBkb2Vzbid0IG5lZWQgdG8gYmUgaW5zZXJ0ZWQgYWdhaW4uICAoSXQncyB1c2VkIGJ5IHRoZVxuICAvLyBcInJlc3VtZVwiIGxvZ2luIGhhbmRsZXIpLlxuICBhc3luYyBfbG9naW5Vc2VyKG1ldGhvZEludm9jYXRpb24sIHVzZXJJZCwgc3RhbXBlZExvZ2luVG9rZW4pIHtcbiAgICBpZiAoISBzdGFtcGVkTG9naW5Ub2tlbikge1xuICAgICAgc3RhbXBlZExvZ2luVG9rZW4gPSB0aGlzLl9nZW5lcmF0ZVN0YW1wZWRMb2dpblRva2VuKCk7XG4gICAgICBhd2FpdCB0aGlzLl9pbnNlcnRMb2dpblRva2VuKHVzZXJJZCwgc3RhbXBlZExvZ2luVG9rZW4pO1xuICAgIH1cblxuICAgIC8vIFRoaXMgb3JkZXIgKGFuZCB0aGUgYXZvaWRhbmNlIG9mIHlpZWxkcykgaXMgaW1wb3J0YW50IHRvIG1ha2VcbiAgICAvLyBzdXJlIHRoYXQgd2hlbiBwdWJsaXNoIGZ1bmN0aW9ucyBhcmUgcmVydW4sIHRoZXkgc2VlIGFcbiAgICAvLyBjb25zaXN0ZW50IHZpZXcgb2YgdGhlIHdvcmxkOiB0aGUgdXNlcklkIGlzIHNldCBhbmQgbWF0Y2hlc1xuICAgIC8vIHRoZSBsb2dpbiB0b2tlbiBvbiB0aGUgY29ubmVjdGlvbiAobm90IHRoYXQgdGhlcmUgaXNcbiAgICAvLyBjdXJyZW50bHkgYSBwdWJsaWMgQVBJIGZvciByZWFkaW5nIHRoZSBsb2dpbiB0b2tlbiBvbiBhXG4gICAgLy8gY29ubmVjdGlvbikuXG4gICAgTWV0ZW9yLl9ub1lpZWxkc0FsbG93ZWQoKCkgPT5cbiAgICAgIHRoaXMuX3NldExvZ2luVG9rZW4oXG4gICAgICAgIHVzZXJJZCxcbiAgICAgICAgbWV0aG9kSW52b2NhdGlvbi5jb25uZWN0aW9uLFxuICAgICAgICB0aGlzLl9oYXNoTG9naW5Ub2tlbihzdGFtcGVkTG9naW5Ub2tlbi50b2tlbilcbiAgICAgIClcbiAgICApO1xuXG4gICAgYXdhaXQgbWV0aG9kSW52b2NhdGlvbi5zZXRVc2VySWQodXNlcklkKTtcblxuICAgIHJldHVybiB7XG4gICAgICBpZDogdXNlcklkLFxuICAgICAgdG9rZW46IHN0YW1wZWRMb2dpblRva2VuLnRva2VuLFxuICAgICAgdG9rZW5FeHBpcmVzOiB0aGlzLl90b2tlbkV4cGlyYXRpb24oc3RhbXBlZExvZ2luVG9rZW4ud2hlbilcbiAgICB9O1xuICB9O1xuXG4gIC8vIEFmdGVyIGEgbG9naW4gbWV0aG9kIGhhcyBjb21wbGV0ZWQsIGNhbGwgdGhlIGxvZ2luIGhvb2tzLiAgTm90ZVxuICAvLyB0aGF0IGBhdHRlbXB0TG9naW5gIGlzIGNhbGxlZCBmb3IgKmFsbCogbG9naW4gYXR0ZW1wdHMsIGV2ZW4gb25lc1xuICAvLyB3aGljaCBhcmVuJ3Qgc3VjY2Vzc2Z1bCAoc3VjaCBhcyBhbiBpbnZhbGlkIHBhc3N3b3JkLCBldGMpLlxuICAvL1xuICAvLyBJZiB0aGUgbG9naW4gaXMgYWxsb3dlZCBhbmQgaXNuJ3QgYWJvcnRlZCBieSBhIHZhbGlkYXRlIGxvZ2luIGhvb2tcbiAgLy8gY2FsbGJhY2ssIGxvZyBpbiB0aGUgdXNlci5cbiAgLy9cbiAgYXN5bmMgX2F0dGVtcHRMb2dpbihcbiAgICBtZXRob2RJbnZvY2F0aW9uLFxuICAgIG1ldGhvZE5hbWUsXG4gICAgbWV0aG9kQXJncyxcbiAgICByZXN1bHRcbiAgKSB7XG4gICAgaWYgKCFyZXN1bHQpXG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJyZXN1bHQgaXMgcmVxdWlyZWRcIik7XG5cbiAgICAvLyBYWFggQSBwcm9ncmFtbWluZyBlcnJvciBpbiBhIGxvZ2luIGhhbmRsZXIgY2FuIGxlYWQgdG8gdGhpcyBvY2N1cnJpbmcsIGFuZFxuICAgIC8vIHRoZW4gd2UgZG9uJ3QgY2FsbCBvbkxvZ2luIG9yIG9uTG9naW5GYWlsdXJlIGNhbGxiYWNrcy4gU2hvdWxkXG4gICAgLy8gdHJ5TG9naW5NZXRob2QgY2F0Y2ggdGhpcyBjYXNlIGFuZCB0dXJuIGl0IGludG8gYW4gZXJyb3I/XG4gICAgaWYgKCFyZXN1bHQudXNlcklkICYmICFyZXN1bHQuZXJyb3IpXG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJBIGxvZ2luIG1ldGhvZCBtdXN0IHNwZWNpZnkgYSB1c2VySWQgb3IgYW4gZXJyb3JcIik7XG5cbiAgICBsZXQgdXNlcjtcbiAgICBpZiAocmVzdWx0LnVzZXJJZClcbiAgICAgIHVzZXIgPSBhd2FpdCB0aGlzLnVzZXJzLmZpbmRPbmVBc3luYyhyZXN1bHQudXNlcklkLCB7ZmllbGRzOiB0aGlzLl9vcHRpb25zLmRlZmF1bHRGaWVsZFNlbGVjdG9yfSk7XG5cbiAgICBjb25zdCBhdHRlbXB0ID0ge1xuICAgICAgdHlwZTogcmVzdWx0LnR5cGUgfHwgXCJ1bmtub3duXCIsXG4gICAgICBhbGxvd2VkOiAhISAocmVzdWx0LnVzZXJJZCAmJiAhcmVzdWx0LmVycm9yKSxcbiAgICAgIG1ldGhvZE5hbWU6IG1ldGhvZE5hbWUsXG4gICAgICBtZXRob2RBcmd1bWVudHM6IEFycmF5LmZyb20obWV0aG9kQXJncylcbiAgICB9O1xuICAgIGlmIChyZXN1bHQuZXJyb3IpIHtcbiAgICAgIGF0dGVtcHQuZXJyb3IgPSByZXN1bHQuZXJyb3I7XG4gICAgfVxuICAgIGlmICh1c2VyKSB7XG4gICAgICBhdHRlbXB0LnVzZXIgPSB1c2VyO1xuICAgIH1cblxuICAgIC8vIF92YWxpZGF0ZUxvZ2luIG1heSBtdXRhdGUgYGF0dGVtcHRgIGJ5IGFkZGluZyBhbiBlcnJvciBhbmQgY2hhbmdpbmcgYWxsb3dlZFxuICAgIC8vIHRvIGZhbHNlLCBidXQgdGhhdCdzIHRoZSBvbmx5IGNoYW5nZSBpdCBjYW4gbWFrZSAoYW5kIHRoZSB1c2VyJ3MgY2FsbGJhY2tzXG4gICAgLy8gb25seSBnZXQgYSBjbG9uZSBvZiBgYXR0ZW1wdGApLlxuICAgIGF3YWl0IHRoaXMuX3ZhbGlkYXRlTG9naW4obWV0aG9kSW52b2NhdGlvbi5jb25uZWN0aW9uLCBhdHRlbXB0KTtcblxuICAgIGlmIChhdHRlbXB0LmFsbG93ZWQpIHtcbiAgICAgIGNvbnN0IG8gPSBhd2FpdCB0aGlzLl9sb2dpblVzZXIoXG4gICAgICAgIG1ldGhvZEludm9jYXRpb24sXG4gICAgICAgIHJlc3VsdC51c2VySWQsXG4gICAgICAgIHJlc3VsdC5zdGFtcGVkTG9naW5Ub2tlblxuICAgICAgKVxuICAgICAgY29uc3QgcmV0ID0ge1xuICAgICAgICAuLi5vLFxuICAgICAgICAuLi5yZXN1bHQub3B0aW9uc1xuICAgICAgfTtcbiAgICAgIHJldC50eXBlID0gYXR0ZW1wdC50eXBlO1xuICAgICAgYXdhaXQgdGhpcy5fc3VjY2Vzc2Z1bExvZ2luKG1ldGhvZEludm9jYXRpb24uY29ubmVjdGlvbiwgYXR0ZW1wdCk7XG4gICAgICByZXR1cm4gcmV0O1xuICAgIH1cbiAgICBlbHNlIHtcbiAgICAgIGF3YWl0IHRoaXMuX2ZhaWxlZExvZ2luKG1ldGhvZEludm9jYXRpb24uY29ubmVjdGlvbiwgYXR0ZW1wdCk7XG4gICAgICB0aHJvdyBhdHRlbXB0LmVycm9yO1xuICAgIH1cbiAgfTtcblxuICAvLyBBbGwgc2VydmljZSBzcGVjaWZpYyBsb2dpbiBtZXRob2RzIHNob3VsZCBnbyB0aHJvdWdoIHRoaXMgZnVuY3Rpb24uXG4gIC8vIEVuc3VyZSB0aGF0IHRocm93biBleGNlcHRpb25zIGFyZSBjYXVnaHQgYW5kIHRoYXQgbG9naW4gaG9va1xuICAvLyBjYWxsYmFja3MgYXJlIHN0aWxsIGNhbGxlZC5cbiAgLy9cbiAgYXN5bmMgX2xvZ2luTWV0aG9kKFxuICAgIG1ldGhvZEludm9jYXRpb24sXG4gICAgbWV0aG9kTmFtZSxcbiAgICBtZXRob2RBcmdzLFxuICAgIHR5cGUsXG4gICAgZm5cbiAgKSB7XG4gICAgcmV0dXJuIHRoaXMuX2F0dGVtcHRMb2dpbihcbiAgICAgIG1ldGhvZEludm9jYXRpb24sXG4gICAgICBtZXRob2ROYW1lLFxuICAgICAgbWV0aG9kQXJncyxcbiAgICAgIGF3YWl0IHRyeUxvZ2luTWV0aG9kKHR5cGUsIGZuKVxuICAgICk7XG4gIH07XG5cblxuICAvLyBSZXBvcnQgYSBsb2dpbiBhdHRlbXB0IGZhaWxlZCBvdXRzaWRlIHRoZSBjb250ZXh0IG9mIGEgbm9ybWFsIGxvZ2luXG4gIC8vIG1ldGhvZC4gVGhpcyBpcyBmb3IgdXNlIGluIHRoZSBjYXNlIHdoZXJlIHRoZXJlIGlzIGEgbXVsdGktc3RlcCBsb2dpblxuICAvLyBwcm9jZWR1cmUgKGVnIFNSUCBiYXNlZCBwYXNzd29yZCBsb2dpbikuIElmIGEgbWV0aG9kIGVhcmx5IGluIHRoZVxuICAvLyBjaGFpbiBmYWlscywgaXQgc2hvdWxkIGNhbGwgdGhpcyBmdW5jdGlvbiB0byByZXBvcnQgYSBmYWlsdXJlLiBUaGVyZVxuICAvLyBpcyBubyBjb3JyZXNwb25kaW5nIG1ldGhvZCBmb3IgYSBzdWNjZXNzZnVsIGxvZ2luOyBtZXRob2RzIHRoYXQgY2FuXG4gIC8vIHN1Y2NlZWQgYXQgbG9nZ2luZyBhIHVzZXIgaW4gc2hvdWxkIGFsd2F5cyBiZSBhY3R1YWwgbG9naW4gbWV0aG9kc1xuICAvLyAodXNpbmcgZWl0aGVyIEFjY291bnRzLl9sb2dpbk1ldGhvZCBvciBBY2NvdW50cy5yZWdpc3RlckxvZ2luSGFuZGxlcikuXG4gIGFzeW5jIF9yZXBvcnRMb2dpbkZhaWx1cmUoXG4gICAgbWV0aG9kSW52b2NhdGlvbixcbiAgICBtZXRob2ROYW1lLFxuICAgIG1ldGhvZEFyZ3MsXG4gICAgcmVzdWx0XG4gICkge1xuICAgIGNvbnN0IGF0dGVtcHQgPSB7XG4gICAgICB0eXBlOiByZXN1bHQudHlwZSB8fCBcInVua25vd25cIixcbiAgICAgIGFsbG93ZWQ6IGZhbHNlLFxuICAgICAgZXJyb3I6IHJlc3VsdC5lcnJvcixcbiAgICAgIG1ldGhvZE5hbWU6IG1ldGhvZE5hbWUsXG4gICAgICBtZXRob2RBcmd1bWVudHM6IEFycmF5LmZyb20obWV0aG9kQXJncylcbiAgICB9O1xuXG4gICAgaWYgKHJlc3VsdC51c2VySWQpIHtcbiAgICAgIGF0dGVtcHQudXNlciA9IHRoaXMudXNlcnMuZmluZE9uZUFzeW5jKHJlc3VsdC51c2VySWQsIHtmaWVsZHM6IHRoaXMuX29wdGlvbnMuZGVmYXVsdEZpZWxkU2VsZWN0b3J9KTtcbiAgICB9XG5cbiAgICBhd2FpdCB0aGlzLl92YWxpZGF0ZUxvZ2luKG1ldGhvZEludm9jYXRpb24uY29ubmVjdGlvbiwgYXR0ZW1wdCk7XG4gICAgYXdhaXQgdGhpcy5fZmFpbGVkTG9naW4obWV0aG9kSW52b2NhdGlvbi5jb25uZWN0aW9uLCBhdHRlbXB0KTtcblxuICAgIC8vIF92YWxpZGF0ZUxvZ2luIG1heSBtdXRhdGUgYXR0ZW1wdCB0byBzZXQgYSBuZXcgZXJyb3IgbWVzc2FnZS4gUmV0dXJuXG4gICAgLy8gdGhlIG1vZGlmaWVkIHZlcnNpb24uXG4gICAgcmV0dXJuIGF0dGVtcHQ7XG4gIH07XG5cbiAgLy8vXG4gIC8vLyBMT0dJTiBIQU5ETEVSU1xuICAvLy9cblxuICAvKipcbiAgICogQHN1bW1hcnkgUmVnaXN0ZXJzIGEgbmV3IGxvZ2luIGhhbmRsZXIuXG4gICAqIEBsb2N1cyBTZXJ2ZXJcbiAgICogQHBhcmFtIHtTdHJpbmd9IFtuYW1lXSBUaGUgdHlwZSBvZiBsb2dpbiBtZXRob2QgbGlrZSBvYXV0aCwgcGFzc3dvcmQsIGV0Yy5cbiAgICogQHBhcmFtIHtGdW5jdGlvbn0gaGFuZGxlciBBIGZ1bmN0aW9uIHRoYXQgcmVjZWl2ZXMgYW4gb3B0aW9ucyBvYmplY3RcbiAgICogKGFzIHBhc3NlZCBhcyBhbiBhcmd1bWVudCB0byB0aGUgYGxvZ2luYCBtZXRob2QpIGFuZCByZXR1cm5zIG9uZSBvZlxuICAgKiBgdW5kZWZpbmVkYCwgbWVhbmluZyBkb24ndCBoYW5kbGUgb3IgYSBsb2dpbiBtZXRob2QgcmVzdWx0IG9iamVjdC5cbiAgICovXG4gIHJlZ2lzdGVyTG9naW5IYW5kbGVyKG5hbWUsIGhhbmRsZXIpIHtcbiAgICBpZiAoISBoYW5kbGVyKSB7XG4gICAgICBoYW5kbGVyID0gbmFtZTtcbiAgICAgIG5hbWUgPSBudWxsO1xuICAgIH1cblxuICAgIHRoaXMuX2xvZ2luSGFuZGxlcnMucHVzaCh7XG4gICAgICBuYW1lOiBuYW1lLFxuICAgICAgaGFuZGxlcjogTWV0ZW9yLndyYXBGbihoYW5kbGVyKVxuICAgIH0pO1xuICB9O1xuXG5cbiAgLy8gQ2hlY2tzIGEgdXNlcidzIGNyZWRlbnRpYWxzIGFnYWluc3QgYWxsIHRoZSByZWdpc3RlcmVkIGxvZ2luXG4gIC8vIGhhbmRsZXJzLCBhbmQgcmV0dXJucyBhIGxvZ2luIHRva2VuIGlmIHRoZSBjcmVkZW50aWFscyBhcmUgdmFsaWQuIEl0XG4gIC8vIGlzIGxpa2UgdGhlIGxvZ2luIG1ldGhvZCwgZXhjZXB0IHRoYXQgaXQgZG9lc24ndCBzZXQgdGhlIGxvZ2dlZC1pblxuICAvLyB1c2VyIG9uIHRoZSBjb25uZWN0aW9uLiBUaHJvd3MgYSBNZXRlb3IuRXJyb3IgaWYgbG9nZ2luZyBpbiBmYWlscyxcbiAgLy8gaW5jbHVkaW5nIHRoZSBjYXNlIHdoZXJlIG5vbmUgb2YgdGhlIGxvZ2luIGhhbmRsZXJzIGhhbmRsZWQgdGhlIGxvZ2luXG4gIC8vIHJlcXVlc3QuIE90aGVyd2lzZSwgcmV0dXJucyB7aWQ6IHVzZXJJZCwgdG9rZW46ICosIHRva2VuRXhwaXJlczogKn0uXG4gIC8vXG4gIC8vIEZvciBleGFtcGxlLCBpZiB5b3Ugd2FudCB0byBsb2dpbiB3aXRoIGEgcGxhaW50ZXh0IHBhc3N3b3JkLCBgb3B0aW9uc2AgY291bGQgYmVcbiAgLy8gICB7IHVzZXI6IHsgdXNlcm5hbWU6IDx1c2VybmFtZT4gfSwgcGFzc3dvcmQ6IDxwYXNzd29yZD4gfSwgb3JcbiAgLy8gICB7IHVzZXI6IHsgZW1haWw6IDxlbWFpbD4gfSwgcGFzc3dvcmQ6IDxwYXNzd29yZD4gfS5cblxuICAvLyBUcnkgYWxsIG9mIHRoZSByZWdpc3RlcmVkIGxvZ2luIGhhbmRsZXJzIHVudGlsIG9uZSBvZiB0aGVtIGRvZXNuJ3RcbiAgLy8gcmV0dXJuIGB1bmRlZmluZWRgLCBtZWFuaW5nIGl0IGhhbmRsZWQgdGhpcyBjYWxsIHRvIGBsb2dpbmAuIFJldHVyblxuICAvLyB0aGF0IHJldHVybiB2YWx1ZS5cbiAgYXN5bmMgX3J1bkxvZ2luSGFuZGxlcnMobWV0aG9kSW52b2NhdGlvbiwgb3B0aW9ucykge1xuICAgIGZvciAobGV0IGhhbmRsZXIgb2YgdGhpcy5fbG9naW5IYW5kbGVycykge1xuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgdHJ5TG9naW5NZXRob2QoaGFuZGxlci5uYW1lLCBhc3luYyAoKSA9PlxuICAgICAgICBhd2FpdCBoYW5kbGVyLmhhbmRsZXIuY2FsbChtZXRob2RJbnZvY2F0aW9uLCBvcHRpb25zKVxuICAgICAgKTtcblxuICAgICAgaWYgKHJlc3VsdCkge1xuICAgICAgICByZXR1cm4gcmVzdWx0O1xuICAgICAgfVxuXG4gICAgICBpZiAocmVzdWx0ICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgdGhyb3cgbmV3IE1ldGVvci5FcnJvcihcbiAgICAgICAgICA0MDAsXG4gICAgICAgICAgJ0EgbG9naW4gaGFuZGxlciBzaG91bGQgcmV0dXJuIGEgcmVzdWx0IG9yIHVuZGVmaW5lZCdcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4ge1xuICAgICAgdHlwZTogbnVsbCxcbiAgICAgIGVycm9yOiBuZXcgTWV0ZW9yLkVycm9yKDQwMCwgXCJVbnJlY29nbml6ZWQgb3B0aW9ucyBmb3IgbG9naW4gcmVxdWVzdFwiKVxuICAgIH07XG4gIH07XG5cbiAgLy8gRGVsZXRlcyB0aGUgZ2l2ZW4gbG9naW5Ub2tlbiBmcm9tIHRoZSBkYXRhYmFzZS5cbiAgLy9cbiAgLy8gRm9yIG5ldy1zdHlsZSBoYXNoZWQgdG9rZW4sIHRoaXMgd2lsbCBjYXVzZSBhbGwgY29ubmVjdGlvbnNcbiAgLy8gYXNzb2NpYXRlZCB3aXRoIHRoZSB0b2tlbiB0byBiZSBjbG9zZWQuXG4gIC8vXG4gIC8vIEFueSBjb25uZWN0aW9ucyBhc3NvY2lhdGVkIHdpdGggb2xkLXN0eWxlIHVuaGFzaGVkIHRva2VucyB3aWxsIGJlXG4gIC8vIGluIHRoZSBwcm9jZXNzIG9mIGJlY29taW5nIGFzc29jaWF0ZWQgd2l0aCBoYXNoZWQgdG9rZW5zIGFuZCB0aGVuXG4gIC8vIHRoZXknbGwgZ2V0IGNsb3NlZC5cbiAgYXN5bmMgZGVzdHJveVRva2VuKHVzZXJJZCwgbG9naW5Ub2tlbikge1xuICAgIGF3YWl0IHRoaXMudXNlcnMudXBkYXRlQXN5bmModXNlcklkLCB7XG4gICAgICAkcHVsbDoge1xuICAgICAgICBcInNlcnZpY2VzLnJlc3VtZS5sb2dpblRva2Vuc1wiOiB7XG4gICAgICAgICAgJG9yOiBbXG4gICAgICAgICAgICB7IGhhc2hlZFRva2VuOiBsb2dpblRva2VuIH0sXG4gICAgICAgICAgICB7IHRva2VuOiBsb2dpblRva2VuIH1cbiAgICAgICAgICBdXG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfTtcblxuICBfaW5pdFNlcnZlck1ldGhvZHMoKSB7XG4gICAgLy8gVGhlIG1ldGhvZHMgY3JlYXRlZCBpbiB0aGlzIGZ1bmN0aW9uIG5lZWQgdG8gYmUgY3JlYXRlZCBoZXJlIHNvIHRoYXRcbiAgICAvLyB0aGlzIHZhcmlhYmxlIGlzIGF2YWlsYWJsZSBpbiB0aGVpciBzY29wZS5cbiAgICBjb25zdCBhY2NvdW50cyA9IHRoaXM7XG5cbiAgICAvLyBUaGlzIG9iamVjdCB3aWxsIGJlIHBvcHVsYXRlZCB3aXRoIG1ldGhvZHMgYW5kIHRoZW4gcGFzc2VkIHRvXG4gICAgLy8gYWNjb3VudHMuX3NlcnZlci5tZXRob2RzIGZ1cnRoZXIgYmVsb3cuXG4gICAgY29uc3QgbWV0aG9kcyA9IHt9O1xuXG4gICAgLy8gQHJldHVybnMge09iamVjdHxudWxsfVxuICAgIC8vICAgSWYgc3VjY2Vzc2Z1bCwgcmV0dXJucyB7dG9rZW46IHJlY29ubmVjdFRva2VuLCBpZDogdXNlcklkfVxuICAgIC8vICAgSWYgdW5zdWNjZXNzZnVsIChmb3IgZXhhbXBsZSwgaWYgdGhlIHVzZXIgY2xvc2VkIHRoZSBvYXV0aCBsb2dpbiBwb3B1cCksXG4gICAgLy8gICAgIHRocm93cyBhbiBlcnJvciBkZXNjcmliaW5nIHRoZSByZWFzb25cbiAgICBtZXRob2RzLmxvZ2luID0gYXN5bmMgZnVuY3Rpb24gKG9wdGlvbnMpIHtcbiAgICAgIC8vIExvZ2luIGhhbmRsZXJzIHNob3VsZCByZWFsbHkgYWxzbyBjaGVjayB3aGF0ZXZlciBmaWVsZCB0aGV5IGxvb2sgYXQgaW5cbiAgICAgIC8vIG9wdGlvbnMsIGJ1dCB3ZSBkb24ndCBlbmZvcmNlIGl0LlxuICAgICAgY2hlY2sob3B0aW9ucywgT2JqZWN0KTtcblxuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgYWNjb3VudHMuX3J1bkxvZ2luSGFuZGxlcnModGhpcywgb3B0aW9ucyk7XG4gICAgICAvL2NvbnNvbGUubG9nKHtyZXN1bHR9KTtcblxuICAgICAgcmV0dXJuIGFjY291bnRzLl9hdHRlbXB0TG9naW4odGhpcywgXCJsb2dpblwiLCBhcmd1bWVudHMsIHJlc3VsdCk7XG4gICAgfTtcblxuICAgIG1ldGhvZHMubG9nb3V0ID0gYXN5bmMgZnVuY3Rpb24gKCkge1xuICAgICAgY29uc3QgdG9rZW4gPSBhY2NvdW50cy5fZ2V0TG9naW5Ub2tlbih0aGlzLmNvbm5lY3Rpb24uaWQpO1xuICAgICAgYWNjb3VudHMuX3NldExvZ2luVG9rZW4odGhpcy51c2VySWQsIHRoaXMuY29ubmVjdGlvbiwgbnVsbCk7XG4gICAgICBpZiAodG9rZW4gJiYgdGhpcy51c2VySWQpIHtcbiAgICAgICBhd2FpdCBhY2NvdW50cy5kZXN0cm95VG9rZW4odGhpcy51c2VySWQsIHRva2VuKTtcbiAgICAgIH1cbiAgICAgIGF3YWl0IGFjY291bnRzLl9zdWNjZXNzZnVsTG9nb3V0KHRoaXMuY29ubmVjdGlvbiwgdGhpcy51c2VySWQpO1xuICAgICAgYXdhaXQgdGhpcy5zZXRVc2VySWQobnVsbCk7XG4gICAgfTtcblxuICAgIC8vIExvZ3Mgb3V0IHRoZSBjdXJyZW50IHVzZXIgYW5kIGNsb3NlcyBhbGwgdGhlIGNvbm5lY3Rpb25zXG4gICAgLy8gYXNzb2NpYXRlZCB3aXRoIHRoZSB1c2VyLlxuICAgIC8vXG4gICAgbWV0aG9kcy5sb2dvdXRBbGxDbGllbnRzID0gYXN5bmMgZnVuY3Rpb24oKSB7XG4gICAgICBjb25zdCBsb2dvdXRVc2VySWQgPSB0aGlzLnVzZXJJZDtcbiAgICAgIGFjY291bnRzLl9zZXRMb2dpblRva2VuKGxvZ291dFVzZXJJZCwgdGhpcy5jb25uZWN0aW9uLCBudWxsKTtcbiAgICAgIGFjY291bnRzLl9jbGVhckFsbExvZ2luVG9rZW5zKGxvZ291dFVzZXJJZCk7XG4gICAgICBhd2FpdCBhY2NvdW50cy5fc3VjY2Vzc2Z1bExvZ291dCh0aGlzLmNvbm5lY3Rpb24sIGxvZ291dFVzZXJJZCk7XG4gICAgICBhd2FpdCB0aGlzLnNldFVzZXJJZChudWxsKTtcbiAgICB9O1xuXG4gICAgLy8gR2VuZXJhdGVzIGEgbmV3IGxvZ2luIHRva2VuIHdpdGggdGhlIHNhbWUgZXhwaXJhdGlvbiBhcyB0aGVcbiAgICAvLyBjb25uZWN0aW9uJ3MgY3VycmVudCB0b2tlbiBhbmQgc2F2ZXMgaXQgdG8gdGhlIGRhdGFiYXNlLiBBc3NvY2lhdGVzXG4gICAgLy8gdGhlIGNvbm5lY3Rpb24gd2l0aCB0aGlzIG5ldyB0b2tlbiBhbmQgcmV0dXJucyBpdC4gVGhyb3dzIGFuIGVycm9yXG4gICAgLy8gaWYgY2FsbGVkIG9uIGEgY29ubmVjdGlvbiB0aGF0IGlzbid0IGxvZ2dlZCBpbi5cbiAgICAvL1xuICAgIC8vIEByZXR1cm5zIE9iamVjdFxuICAgIC8vICAgSWYgc3VjY2Vzc2Z1bCwgcmV0dXJucyB7IHRva2VuOiA8bmV3IHRva2VuPiwgaWQ6IDx1c2VyIGlkPixcbiAgICAvLyAgIHRva2VuRXhwaXJlczogPGV4cGlyYXRpb24gZGF0ZT4gfS5cbiAgICBtZXRob2RzLmdldE5ld1Rva2VuID0gYXN5bmMgZnVuY3Rpb24gKCkge1xuICAgICAgY29uc3QgdXNlciA9IGF3YWl0IGFjY291bnRzLnVzZXJzLmZpbmRPbmVBc3luYyh0aGlzLnVzZXJJZCwge1xuICAgICAgICBmaWVsZHM6IHsgXCJzZXJ2aWNlcy5yZXN1bWUubG9naW5Ub2tlbnNcIjogMSB9XG4gICAgICB9KTtcbiAgICAgIGlmICghIHRoaXMudXNlcklkIHx8ICEgdXNlcikge1xuICAgICAgICB0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKFwiWW91IGFyZSBub3QgbG9nZ2VkIGluLlwiKTtcbiAgICAgIH1cbiAgICAgIC8vIEJlIGNhcmVmdWwgbm90IHRvIGdlbmVyYXRlIGEgbmV3IHRva2VuIHRoYXQgaGFzIGEgbGF0ZXJcbiAgICAgIC8vIGV4cGlyYXRpb24gdGhhbiB0aGUgY3VycmVuIHRva2VuLiBPdGhlcndpc2UsIGEgYmFkIGd1eSB3aXRoIGFcbiAgICAgIC8vIHN0b2xlbiB0b2tlbiBjb3VsZCB1c2UgdGhpcyBtZXRob2QgdG8gc3RvcCBoaXMgc3RvbGVuIHRva2VuIGZyb21cbiAgICAgIC8vIGV2ZXIgZXhwaXJpbmcuXG4gICAgICBjb25zdCBjdXJyZW50SGFzaGVkVG9rZW4gPSBhY2NvdW50cy5fZ2V0TG9naW5Ub2tlbih0aGlzLmNvbm5lY3Rpb24uaWQpO1xuICAgICAgY29uc3QgY3VycmVudFN0YW1wZWRUb2tlbiA9IHVzZXIuc2VydmljZXMucmVzdW1lLmxvZ2luVG9rZW5zLmZpbmQoXG4gICAgICAgIHN0YW1wZWRUb2tlbiA9PiBzdGFtcGVkVG9rZW4uaGFzaGVkVG9rZW4gPT09IGN1cnJlbnRIYXNoZWRUb2tlblxuICAgICAgKTtcbiAgICAgIGlmICghIGN1cnJlbnRTdGFtcGVkVG9rZW4pIHsgLy8gc2FmZXR5IGJlbHQ6IHRoaXMgc2hvdWxkIG5ldmVyIGhhcHBlblxuICAgICAgICB0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKFwiSW52YWxpZCBsb2dpbiB0b2tlblwiKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG5ld1N0YW1wZWRUb2tlbiA9IGFjY291bnRzLl9nZW5lcmF0ZVN0YW1wZWRMb2dpblRva2VuKCk7XG4gICAgICBuZXdTdGFtcGVkVG9rZW4ud2hlbiA9IGN1cnJlbnRTdGFtcGVkVG9rZW4ud2hlbjtcbiAgICAgIGF3YWl0IGFjY291bnRzLl9pbnNlcnRMb2dpblRva2VuKHRoaXMudXNlcklkLCBuZXdTdGFtcGVkVG9rZW4pO1xuICAgICAgcmV0dXJuIGFjY291bnRzLl9sb2dpblVzZXIodGhpcywgdGhpcy51c2VySWQsIG5ld1N0YW1wZWRUb2tlbik7XG4gICAgfTtcblxuICAgIC8vIFJlbW92ZXMgYWxsIHRva2VucyBleGNlcHQgdGhlIHRva2VuIGFzc29jaWF0ZWQgd2l0aCB0aGUgY3VycmVudFxuICAgIC8vIGNvbm5lY3Rpb24uIFRocm93cyBhbiBlcnJvciBpZiB0aGUgY29ubmVjdGlvbiBpcyBub3QgbG9nZ2VkXG4gICAgLy8gaW4uIFJldHVybnMgbm90aGluZyBvbiBzdWNjZXNzLlxuICAgIG1ldGhvZHMucmVtb3ZlT3RoZXJUb2tlbnMgPSBhc3luYyBmdW5jdGlvbiAoKSB7XG4gICAgICBpZiAoISB0aGlzLnVzZXJJZCkge1xuICAgICAgICB0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKFwiWW91IGFyZSBub3QgbG9nZ2VkIGluLlwiKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGN1cnJlbnRUb2tlbiA9IGFjY291bnRzLl9nZXRMb2dpblRva2VuKHRoaXMuY29ubmVjdGlvbi5pZCk7XG4gICAgICBhd2FpdCBhY2NvdW50cy51c2Vycy51cGRhdGVBc3luYyh0aGlzLnVzZXJJZCwge1xuICAgICAgICAkcHVsbDoge1xuICAgICAgICAgIFwic2VydmljZXMucmVzdW1lLmxvZ2luVG9rZW5zXCI6IHsgaGFzaGVkVG9rZW46IHsgJG5lOiBjdXJyZW50VG9rZW4gfSB9XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH07XG5cbiAgICAvLyBBbGxvdyBhIG9uZS10aW1lIGNvbmZpZ3VyYXRpb24gZm9yIGEgbG9naW4gc2VydmljZS4gTW9kaWZpY2F0aW9uc1xuICAgIC8vIHRvIHRoaXMgY29sbGVjdGlvbiBhcmUgYWxzbyBhbGxvd2VkIGluIGluc2VjdXJlIG1vZGUuXG4gICAgbWV0aG9kcy5jb25maWd1cmVMb2dpblNlcnZpY2UgPSBhc3luYyAob3B0aW9ucykgPT4ge1xuICAgICAgY2hlY2sob3B0aW9ucywgTWF0Y2guT2JqZWN0SW5jbHVkaW5nKHtzZXJ2aWNlOiBTdHJpbmd9KSk7XG4gICAgICAvLyBEb24ndCBsZXQgcmFuZG9tIHVzZXJzIGNvbmZpZ3VyZSBhIHNlcnZpY2Ugd2UgaGF2ZW4ndCBhZGRlZCB5ZXQgKHNvXG4gICAgICAvLyB0aGF0IHdoZW4gd2UgZG8gbGF0ZXIgYWRkIGl0LCBpdCdzIHNldCB1cCB3aXRoIHRoZWlyIGNvbmZpZ3VyYXRpb25cbiAgICAgIC8vIGluc3RlYWQgb2Ygb3VycykuXG4gICAgICAvLyBYWFggaWYgc2VydmljZSBjb25maWd1cmF0aW9uIGlzIG9hdXRoLXNwZWNpZmljIHRoZW4gdGhpcyBjb2RlIHNob3VsZFxuICAgICAgLy8gICAgIGJlIGluIGFjY291bnRzLW9hdXRoOyBpZiBpdCdzIG5vdCB0aGVuIHRoZSByZWdpc3RyeSBzaG91bGQgYmVcbiAgICAgIC8vICAgICBpbiB0aGlzIHBhY2thZ2VcbiAgICAgIGlmICghKGFjY291bnRzLm9hdXRoXG4gICAgICAgICYmIGFjY291bnRzLm9hdXRoLnNlcnZpY2VOYW1lcygpLmluY2x1ZGVzKG9wdGlvbnMuc2VydmljZSkpKSB7XG4gICAgICAgIHRocm93IG5ldyBNZXRlb3IuRXJyb3IoNDAzLCBcIlNlcnZpY2UgdW5rbm93blwiKTtcbiAgICAgIH1cblxuICAgICAgaWYgKFBhY2thZ2VbJ3NlcnZpY2UtY29uZmlndXJhdGlvbiddKSB7XG4gICAgICAgIGNvbnN0IHsgU2VydmljZUNvbmZpZ3VyYXRpb24gfSA9IFBhY2thZ2VbJ3NlcnZpY2UtY29uZmlndXJhdGlvbiddO1xuICAgICAgICBjb25zdCBzZXJ2aWNlID0gYXdhaXQgU2VydmljZUNvbmZpZ3VyYXRpb24uY29uZmlndXJhdGlvbnMuZmluZE9uZUFzeW5jKHtzZXJ2aWNlOiBvcHRpb25zLnNlcnZpY2V9KVxuICAgICAgICBpZiAoc2VydmljZSlcbiAgICAgICAgICB0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKDQwMywgYFNlcnZpY2UgJHtvcHRpb25zLnNlcnZpY2V9IGFscmVhZHkgY29uZmlndXJlZGApO1xuXG4gICAgICAgIGlmIChQYWNrYWdlW1wib2F1dGgtZW5jcnlwdGlvblwiXSkge1xuICAgICAgICAgIGNvbnN0IHsgT0F1dGhFbmNyeXB0aW9uIH0gPSBQYWNrYWdlW1wib2F1dGgtZW5jcnlwdGlvblwiXVxuICAgICAgICAgIGlmIChoYXNPd24uY2FsbChvcHRpb25zLCAnc2VjcmV0JykgJiYgT0F1dGhFbmNyeXB0aW9uLmtleUlzTG9hZGVkKCkpXG4gICAgICAgICAgICBvcHRpb25zLnNlY3JldCA9IE9BdXRoRW5jcnlwdGlvbi5zZWFsKG9wdGlvbnMuc2VjcmV0KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGF3YWl0IFNlcnZpY2VDb25maWd1cmF0aW9uLmNvbmZpZ3VyYXRpb25zLmluc2VydEFzeW5jKG9wdGlvbnMpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICBhY2NvdW50cy5fc2VydmVyLm1ldGhvZHMobWV0aG9kcyk7XG4gIH07XG5cbiAgX2luaXRBY2NvdW50RGF0YUhvb2tzKCkge1xuICAgIHRoaXMuX3NlcnZlci5vbkNvbm5lY3Rpb24oY29ubmVjdGlvbiA9PiB7XG4gICAgICB0aGlzLl9hY2NvdW50RGF0YVtjb25uZWN0aW9uLmlkXSA9IHtcbiAgICAgICAgY29ubmVjdGlvbjogY29ubmVjdGlvblxuICAgICAgfTtcblxuICAgICAgY29ubmVjdGlvbi5vbkNsb3NlKCgpID0+IHtcbiAgICAgICAgdGhpcy5fcmVtb3ZlVG9rZW5Gcm9tQ29ubmVjdGlvbihjb25uZWN0aW9uLmlkKTtcbiAgICAgICAgZGVsZXRlIHRoaXMuX2FjY291bnREYXRhW2Nvbm5lY3Rpb24uaWRdO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH07XG5cbiAgX2luaXRTZXJ2ZXJQdWJsaWNhdGlvbnMoKSB7XG4gICAgLy8gQnJpbmcgaW50byBsZXhpY2FsIHNjb3BlIGZvciBwdWJsaXNoIGNhbGxiYWNrcyB0aGF0IG5lZWQgYHRoaXNgXG4gICAgY29uc3QgeyB1c2VycywgX2F1dG9wdWJsaXNoRmllbGRzLCBfZGVmYXVsdFB1Ymxpc2hGaWVsZHMgfSA9IHRoaXM7XG5cbiAgICAvLyBQdWJsaXNoIGFsbCBsb2dpbiBzZXJ2aWNlIGNvbmZpZ3VyYXRpb24gZmllbGRzIG90aGVyIHRoYW4gc2VjcmV0LlxuICAgIHRoaXMuX3NlcnZlci5wdWJsaXNoKFwibWV0ZW9yLmxvZ2luU2VydmljZUNvbmZpZ3VyYXRpb25cIiwgZnVuY3Rpb24oKSB7XG4gICAgICBpZiAoUGFja2FnZVsnc2VydmljZS1jb25maWd1cmF0aW9uJ10pIHtcbiAgICAgICAgY29uc3QgeyBTZXJ2aWNlQ29uZmlndXJhdGlvbiB9ID0gUGFja2FnZVsnc2VydmljZS1jb25maWd1cmF0aW9uJ107XG4gICAgICAgIHJldHVybiBTZXJ2aWNlQ29uZmlndXJhdGlvbi5jb25maWd1cmF0aW9ucy5maW5kKHt9LCB7ZmllbGRzOiB7c2VjcmV0OiAwfX0pO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWFkeSgpO1xuICAgIH0sIHtpc19hdXRvOiB0cnVlfSk7IC8vIG5vdCB0ZWNobmljYWxseSBhdXRvcHVibGlzaCwgYnV0IHN0b3BzIHRoZSB3YXJuaW5nLlxuXG4gICAgLy8gVXNlIE1ldGVvci5zdGFydHVwIHRvIGdpdmUgb3RoZXIgcGFja2FnZXMgYSBjaGFuY2UgdG8gY2FsbFxuICAgIC8vIHNldERlZmF1bHRQdWJsaXNoRmllbGRzLlxuICAgIE1ldGVvci5zdGFydHVwKCgpID0+IHtcbiAgICAgIC8vIE1lcmdlIGN1c3RvbSBmaWVsZHMgc2VsZWN0b3IgYW5kIGRlZmF1bHQgcHVibGlzaCBmaWVsZHMgc28gdGhhdCB0aGUgY2xpZW50XG4gICAgICAvLyBnZXRzIGFsbCB0aGUgbmVjZXNzYXJ5IGZpZWxkcyB0byBydW4gcHJvcGVybHlcbiAgICAgIGNvbnN0IGN1c3RvbUZpZWxkcyA9IHRoaXMuX2FkZERlZmF1bHRGaWVsZFNlbGVjdG9yKCkuZmllbGRzIHx8IHt9O1xuICAgICAgY29uc3Qga2V5cyA9IE9iamVjdC5rZXlzKGN1c3RvbUZpZWxkcyk7XG4gICAgICAvLyBJZiB0aGUgY3VzdG9tIGZpZWxkcyBhcmUgbmVnYXRpdmUsIHRoZW4gaWdub3JlIHRoZW0gYW5kIG9ubHkgc2VuZCB0aGUgbmVjZXNzYXJ5IGZpZWxkc1xuICAgICAgY29uc3QgZmllbGRzID0ga2V5cy5sZW5ndGggPiAwICYmIGN1c3RvbUZpZWxkc1trZXlzWzBdXSA/IHtcbiAgICAgICAgLi4udGhpcy5fYWRkRGVmYXVsdEZpZWxkU2VsZWN0b3IoKS5maWVsZHMsXG4gICAgICAgIC4uLl9kZWZhdWx0UHVibGlzaEZpZWxkcy5wcm9qZWN0aW9uXG4gICAgICB9IDogX2RlZmF1bHRQdWJsaXNoRmllbGRzLnByb2plY3Rpb25cbiAgICAgIC8vIFB1Ymxpc2ggdGhlIGN1cnJlbnQgdXNlcidzIHJlY29yZCB0byB0aGUgY2xpZW50LlxuICAgICAgdGhpcy5fc2VydmVyLnB1Ymxpc2gobnVsbCwgZnVuY3Rpb24gKCkge1xuICAgICAgICBpZiAodGhpcy51c2VySWQpIHtcbiAgICAgICAgICByZXR1cm4gdXNlcnMuZmluZCh7XG4gICAgICAgICAgICBfaWQ6IHRoaXMudXNlcklkXG4gICAgICAgICAgfSwge1xuICAgICAgICAgICAgZmllbGRzLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBudWxsO1xuICAgICAgICB9XG4gICAgICB9LCAvKnN1cHByZXNzIGF1dG9wdWJsaXNoIHdhcm5pbmcqL3tpc19hdXRvOiB0cnVlfSk7XG4gICAgfSk7XG5cbiAgICAvLyBVc2UgTWV0ZW9yLnN0YXJ0dXAgdG8gZ2l2ZSBvdGhlciBwYWNrYWdlcyBhIGNoYW5jZSB0byBjYWxsXG4gICAgLy8gYWRkQXV0b3B1Ymxpc2hGaWVsZHMuXG4gICAgUGFja2FnZS5hdXRvcHVibGlzaCAmJiBNZXRlb3Iuc3RhcnR1cCgoKSA9PiB7XG4gICAgICAvLyBbJ3Byb2ZpbGUnLCAndXNlcm5hbWUnXSAtPiB7cHJvZmlsZTogMSwgdXNlcm5hbWU6IDF9XG4gICAgICBjb25zdCB0b0ZpZWxkU2VsZWN0b3IgPSBmaWVsZHMgPT4gZmllbGRzLnJlZHVjZSgocHJldiwgZmllbGQpID0+IChcbiAgICAgICAgICB7IC4uLnByZXYsIFtmaWVsZF06IDEgfSksXG4gICAgICAgIHt9XG4gICAgICApO1xuICAgICAgdGhpcy5fc2VydmVyLnB1Ymxpc2gobnVsbCwgZnVuY3Rpb24gKCkge1xuICAgICAgICBpZiAodGhpcy51c2VySWQpIHtcbiAgICAgICAgICByZXR1cm4gdXNlcnMuZmluZCh7IF9pZDogdGhpcy51c2VySWQgfSwge1xuICAgICAgICAgICAgZmllbGRzOiB0b0ZpZWxkU2VsZWN0b3IoX2F1dG9wdWJsaXNoRmllbGRzLmxvZ2dlZEluVXNlciksXG4gICAgICAgICAgfSlcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfSwgLypzdXBwcmVzcyBhdXRvcHVibGlzaCB3YXJuaW5nKi97aXNfYXV0bzogdHJ1ZX0pO1xuXG4gICAgICAvLyBYWFggdGhpcyBwdWJsaXNoIGlzIG5laXRoZXIgZGVkdXAtYWJsZSBub3IgaXMgaXQgb3B0aW1pemVkIGJ5IG91ciBzcGVjaWFsXG4gICAgICAvLyB0cmVhdG1lbnQgb2YgcXVlcmllcyBvbiBhIHNwZWNpZmljIF9pZC4gVGhlcmVmb3JlIHRoaXMgd2lsbCBoYXZlIE8obl4yKVxuICAgICAgLy8gcnVuLXRpbWUgcGVyZm9ybWFuY2UgZXZlcnkgdGltZSBhIHVzZXIgZG9jdW1lbnQgaXMgY2hhbmdlZCAoZWcgc29tZW9uZVxuICAgICAgLy8gbG9nZ2luZyBpbikuIElmIHRoaXMgaXMgYSBwcm9ibGVtLCB3ZSBjYW4gaW5zdGVhZCB3cml0ZSBhIG1hbnVhbCBwdWJsaXNoXG4gICAgICAvLyBmdW5jdGlvbiB3aGljaCBmaWx0ZXJzIG91dCBmaWVsZHMgYmFzZWQgb24gJ3RoaXMudXNlcklkJy5cbiAgICAgIHRoaXMuX3NlcnZlci5wdWJsaXNoKG51bGwsIGZ1bmN0aW9uICgpIHtcbiAgICAgICAgY29uc3Qgc2VsZWN0b3IgPSB0aGlzLnVzZXJJZCA/IHsgX2lkOiB7ICRuZTogdGhpcy51c2VySWQgfSB9IDoge307XG4gICAgICAgIHJldHVybiB1c2Vycy5maW5kKHNlbGVjdG9yLCB7XG4gICAgICAgICAgZmllbGRzOiB0b0ZpZWxkU2VsZWN0b3IoX2F1dG9wdWJsaXNoRmllbGRzLm90aGVyVXNlcnMpLFxuICAgICAgICB9KVxuICAgICAgfSwgLypzdXBwcmVzcyBhdXRvcHVibGlzaCB3YXJuaW5nKi97aXNfYXV0bzogdHJ1ZX0pO1xuICAgIH0pO1xuICB9O1xuXG4gIC8vIEFkZCB0byB0aGUgbGlzdCBvZiBmaWVsZHMgb3Igc3ViZmllbGRzIHRvIGJlIGF1dG9tYXRpY2FsbHlcbiAgLy8gcHVibGlzaGVkIGlmIGF1dG9wdWJsaXNoIGlzIG9uLiBNdXN0IGJlIGNhbGxlZCBmcm9tIHRvcC1sZXZlbFxuICAvLyBjb2RlIChpZSwgYmVmb3JlIE1ldGVvci5zdGFydHVwIGhvb2tzIHJ1bikuXG4gIC8vXG4gIC8vIEBwYXJhbSBvcHRzIHtPYmplY3R9IHdpdGg6XG4gIC8vICAgLSBmb3JMb2dnZWRJblVzZXIge0FycmF5fSBBcnJheSBvZiBmaWVsZHMgcHVibGlzaGVkIHRvIHRoZSBsb2dnZWQtaW4gdXNlclxuICAvLyAgIC0gZm9yT3RoZXJVc2VycyB7QXJyYXl9IEFycmF5IG9mIGZpZWxkcyBwdWJsaXNoZWQgdG8gdXNlcnMgdGhhdCBhcmVuJ3QgbG9nZ2VkIGluXG4gIGFkZEF1dG9wdWJsaXNoRmllbGRzKG9wdHMpIHtcbiAgICB0aGlzLl9hdXRvcHVibGlzaEZpZWxkcy5sb2dnZWRJblVzZXIucHVzaC5hcHBseShcbiAgICAgIHRoaXMuX2F1dG9wdWJsaXNoRmllbGRzLmxvZ2dlZEluVXNlciwgb3B0cy5mb3JMb2dnZWRJblVzZXIpO1xuICAgIHRoaXMuX2F1dG9wdWJsaXNoRmllbGRzLm90aGVyVXNlcnMucHVzaC5hcHBseShcbiAgICAgIHRoaXMuX2F1dG9wdWJsaXNoRmllbGRzLm90aGVyVXNlcnMsIG9wdHMuZm9yT3RoZXJVc2Vycyk7XG4gIH07XG5cbiAgLy8gUmVwbGFjZXMgdGhlIGZpZWxkcyB0byBiZSBhdXRvbWF0aWNhbGx5XG4gIC8vIHB1Ymxpc2hlZCB3aGVuIHRoZSB1c2VyIGxvZ3MgaW5cbiAgLy9cbiAgLy8gQHBhcmFtIHtNb25nb0ZpZWxkU3BlY2lmaWVyfSBmaWVsZHMgRGljdGlvbmFyeSBvZiBmaWVsZHMgdG8gcmV0dXJuIG9yIGV4Y2x1ZGUuXG4gIHNldERlZmF1bHRQdWJsaXNoRmllbGRzKGZpZWxkcykge1xuICAgIHRoaXMuX2RlZmF1bHRQdWJsaXNoRmllbGRzLnByb2plY3Rpb24gPSBmaWVsZHM7XG4gIH07XG5cbiAgLy8vXG4gIC8vLyBBQ0NPVU5UIERBVEFcbiAgLy8vXG5cbiAgLy8gSEFDSzogVGhpcyBpcyB1c2VkIGJ5ICdtZXRlb3ItYWNjb3VudHMnIHRvIGdldCB0aGUgbG9naW5Ub2tlbiBmb3IgYVxuICAvLyBjb25uZWN0aW9uLiBNYXliZSB0aGVyZSBzaG91bGQgYmUgYSBwdWJsaWMgd2F5IHRvIGRvIHRoYXQuXG4gIF9nZXRBY2NvdW50RGF0YShjb25uZWN0aW9uSWQsIGZpZWxkKSB7XG4gICAgY29uc3QgZGF0YSA9IHRoaXMuX2FjY291bnREYXRhW2Nvbm5lY3Rpb25JZF07XG4gICAgcmV0dXJuIGRhdGEgJiYgZGF0YVtmaWVsZF07XG4gIH07XG5cbiAgX3NldEFjY291bnREYXRhKGNvbm5lY3Rpb25JZCwgZmllbGQsIHZhbHVlKSB7XG4gICAgY29uc3QgZGF0YSA9IHRoaXMuX2FjY291bnREYXRhW2Nvbm5lY3Rpb25JZF07XG5cbiAgICAvLyBzYWZldHkgYmVsdC4gc2hvdWxkbid0IGhhcHBlbi4gYWNjb3VudERhdGEgaXMgc2V0IGluIG9uQ29ubmVjdGlvbixcbiAgICAvLyB3ZSBkb24ndCBoYXZlIGEgY29ubmVjdGlvbklkIHVudGlsIGl0IGlzIHNldC5cbiAgICBpZiAoIWRhdGEpXG4gICAgICByZXR1cm47XG5cbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZClcbiAgICAgIGRlbGV0ZSBkYXRhW2ZpZWxkXTtcbiAgICBlbHNlXG4gICAgICBkYXRhW2ZpZWxkXSA9IHZhbHVlO1xuICB9O1xuXG4gIC8vL1xuICAvLy8gUkVDT05ORUNUIFRPS0VOU1xuICAvLy9cbiAgLy8vIHN1cHBvcnQgcmVjb25uZWN0aW5nIHVzaW5nIGEgbWV0ZW9yIGxvZ2luIHRva2VuXG5cbiAgX2hhc2hMb2dpblRva2VuKGxvZ2luVG9rZW4pIHtcbiAgICBjb25zdCBoYXNoID0gY3J5cHRvLmNyZWF0ZUhhc2goJ3NoYTI1NicpO1xuICAgIGhhc2gudXBkYXRlKGxvZ2luVG9rZW4pO1xuICAgIHJldHVybiBoYXNoLmRpZ2VzdCgnYmFzZTY0Jyk7XG4gIH07XG5cbiAgLy8ge3Rva2VuLCB3aGVufSA9PiB7aGFzaGVkVG9rZW4sIHdoZW59XG4gIF9oYXNoU3RhbXBlZFRva2VuKHN0YW1wZWRUb2tlbikge1xuICAgIGNvbnN0IHsgdG9rZW4sIC4uLmhhc2hlZFN0YW1wZWRUb2tlbiB9ID0gc3RhbXBlZFRva2VuO1xuICAgIHJldHVybiB7XG4gICAgICAuLi5oYXNoZWRTdGFtcGVkVG9rZW4sXG4gICAgICBoYXNoZWRUb2tlbjogdGhpcy5faGFzaExvZ2luVG9rZW4odG9rZW4pXG4gICAgfTtcbiAgfTtcblxuICAvLyBVc2luZyAkYWRkVG9TZXQgYXZvaWRzIGdldHRpbmcgYW4gaW5kZXggZXJyb3IgaWYgYW5vdGhlciBjbGllbnRcbiAgLy8gbG9nZ2luZyBpbiBzaW11bHRhbmVvdXNseSBoYXMgYWxyZWFkeSBpbnNlcnRlZCB0aGUgbmV3IGhhc2hlZFxuICAvLyB0b2tlbi5cbiAgYXN5bmMgX2luc2VydEhhc2hlZExvZ2luVG9rZW4odXNlcklkLCBoYXNoZWRUb2tlbiwgcXVlcnkpIHtcbiAgICBxdWVyeSA9IHF1ZXJ5ID8geyAuLi5xdWVyeSB9IDoge307XG4gICAgcXVlcnkuX2lkID0gdXNlcklkO1xuICAgIGF3YWl0IHRoaXMudXNlcnMudXBkYXRlQXN5bmMocXVlcnksIHtcbiAgICAgICRhZGRUb1NldDoge1xuICAgICAgICBcInNlcnZpY2VzLnJlc3VtZS5sb2dpblRva2Vuc1wiOiBoYXNoZWRUb2tlblxuICAgICAgfVxuICAgIH0pO1xuICB9O1xuXG4gIC8vIEV4cG9ydGVkIGZvciB0ZXN0cy5cbiAgYXN5bmMgX2luc2VydExvZ2luVG9rZW4odXNlcklkLCBzdGFtcGVkVG9rZW4sIHF1ZXJ5KSB7XG4gICAgYXdhaXQgdGhpcy5faW5zZXJ0SGFzaGVkTG9naW5Ub2tlbihcbiAgICAgIHVzZXJJZCxcbiAgICAgIHRoaXMuX2hhc2hTdGFtcGVkVG9rZW4oc3RhbXBlZFRva2VuKSxcbiAgICAgIHF1ZXJ5XG4gICAgKTtcbiAgfTtcblxuICAvKipcbiAgICpcbiAgICogQHBhcmFtIHVzZXJJZFxuICAgKiBAcHJpdmF0ZVxuICAgKiBAcmV0dXJucyB7UHJvbWlzZTx2b2lkPn1cbiAgICovXG4gIF9jbGVhckFsbExvZ2luVG9rZW5zKHVzZXJJZCkge1xuICAgIHRoaXMudXNlcnMudXBkYXRlQXN5bmModXNlcklkLCB7XG4gICAgICAkc2V0OiB7XG4gICAgICAgICdzZXJ2aWNlcy5yZXN1bWUubG9naW5Ub2tlbnMnOiBbXSxcbiAgICAgIH0sXG4gICAgfSk7XG4gIH07XG5cbiAgLy8gdGVzdCBob29rXG4gIF9nZXRVc2VyT2JzZXJ2ZShjb25uZWN0aW9uSWQpIHtcbiAgICByZXR1cm4gdGhpcy5fdXNlck9ic2VydmVzRm9yQ29ubmVjdGlvbnNbY29ubmVjdGlvbklkXTtcbiAgfTtcblxuICAvLyBDbGVhbiB1cCB0aGlzIGNvbm5lY3Rpb24ncyBhc3NvY2lhdGlvbiB3aXRoIHRoZSB0b2tlbjogdGhhdCBpcywgc3RvcFxuICAvLyB0aGUgb2JzZXJ2ZSB0aGF0IHdlIHN0YXJ0ZWQgd2hlbiB3ZSBhc3NvY2lhdGVkIHRoZSBjb25uZWN0aW9uIHdpdGhcbiAgLy8gdGhpcyB0b2tlbi5cbiAgX3JlbW92ZVRva2VuRnJvbUNvbm5lY3Rpb24oY29ubmVjdGlvbklkKSB7XG4gICAgaWYgKGhhc093bi5jYWxsKHRoaXMuX3VzZXJPYnNlcnZlc0ZvckNvbm5lY3Rpb25zLCBjb25uZWN0aW9uSWQpKSB7XG4gICAgICBjb25zdCBvYnNlcnZlID0gdGhpcy5fdXNlck9ic2VydmVzRm9yQ29ubmVjdGlvbnNbY29ubmVjdGlvbklkXTtcbiAgICAgIGlmICh0eXBlb2Ygb2JzZXJ2ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gV2UncmUgaW4gdGhlIHByb2Nlc3Mgb2Ygc2V0dGluZyB1cCBhbiBvYnNlcnZlIGZvciB0aGlzIGNvbm5lY3Rpb24uIFdlXG4gICAgICAgIC8vIGNhbid0IGNsZWFuIHVwIHRoYXQgb2JzZXJ2ZSB5ZXQsIGJ1dCBpZiB3ZSBkZWxldGUgdGhlIHBsYWNlaG9sZGVyIGZvclxuICAgICAgICAvLyB0aGlzIGNvbm5lY3Rpb24sIHRoZW4gdGhlIG9ic2VydmUgd2lsbCBnZXQgY2xlYW5lZCB1cCBhcyBzb29uIGFzIGl0IGhhc1xuICAgICAgICAvLyBiZWVuIHNldCB1cC5cbiAgICAgICAgZGVsZXRlIHRoaXMuX3VzZXJPYnNlcnZlc0ZvckNvbm5lY3Rpb25zW2Nvbm5lY3Rpb25JZF07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBkZWxldGUgdGhpcy5fdXNlck9ic2VydmVzRm9yQ29ubmVjdGlvbnNbY29ubmVjdGlvbklkXTtcbiAgICAgICAgb2JzZXJ2ZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIF9nZXRMb2dpblRva2VuKGNvbm5lY3Rpb25JZCkge1xuICAgIHJldHVybiB0aGlzLl9nZXRBY2NvdW50RGF0YShjb25uZWN0aW9uSWQsICdsb2dpblRva2VuJyk7XG4gIH07XG5cbiAgLy8gbmV3VG9rZW4gaXMgYSBoYXNoZWQgdG9rZW4uXG4gIF9zZXRMb2dpblRva2VuKHVzZXJJZCwgY29ubmVjdGlvbiwgbmV3VG9rZW4pIHtcbiAgICB0aGlzLl9yZW1vdmVUb2tlbkZyb21Db25uZWN0aW9uKGNvbm5lY3Rpb24uaWQpO1xuICAgIHRoaXMuX3NldEFjY291bnREYXRhKGNvbm5lY3Rpb24uaWQsICdsb2dpblRva2VuJywgbmV3VG9rZW4pO1xuXG4gICAgaWYgKG5ld1Rva2VuKSB7XG4gICAgICAvLyBTZXQgdXAgYW4gb2JzZXJ2ZSBmb3IgdGhpcyB0b2tlbi4gSWYgdGhlIHRva2VuIGdvZXMgYXdheSwgd2UgbmVlZFxuICAgICAgLy8gdG8gY2xvc2UgdGhlIGNvbm5lY3Rpb24uICBXZSBkZWZlciB0aGUgb2JzZXJ2ZSBiZWNhdXNlIHRoZXJlJ3NcbiAgICAgIC8vIG5vIG5lZWQgZm9yIGl0IHRvIGJlIG9uIHRoZSBjcml0aWNhbCBwYXRoIGZvciBsb2dpbjsgd2UganVzdCBuZWVkXG4gICAgICAvLyB0byBlbnN1cmUgdGhhdCB0aGUgY29ubmVjdGlvbiB3aWxsIGdldCBjbG9zZWQgYXQgc29tZSBwb2ludCBpZlxuICAgICAgLy8gdGhlIHRva2VuIGdldHMgZGVsZXRlZC5cbiAgICAgIC8vXG4gICAgICAvLyBJbml0aWFsbHksIHdlIHNldCB0aGUgb2JzZXJ2ZSBmb3IgdGhpcyBjb25uZWN0aW9uIHRvIGEgbnVtYmVyOyB0aGlzXG4gICAgICAvLyBzaWduaWZpZXMgdG8gb3RoZXIgY29kZSAod2hpY2ggbWlnaHQgcnVuIHdoaWxlIHdlIHlpZWxkKSB0aGF0IHdlIGFyZSBpblxuICAgICAgLy8gdGhlIHByb2Nlc3Mgb2Ygc2V0dGluZyB1cCBhbiBvYnNlcnZlIGZvciB0aGlzIGNvbm5lY3Rpb24uIE9uY2UgdGhlXG4gICAgICAvLyBvYnNlcnZlIGlzIHJlYWR5IHRvIGdvLCB3ZSByZXBsYWNlIHRoZSBudW1iZXIgd2l0aCB0aGUgcmVhbCBvYnNlcnZlXG4gICAgICAvLyBoYW5kbGUgKHVubGVzcyB0aGUgcGxhY2Vob2xkZXIgaGFzIGJlZW4gZGVsZXRlZCBvciByZXBsYWNlZCBieSBhXG4gICAgICAvLyBkaWZmZXJlbnQgcGxhY2Vob2xkIG51bWJlciwgc2lnbmlmeWluZyB0aGF0IHRoZSBjb25uZWN0aW9uIHdhcyBjbG9zZWRcbiAgICAgIC8vIGFscmVhZHkgLS0gaW4gdGhpcyBjYXNlIHdlIGp1c3QgY2xlYW4gdXAgdGhlIG9ic2VydmUgdGhhdCB3ZSBzdGFydGVkKS5cbiAgICAgIGNvbnN0IG15T2JzZXJ2ZU51bWJlciA9ICsrdGhpcy5fbmV4dFVzZXJPYnNlcnZlTnVtYmVyO1xuICAgICAgdGhpcy5fdXNlck9ic2VydmVzRm9yQ29ubmVjdGlvbnNbY29ubmVjdGlvbi5pZF0gPSBteU9ic2VydmVOdW1iZXI7XG4gICAgICBNZXRlb3IuZGVmZXIoYXN5bmMgKCkgPT4ge1xuICAgICAgICAvLyBJZiBzb21ldGhpbmcgZWxzZSBoYXBwZW5lZCBvbiB0aGlzIGNvbm5lY3Rpb24gaW4gdGhlIG1lYW50aW1lIChpdCBnb3RcbiAgICAgICAgLy8gY2xvc2VkLCBvciBhbm90aGVyIGNhbGwgdG8gX3NldExvZ2luVG9rZW4gaGFwcGVuZWQpLCBqdXN0IGRvXG4gICAgICAgIC8vIG5vdGhpbmcuIFdlIGRvbid0IG5lZWQgdG8gc3RhcnQgYW4gb2JzZXJ2ZSBmb3IgYW4gb2xkIGNvbm5lY3Rpb24gb3Igb2xkXG4gICAgICAgIC8vIHRva2VuLlxuICAgICAgICBpZiAodGhpcy5fdXNlck9ic2VydmVzRm9yQ29ubmVjdGlvbnNbY29ubmVjdGlvbi5pZF0gIT09IG15T2JzZXJ2ZU51bWJlcikge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGxldCBmb3VuZE1hdGNoaW5nVXNlcjtcbiAgICAgICAgLy8gQmVjYXVzZSB3ZSB1cGdyYWRlIHVuaGFzaGVkIGxvZ2luIHRva2VucyB0byBoYXNoZWQgdG9rZW5zIGF0XG4gICAgICAgIC8vIGxvZ2luIHRpbWUsIHNlc3Npb25zIHdpbGwgb25seSBiZSBsb2dnZWQgaW4gd2l0aCBhIGhhc2hlZFxuICAgICAgICAvLyB0b2tlbi4gVGh1cyB3ZSBvbmx5IG5lZWQgdG8gb2JzZXJ2ZSBoYXNoZWQgdG9rZW5zIGhlcmUuXG4gICAgICAgIGNvbnN0IG9ic2VydmUgPSBhd2FpdCB0aGlzLnVzZXJzLmZpbmQoe1xuICAgICAgICAgIF9pZDogdXNlcklkLFxuICAgICAgICAgICdzZXJ2aWNlcy5yZXN1bWUubG9naW5Ub2tlbnMuaGFzaGVkVG9rZW4nOiBuZXdUb2tlblxuICAgICAgICB9LCB7IGZpZWxkczogeyBfaWQ6IDEgfSB9KS5vYnNlcnZlQ2hhbmdlcyh7XG4gICAgICAgICAgYWRkZWQ6ICgpID0+IHtcbiAgICAgICAgICAgIGZvdW5kTWF0Y2hpbmdVc2VyID0gdHJ1ZTtcbiAgICAgICAgICB9LFxuICAgICAgICAgIHJlbW92ZWQ6IGNvbm5lY3Rpb24uY2xvc2UsXG4gICAgICAgICAgLy8gVGhlIG9uQ2xvc2UgY2FsbGJhY2sgZm9yIHRoZSBjb25uZWN0aW9uIHRha2VzIGNhcmUgb2ZcbiAgICAgICAgICAvLyBjbGVhbmluZyB1cCB0aGUgb2JzZXJ2ZSBoYW5kbGUgYW5kIGFueSBvdGhlciBzdGF0ZSB3ZSBoYXZlXG4gICAgICAgICAgLy8gbHlpbmcgYXJvdW5kLlxuICAgICAgICB9LCB7IG5vbk11dGF0aW5nQ2FsbGJhY2tzOiB0cnVlIH0pO1xuXG4gICAgICAgIC8vIElmIHRoZSB1c2VyIHJhbiBhbm90aGVyIGxvZ2luIG9yIGxvZ291dCBjb21tYW5kIHdlIHdlcmUgd2FpdGluZyBmb3IgdGhlXG4gICAgICAgIC8vIGRlZmVyIG9yIGFkZGVkIHRvIGZpcmUgKGllLCBhbm90aGVyIGNhbGwgdG8gX3NldExvZ2luVG9rZW4gb2NjdXJyZWQpLFxuICAgICAgICAvLyB0aGVuIHdlIGxldCB0aGUgbGF0ZXIgb25lIHdpbiAoc3RhcnQgYW4gb2JzZXJ2ZSwgZXRjKSBhbmQganVzdCBzdG9wIG91clxuICAgICAgICAvLyBvYnNlcnZlIG5vdy5cbiAgICAgICAgLy9cbiAgICAgICAgLy8gU2ltaWxhcmx5LCBpZiB0aGUgY29ubmVjdGlvbiB3YXMgYWxyZWFkeSBjbG9zZWQsIHRoZW4gdGhlIG9uQ2xvc2VcbiAgICAgICAgLy8gY2FsbGJhY2sgd291bGQgaGF2ZSBjYWxsZWQgX3JlbW92ZVRva2VuRnJvbUNvbm5lY3Rpb24gYW5kIHRoZXJlIHdvbid0XG4gICAgICAgIC8vIGJlIGFuIGVudHJ5IGluIF91c2VyT2JzZXJ2ZXNGb3JDb25uZWN0aW9ucy4gV2UgY2FuIHN0b3AgdGhlIG9ic2VydmUuXG4gICAgICAgIGlmICh0aGlzLl91c2VyT2JzZXJ2ZXNGb3JDb25uZWN0aW9uc1tjb25uZWN0aW9uLmlkXSAhPT0gbXlPYnNlcnZlTnVtYmVyKSB7XG4gICAgICAgICAgb2JzZXJ2ZS5zdG9wKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgdGhpcy5fdXNlck9ic2VydmVzRm9yQ29ubmVjdGlvbnNbY29ubmVjdGlvbi5pZF0gPSBvYnNlcnZlO1xuXG4gICAgICAgIGlmICghIGZvdW5kTWF0Y2hpbmdVc2VyKSB7XG4gICAgICAgICAgLy8gV2UndmUgc2V0IHVwIGFuIG9ic2VydmUgb24gdGhlIHVzZXIgYXNzb2NpYXRlZCB3aXRoIGBuZXdUb2tlbmAsXG4gICAgICAgICAgLy8gc28gaWYgdGhlIG5ldyB0b2tlbiBpcyByZW1vdmVkIGZyb20gdGhlIGRhdGFiYXNlLCB3ZSdsbCBjbG9zZVxuICAgICAgICAgIC8vIHRoZSBjb25uZWN0aW9uLiBCdXQgdGhlIHRva2VuIG1pZ2h0IGhhdmUgYWxyZWFkeSBiZWVuIGRlbGV0ZWRcbiAgICAgICAgICAvLyBiZWZvcmUgd2Ugc2V0IHVwIHRoZSBvYnNlcnZlLCB3aGljaCB3b3VsZG4ndCBoYXZlIGNsb3NlZCB0aGVcbiAgICAgICAgICAvLyBjb25uZWN0aW9uIGJlY2F1c2UgdGhlIG9ic2VydmUgd2Fzbid0IHJ1bm5pbmcgeWV0LlxuICAgICAgICAgIGNvbm5lY3Rpb24uY2xvc2UoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuICB9O1xuXG4gIC8vIChBbHNvIHVzZWQgYnkgTWV0ZW9yIEFjY291bnRzIHNlcnZlciBhbmQgdGVzdHMpLlxuICAvL1xuICBfZ2VuZXJhdGVTdGFtcGVkTG9naW5Ub2tlbigpIHtcbiAgICByZXR1cm4ge1xuICAgICAgdG9rZW46IFJhbmRvbS5zZWNyZXQoKSxcbiAgICAgIHdoZW46IG5ldyBEYXRlXG4gICAgfTtcbiAgfTtcblxuICAvLy9cbiAgLy8vIFRPS0VOIEVYUElSQVRJT05cbiAgLy8vXG5cbiAgLy8gRGVsZXRlcyBleHBpcmVkIHBhc3N3b3JkIHJlc2V0IHRva2VucyBmcm9tIHRoZSBkYXRhYmFzZS5cbiAgLy9cbiAgLy8gRXhwb3J0ZWQgZm9yIHRlc3RzLiBBbHNvLCB0aGUgYXJndW1lbnRzIGFyZSBvbmx5IHVzZWQgYnlcbiAgLy8gdGVzdHMuIG9sZGVzdFZhbGlkRGF0ZSBpcyBzaW11bGF0ZSBleHBpcmluZyB0b2tlbnMgd2l0aG91dCB3YWl0aW5nXG4gIC8vIGZvciB0aGVtIHRvIGFjdHVhbGx5IGV4cGlyZS4gdXNlcklkIGlzIHVzZWQgYnkgdGVzdHMgdG8gb25seSBleHBpcmVcbiAgLy8gdG9rZW5zIGZvciB0aGUgdGVzdCB1c2VyLlxuICBhc3luYyBfZXhwaXJlUGFzc3dvcmRSZXNldFRva2VucyhvbGRlc3RWYWxpZERhdGUsIHVzZXJJZCkge1xuICAgIGNvbnN0IHRva2VuTGlmZXRpbWVNcyA9IHRoaXMuX2dldFBhc3N3b3JkUmVzZXRUb2tlbkxpZmV0aW1lTXMoKTtcblxuICAgIC8vIHdoZW4gY2FsbGluZyBmcm9tIGEgdGVzdCB3aXRoIGV4dHJhIGFyZ3VtZW50cywgeW91IG11c3Qgc3BlY2lmeSBib3RoIVxuICAgIGlmICgob2xkZXN0VmFsaWREYXRlICYmICF1c2VySWQpIHx8ICghb2xkZXN0VmFsaWREYXRlICYmIHVzZXJJZCkpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihcIkJhZCB0ZXN0LiBNdXN0IHNwZWNpZnkgYm90aCBvbGRlc3RWYWxpZERhdGUgYW5kIHVzZXJJZC5cIik7XG4gICAgfVxuXG4gICAgb2xkZXN0VmFsaWREYXRlID0gb2xkZXN0VmFsaWREYXRlIHx8XG4gICAgICAobmV3IERhdGUobmV3IERhdGUoKSAtIHRva2VuTGlmZXRpbWVNcykpO1xuXG4gICAgY29uc3QgdG9rZW5GaWx0ZXIgPSB7XG4gICAgICAkb3I6IFtcbiAgICAgICAgeyBcInNlcnZpY2VzLnBhc3N3b3JkLnJlc2V0LnJlYXNvblwiOiBcInJlc2V0XCJ9LFxuICAgICAgICB7IFwic2VydmljZXMucGFzc3dvcmQucmVzZXQucmVhc29uXCI6IHskZXhpc3RzOiBmYWxzZX19XG4gICAgICBdXG4gICAgfTtcblxuICAgYXdhaXQgZXhwaXJlUGFzc3dvcmRUb2tlbih0aGlzLCBvbGRlc3RWYWxpZERhdGUsIHRva2VuRmlsdGVyLCB1c2VySWQpO1xuICB9XG5cbiAgLy8gRGVsZXRlcyBleHBpcmVkIHBhc3N3b3JkIGVucm9sbCB0b2tlbnMgZnJvbSB0aGUgZGF0YWJhc2UuXG4gIC8vXG4gIC8vIEV4cG9ydGVkIGZvciB0ZXN0cy4gQWxzbywgdGhlIGFyZ3VtZW50cyBhcmUgb25seSB1c2VkIGJ5XG4gIC8vIHRlc3RzLiBvbGRlc3RWYWxpZERhdGUgaXMgc2ltdWxhdGUgZXhwaXJpbmcgdG9rZW5zIHdpdGhvdXQgd2FpdGluZ1xuICAvLyBmb3IgdGhlbSB0byBhY3R1YWxseSBleHBpcmUuIHVzZXJJZCBpcyB1c2VkIGJ5IHRlc3RzIHRvIG9ubHkgZXhwaXJlXG4gIC8vIHRva2VucyBmb3IgdGhlIHRlc3QgdXNlci5cbiAgYXN5bmMgX2V4cGlyZVBhc3N3b3JkRW5yb2xsVG9rZW5zKG9sZGVzdFZhbGlkRGF0ZSwgdXNlcklkKSB7XG4gICAgY29uc3QgdG9rZW5MaWZldGltZU1zID0gdGhpcy5fZ2V0UGFzc3dvcmRFbnJvbGxUb2tlbkxpZmV0aW1lTXMoKTtcblxuICAgIC8vIHdoZW4gY2FsbGluZyBmcm9tIGEgdGVzdCB3aXRoIGV4dHJhIGFyZ3VtZW50cywgeW91IG11c3Qgc3BlY2lmeSBib3RoIVxuICAgIGlmICgob2xkZXN0VmFsaWREYXRlICYmICF1c2VySWQpIHx8ICghb2xkZXN0VmFsaWREYXRlICYmIHVzZXJJZCkpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihcIkJhZCB0ZXN0LiBNdXN0IHNwZWNpZnkgYm90aCBvbGRlc3RWYWxpZERhdGUgYW5kIHVzZXJJZC5cIik7XG4gICAgfVxuXG4gICAgb2xkZXN0VmFsaWREYXRlID0gb2xkZXN0VmFsaWREYXRlIHx8XG4gICAgICAobmV3IERhdGUobmV3IERhdGUoKSAtIHRva2VuTGlmZXRpbWVNcykpO1xuXG4gICAgY29uc3QgdG9rZW5GaWx0ZXIgPSB7XG4gICAgICBcInNlcnZpY2VzLnBhc3N3b3JkLmVucm9sbC5yZWFzb25cIjogXCJlbnJvbGxcIlxuICAgIH07XG5cbiAgICBhd2FpdCBleHBpcmVQYXNzd29yZFRva2VuKHRoaXMsIG9sZGVzdFZhbGlkRGF0ZSwgdG9rZW5GaWx0ZXIsIHVzZXJJZCk7XG4gIH1cblxuICAvLyBEZWxldGVzIGV4cGlyZWQgdG9rZW5zIGZyb20gdGhlIGRhdGFiYXNlIGFuZCBjbG9zZXMgYWxsIG9wZW4gY29ubmVjdGlvbnNcbiAgLy8gYXNzb2NpYXRlZCB3aXRoIHRoZXNlIHRva2Vucy5cbiAgLy9cbiAgLy8gRXhwb3J0ZWQgZm9yIHRlc3RzLiBBbHNvLCB0aGUgYXJndW1lbnRzIGFyZSBvbmx5IHVzZWQgYnlcbiAgLy8gdGVzdHMuIG9sZGVzdFZhbGlkRGF0ZSBpcyBzaW11bGF0ZSBleHBpcmluZyB0b2tlbnMgd2l0aG91dCB3YWl0aW5nXG4gIC8vIGZvciB0aGVtIHRvIGFjdHVhbGx5IGV4cGlyZS4gdXNlcklkIGlzIHVzZWQgYnkgdGVzdHMgdG8gb25seSBleHBpcmVcbiAgLy8gdG9rZW5zIGZvciB0aGUgdGVzdCB1c2VyLlxuICAvKipcbiAgICpcbiAgICogQHBhcmFtIG9sZGVzdFZhbGlkRGF0ZVxuICAgKiBAcGFyYW0gdXNlcklkXG4gICAqIEBwcml2YXRlXG4gICAqIEByZXR1cm4ge1Byb21pc2U8dm9pZD59XG4gICAqL1xuICBhc3luYyBfZXhwaXJlVG9rZW5zKG9sZGVzdFZhbGlkRGF0ZSwgdXNlcklkKSB7XG4gICAgY29uc3QgdG9rZW5MaWZldGltZU1zID0gdGhpcy5fZ2V0VG9rZW5MaWZldGltZU1zKCk7XG5cbiAgICAvLyB3aGVuIGNhbGxpbmcgZnJvbSBhIHRlc3Qgd2l0aCBleHRyYSBhcmd1bWVudHMsIHlvdSBtdXN0IHNwZWNpZnkgYm90aCFcbiAgICBpZiAoKG9sZGVzdFZhbGlkRGF0ZSAmJiAhdXNlcklkKSB8fCAoIW9sZGVzdFZhbGlkRGF0ZSAmJiB1c2VySWQpKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJCYWQgdGVzdC4gTXVzdCBzcGVjaWZ5IGJvdGggb2xkZXN0VmFsaWREYXRlIGFuZCB1c2VySWQuXCIpO1xuICAgIH1cblxuICAgIG9sZGVzdFZhbGlkRGF0ZSA9IG9sZGVzdFZhbGlkRGF0ZSB8fFxuICAgICAgKG5ldyBEYXRlKG5ldyBEYXRlKCkgLSB0b2tlbkxpZmV0aW1lTXMpKTtcbiAgICBjb25zdCB1c2VyRmlsdGVyID0gdXNlcklkID8ge19pZDogdXNlcklkfSA6IHt9O1xuXG5cbiAgICAvLyBCYWNrd2FyZHMgY29tcGF0aWJsZSB3aXRoIG9sZGVyIHZlcnNpb25zIG9mIG1ldGVvciB0aGF0IHN0b3JlZCBsb2dpbiB0b2tlblxuICAgIC8vIHRpbWVzdGFtcHMgYXMgbnVtYmVycy5cbiAgICBhd2FpdCB0aGlzLnVzZXJzLnVwZGF0ZUFzeW5jKHsgLi4udXNlckZpbHRlcixcbiAgICAgICRvcjogW1xuICAgICAgICB7IFwic2VydmljZXMucmVzdW1lLmxvZ2luVG9rZW5zLndoZW5cIjogeyAkbHQ6IG9sZGVzdFZhbGlkRGF0ZSB9IH0sXG4gICAgICAgIHsgXCJzZXJ2aWNlcy5yZXN1bWUubG9naW5Ub2tlbnMud2hlblwiOiB7ICRsdDogK29sZGVzdFZhbGlkRGF0ZSB9IH1cbiAgICAgIF1cbiAgICB9LCB7XG4gICAgICAkcHVsbDoge1xuICAgICAgICBcInNlcnZpY2VzLnJlc3VtZS5sb2dpblRva2Vuc1wiOiB7XG4gICAgICAgICAgJG9yOiBbXG4gICAgICAgICAgICB7IHdoZW46IHsgJGx0OiBvbGRlc3RWYWxpZERhdGUgfSB9LFxuICAgICAgICAgICAgeyB3aGVuOiB7ICRsdDogK29sZGVzdFZhbGlkRGF0ZSB9IH1cbiAgICAgICAgICBdXG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LCB7IG11bHRpOiB0cnVlIH0pO1xuICAgIC8vIFRoZSBvYnNlcnZlIG9uIE1ldGVvci51c2VycyB3aWxsIHRha2UgY2FyZSBvZiBjbG9zaW5nIGNvbm5lY3Rpb25zIGZvclxuICAgIC8vIGV4cGlyZWQgdG9rZW5zLlxuICB9O1xuXG4gIC8vIEBvdmVycmlkZSBmcm9tIGFjY291bnRzX2NvbW1vbi5qc1xuICBjb25maWcob3B0aW9ucykge1xuICAgIC8vIENhbGwgdGhlIG92ZXJyaWRkZW4gaW1wbGVtZW50YXRpb24gb2YgdGhlIG1ldGhvZC5cbiAgICBjb25zdCBzdXBlclJlc3VsdCA9IEFjY291bnRzQ29tbW9uLnByb3RvdHlwZS5jb25maWcuYXBwbHkodGhpcywgYXJndW1lbnRzKTtcblxuICAgIC8vIElmIHRoZSB1c2VyIHNldCBsb2dpbkV4cGlyYXRpb25JbkRheXMgdG8gbnVsbCwgdGhlbiB3ZSBuZWVkIHRvIGNsZWFyIHRoZVxuICAgIC8vIHRpbWVyIHRoYXQgcGVyaW9kaWNhbGx5IGV4cGlyZXMgdG9rZW5zLlxuICAgIGlmIChoYXNPd24uY2FsbCh0aGlzLl9vcHRpb25zLCAnbG9naW5FeHBpcmF0aW9uSW5EYXlzJykgJiZcbiAgICAgIHRoaXMuX29wdGlvbnMubG9naW5FeHBpcmF0aW9uSW5EYXlzID09PSBudWxsICYmXG4gICAgICB0aGlzLmV4cGlyZVRva2VuSW50ZXJ2YWwpIHtcbiAgICAgIE1ldGVvci5jbGVhckludGVydmFsKHRoaXMuZXhwaXJlVG9rZW5JbnRlcnZhbCk7XG4gICAgICB0aGlzLmV4cGlyZVRva2VuSW50ZXJ2YWwgPSBudWxsO1xuICAgIH1cblxuICAgIHJldHVybiBzdXBlclJlc3VsdDtcbiAgfTtcblxuICAvLyBDYWxsZWQgYnkgYWNjb3VudHMtcGFzc3dvcmRcbiAgYXN5bmMgaW5zZXJ0VXNlckRvYyhvcHRpb25zLCB1c2VyKSB7XG4gICAgLy8gLSBjbG9uZSB1c2VyIGRvY3VtZW50LCB0byBwcm90ZWN0IGZyb20gbW9kaWZpY2F0aW9uXG4gICAgLy8gLSBhZGQgY3JlYXRlZEF0IHRpbWVzdGFtcFxuICAgIC8vIC0gcHJlcGFyZSBhbiBfaWQsIHNvIHRoYXQgeW91IGNhbiBtb2RpZnkgb3RoZXIgY29sbGVjdGlvbnMgKGVnXG4gICAgLy8gY3JlYXRlIGEgZmlyc3QgdGFzayBmb3IgZXZlcnkgbmV3IHVzZXIpXG4gICAgLy9cbiAgICAvLyBYWFggSWYgdGhlIG9uQ3JlYXRlVXNlciBvciB2YWxpZGF0ZU5ld1VzZXIgaG9va3MgZmFpbCwgd2UgbWlnaHRcbiAgICAvLyBlbmQgdXAgaGF2aW5nIG1vZGlmaWVkIHNvbWUgb3RoZXIgY29sbGVjdGlvblxuICAgIC8vIGluYXBwcm9wcmlhdGVseS4gVGhlIHNvbHV0aW9uIGlzIHByb2JhYmx5IHRvIGhhdmUgb25DcmVhdGVVc2VyXG4gICAgLy8gYWNjZXB0IHR3byBjYWxsYmFja3MgLSBvbmUgdGhhdCBnZXRzIGNhbGxlZCBiZWZvcmUgaW5zZXJ0aW5nXG4gICAgLy8gdGhlIHVzZXIgZG9jdW1lbnQgKGluIHdoaWNoIHlvdSBjYW4gbW9kaWZ5IGl0cyBjb250ZW50cyksIGFuZFxuICAgIC8vIG9uZSB0aGF0IGdldHMgY2FsbGVkIGFmdGVyIChpbiB3aGljaCB5b3Ugc2hvdWxkIGNoYW5nZSBvdGhlclxuICAgIC8vIGNvbGxlY3Rpb25zKVxuICAgIHVzZXIgPSB7XG4gICAgICBjcmVhdGVkQXQ6IG5ldyBEYXRlKCksXG4gICAgICBfaWQ6IFJhbmRvbS5pZCgpLFxuICAgICAgLi4udXNlcixcbiAgICB9O1xuXG4gICAgaWYgKHVzZXIuc2VydmljZXMpIHtcbiAgICAgIE9iamVjdC5rZXlzKHVzZXIuc2VydmljZXMpLmZvckVhY2goc2VydmljZSA9PlxuICAgICAgICBwaW5FbmNyeXB0ZWRGaWVsZHNUb1VzZXIodXNlci5zZXJ2aWNlc1tzZXJ2aWNlXSwgdXNlci5faWQpXG4gICAgICApO1xuICAgIH1cblxuICAgIGxldCBmdWxsVXNlcjtcbiAgICBpZiAodGhpcy5fb25DcmVhdGVVc2VySG9vaykge1xuICAgICAgLy8gQWxsb3dzIF9vbkNyZWF0ZVVzZXJIb29rIHRvIGJlIGEgcHJvbWlzZSByZXR1cm5pbmcgZnVuY1xuICAgICAgZnVsbFVzZXIgPSBhd2FpdCB0aGlzLl9vbkNyZWF0ZVVzZXJIb29rKG9wdGlvbnMsIHVzZXIpO1xuXG4gICAgICAvLyBUaGlzIGlzICpub3QqIHBhcnQgb2YgdGhlIEFQSS4gV2UgbmVlZCB0aGlzIGJlY2F1c2Ugd2UgY2FuJ3QgaXNvbGF0ZVxuICAgICAgLy8gdGhlIGdsb2JhbCBzZXJ2ZXIgZW52aXJvbm1lbnQgYmV0d2VlbiB0ZXN0cywgbWVhbmluZyB3ZSBjYW4ndCB0ZXN0XG4gICAgICAvLyBib3RoIGhhdmluZyBhIGNyZWF0ZSB1c2VyIGhvb2sgc2V0IGFuZCBub3QgaGF2aW5nIG9uZSBzZXQuXG4gICAgICBpZiAoZnVsbFVzZXIgPT09ICdURVNUIERFRkFVTFQgSE9PSycpXG4gICAgICAgIGZ1bGxVc2VyID0gZGVmYXVsdENyZWF0ZVVzZXJIb29rKG9wdGlvbnMsIHVzZXIpO1xuICAgIH0gZWxzZSB7XG4gICAgICBmdWxsVXNlciA9IGRlZmF1bHRDcmVhdGVVc2VySG9vayhvcHRpb25zLCB1c2VyKTtcbiAgICB9XG5cbiAgICBmb3IgYXdhaXQgKGNvbnN0IGhvb2sgb2YgdGhpcy5fdmFsaWRhdGVOZXdVc2VySG9va3MpIHtcbiAgICAgIGlmICghIGF3YWl0IGhvb2soZnVsbFVzZXIpKVxuICAgICAgICB0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKDQwMywgXCJVc2VyIHZhbGlkYXRpb24gZmFpbGVkXCIpO1xuICAgIH1cblxuICAgIGxldCB1c2VySWQ7XG4gICAgdHJ5IHtcbiAgICAgIHVzZXJJZCA9IGF3YWl0IHRoaXMudXNlcnMuaW5zZXJ0QXN5bmMoZnVsbFVzZXIpO1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIC8vIFhYWCBzdHJpbmcgcGFyc2luZyBzdWNrcywgbWF5YmVcbiAgICAgIC8vIGh0dHBzOi8vamlyYS5tb25nb2RiLm9yZy9icm93c2UvU0VSVkVSLTMwNjkgd2lsbCBnZXQgZml4ZWQgb25lIGRheVxuICAgICAgLy8gaHR0cHM6Ly9qaXJhLm1vbmdvZGIub3JnL2Jyb3dzZS9TRVJWRVItNDYzN1xuICAgICAgaWYgKCFlLmVycm1zZykgdGhyb3cgZTtcbiAgICAgIGlmIChlLmVycm1zZy5pbmNsdWRlcygnZW1haWxzLmFkZHJlc3MnKSlcbiAgICAgICAgdGhyb3cgbmV3IE1ldGVvci5FcnJvcig0MDMsIFwiRW1haWwgYWxyZWFkeSBleGlzdHMuXCIpO1xuICAgICAgaWYgKGUuZXJybXNnLmluY2x1ZGVzKCd1c2VybmFtZScpKVxuICAgICAgICB0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKDQwMywgXCJVc2VybmFtZSBhbHJlYWR5IGV4aXN0cy5cIik7XG4gICAgICB0aHJvdyBlO1xuICAgIH1cbiAgICByZXR1cm4gdXNlcklkO1xuICB9O1xuXG4gIC8vIEhlbHBlciBmdW5jdGlvbjogcmV0dXJucyBmYWxzZSBpZiBlbWFpbCBkb2VzIG5vdCBtYXRjaCBjb21wYW55IGRvbWFpbiBmcm9tXG4gIC8vIHRoZSBjb25maWd1cmF0aW9uLlxuICBfdGVzdEVtYWlsRG9tYWluKGVtYWlsKSB7XG4gICAgY29uc3QgZG9tYWluID0gdGhpcy5fb3B0aW9ucy5yZXN0cmljdENyZWF0aW9uQnlFbWFpbERvbWFpbjtcblxuICAgIHJldHVybiAhZG9tYWluIHx8XG4gICAgICAodHlwZW9mIGRvbWFpbiA9PT0gJ2Z1bmN0aW9uJyAmJiBkb21haW4oZW1haWwpKSB8fFxuICAgICAgKHR5cGVvZiBkb21haW4gPT09ICdzdHJpbmcnICYmXG4gICAgICAgIChuZXcgUmVnRXhwKGBAJHtNZXRlb3IuX2VzY2FwZVJlZ0V4cChkb21haW4pfSRgLCAnaScpKS50ZXN0KGVtYWlsKSk7XG4gIH07XG5cbiAgLy8vXG4gIC8vLyBDTEVBTiBVUCBGT1IgYGxvZ291dE90aGVyQ2xpZW50c2BcbiAgLy8vXG5cbiAgYXN5bmMgX2RlbGV0ZVNhdmVkVG9rZW5zRm9yVXNlcih1c2VySWQsIHRva2Vuc1RvRGVsZXRlKSB7XG4gICAgaWYgKHRva2Vuc1RvRGVsZXRlKSB7XG4gICAgICBhd2FpdCB0aGlzLnVzZXJzLnVwZGF0ZUFzeW5jKHVzZXJJZCwge1xuICAgICAgICAkdW5zZXQ6IHtcbiAgICAgICAgICBcInNlcnZpY2VzLnJlc3VtZS5oYXZlTG9naW5Ub2tlbnNUb0RlbGV0ZVwiOiAxLFxuICAgICAgICAgIFwic2VydmljZXMucmVzdW1lLmxvZ2luVG9rZW5zVG9EZWxldGVcIjogMVxuICAgICAgICB9LFxuICAgICAgICAkcHVsbEFsbDoge1xuICAgICAgICAgIFwic2VydmljZXMucmVzdW1lLmxvZ2luVG9rZW5zXCI6IHRva2Vuc1RvRGVsZXRlXG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfTtcblxuICBfZGVsZXRlU2F2ZWRUb2tlbnNGb3JBbGxVc2Vyc09uU3RhcnR1cCgpIHtcbiAgICAvLyBJZiB3ZSBmaW5kIHVzZXJzIHdobyBoYXZlIHNhdmVkIHRva2VucyB0byBkZWxldGUgb24gc3RhcnR1cCwgZGVsZXRlXG4gICAgLy8gdGhlbSBub3cuIEl0J3MgcG9zc2libGUgdGhhdCB0aGUgc2VydmVyIGNvdWxkIGhhdmUgY3Jhc2hlZCBhbmQgY29tZVxuICAgIC8vIGJhY2sgdXAgYmVmb3JlIG5ldyB0b2tlbnMgYXJlIGZvdW5kIGluIGxvY2FsU3RvcmFnZSwgYnV0IHRoaXNcbiAgICAvLyBzaG91bGRuJ3QgaGFwcGVuIHZlcnkgb2Z0ZW4uIFdlIHNob3VsZG4ndCBwdXQgYSBkZWxheSBoZXJlIGJlY2F1c2VcbiAgICAvLyB0aGF0IHdvdWxkIGdpdmUgYSBsb3Qgb2YgcG93ZXIgdG8gYW4gYXR0YWNrZXIgd2l0aCBhIHN0b2xlbiBsb2dpblxuICAgIC8vIHRva2VuIGFuZCB0aGUgYWJpbGl0eSB0byBjcmFzaCB0aGUgc2VydmVyLlxuICAgIE1ldGVvci5zdGFydHVwKGFzeW5jICgpID0+IHtcbiAgICAgIGNvbnN0IHVzZXJzID0gYXdhaXQgdGhpcy51c2Vycy5maW5kKHtcbiAgICAgICAgXCJzZXJ2aWNlcy5yZXN1bWUuaGF2ZUxvZ2luVG9rZW5zVG9EZWxldGVcIjogdHJ1ZVxuICAgICAgfSwge1xuICAgICAgICBmaWVsZHM6IHtcbiAgICAgICAgICBcInNlcnZpY2VzLnJlc3VtZS5sb2dpblRva2Vuc1RvRGVsZXRlXCI6IDFcbiAgICAgICAgfVxuICAgICAgfSlcbiAgICAgIHVzZXJzLmZvckVhY2godXNlciA9PiB7XG4gICAgICAgIHRoaXMuX2RlbGV0ZVNhdmVkVG9rZW5zRm9yVXNlcihcbiAgICAgICAgICB1c2VyLl9pZCxcbiAgICAgICAgICB1c2VyLnNlcnZpY2VzLnJlc3VtZS5sb2dpblRva2Vuc1RvRGVsZXRlXG4gICAgICAgIClcbiAgICAgICAgICAvLyBXZSBkb24ndCBuZWVkIHRvIHdhaXQgZm9yIHRoaXMgdG8gY29tcGxldGUuXG4gICAgICAgICAgLnRoZW4oXyA9PiBfKVxuICAgICAgICAgIC5jYXRjaChlcnIgPT4ge1xuICAgICAgICAgICAgY29uc29sZS5sb2coZXJyKTtcbiAgICAgICAgICB9KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9O1xuXG4gIC8vL1xuICAvLy8gTUFOQUdJTkcgVVNFUiBPQkpFQ1RTXG4gIC8vL1xuXG4gIC8vIFVwZGF0ZXMgb3IgY3JlYXRlcyBhIHVzZXIgYWZ0ZXIgd2UgYXV0aGVudGljYXRlIHdpdGggYSAzcmQgcGFydHkuXG4gIC8vXG4gIC8vIEBwYXJhbSBzZXJ2aWNlTmFtZSB7U3RyaW5nfSBTZXJ2aWNlIG5hbWUgKGVnLCB0d2l0dGVyKS5cbiAgLy8gQHBhcmFtIHNlcnZpY2VEYXRhIHtPYmplY3R9IERhdGEgdG8gc3RvcmUgaW4gdGhlIHVzZXIncyByZWNvcmRcbiAgLy8gICAgICAgIHVuZGVyIHNlcnZpY2VzW3NlcnZpY2VOYW1lXS4gTXVzdCBpbmNsdWRlIGFuIFwiaWRcIiBmaWVsZFxuICAvLyAgICAgICAgd2hpY2ggaXMgYSB1bmlxdWUgaWRlbnRpZmllciBmb3IgdGhlIHVzZXIgaW4gdGhlIHNlcnZpY2UuXG4gIC8vIEBwYXJhbSBvcHRpb25zIHtPYmplY3QsIG9wdGlvbmFsfSBPdGhlciBvcHRpb25zIHRvIHBhc3MgdG8gaW5zZXJ0VXNlckRvY1xuICAvLyAgICAgICAgKGVnLCBwcm9maWxlKVxuICAvLyBAcmV0dXJucyB7T2JqZWN0fSBPYmplY3Qgd2l0aCB0b2tlbiBhbmQgaWQga2V5cywgbGlrZSB0aGUgcmVzdWx0XG4gIC8vICAgICAgICBvZiB0aGUgXCJsb2dpblwiIG1ldGhvZC5cbiAgLy9cbiAgYXN5bmMgdXBkYXRlT3JDcmVhdGVVc2VyRnJvbUV4dGVybmFsU2VydmljZShcbiAgICBzZXJ2aWNlTmFtZSxcbiAgICBzZXJ2aWNlRGF0YSxcbiAgICBvcHRpb25zXG4gICkge1xuICAgIG9wdGlvbnMgPSB7IC4uLm9wdGlvbnMgfTtcblxuICAgIGlmIChzZXJ2aWNlTmFtZSA9PT0gXCJwYXNzd29yZFwiIHx8IHNlcnZpY2VOYW1lID09PSBcInJlc3VtZVwiKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXG4gICAgICAgIFwiQ2FuJ3QgdXNlIHVwZGF0ZU9yQ3JlYXRlVXNlckZyb21FeHRlcm5hbFNlcnZpY2Ugd2l0aCBpbnRlcm5hbCBzZXJ2aWNlIFwiXG4gICAgICAgICsgc2VydmljZU5hbWUpO1xuICAgIH1cbiAgICBpZiAoIWhhc093bi5jYWxsKHNlcnZpY2VEYXRhLCAnaWQnKSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFxuICAgICAgICBgU2VydmljZSBkYXRhIGZvciBzZXJ2aWNlICR7c2VydmljZU5hbWV9IG11c3QgaW5jbHVkZSBpZGApO1xuICAgIH1cblxuICAgIC8vIExvb2sgZm9yIGEgdXNlciB3aXRoIHRoZSBhcHByb3ByaWF0ZSBzZXJ2aWNlIHVzZXIgaWQuXG4gICAgY29uc3Qgc2VsZWN0b3IgPSB7fTtcbiAgICBjb25zdCBzZXJ2aWNlSWRLZXkgPSBgc2VydmljZXMuJHtzZXJ2aWNlTmFtZX0uaWRgO1xuXG4gICAgLy8gWFhYIFRlbXBvcmFyeSBzcGVjaWFsIGNhc2UgZm9yIFR3aXR0ZXIuIChJc3N1ZSAjNjI5KVxuICAgIC8vICAgVGhlIHNlcnZpY2VEYXRhLmlkIHdpbGwgYmUgYSBzdHJpbmcgcmVwcmVzZW50YXRpb24gb2YgYW4gaW50ZWdlci5cbiAgICAvLyAgIFdlIHdhbnQgaXQgdG8gbWF0Y2ggZWl0aGVyIGEgc3RvcmVkIHN0cmluZyBvciBpbnQgcmVwcmVzZW50YXRpb24uXG4gICAgLy8gICBUaGlzIGlzIHRvIGNhdGVyIHRvIGVhcmxpZXIgdmVyc2lvbnMgb2YgTWV0ZW9yIHN0b3JpbmcgdHdpdHRlclxuICAgIC8vICAgdXNlciBJRHMgaW4gbnVtYmVyIGZvcm0sIGFuZCByZWNlbnQgdmVyc2lvbnMgc3RvcmluZyB0aGVtIGFzIHN0cmluZ3MuXG4gICAgLy8gICBUaGlzIGNhbiBiZSByZW1vdmVkIG9uY2UgbWlncmF0aW9uIHRlY2hub2xvZ3kgaXMgaW4gcGxhY2UsIGFuZCB0d2l0dGVyXG4gICAgLy8gICB1c2VycyBzdG9yZWQgd2l0aCBpbnRlZ2VyIElEcyBoYXZlIGJlZW4gbWlncmF0ZWQgdG8gc3RyaW5nIElEcy5cbiAgICBpZiAoc2VydmljZU5hbWUgPT09IFwidHdpdHRlclwiICYmICFpc05hTihzZXJ2aWNlRGF0YS5pZCkpIHtcbiAgICAgIHNlbGVjdG9yW1wiJG9yXCJdID0gW3t9LHt9XTtcbiAgICAgIHNlbGVjdG9yW1wiJG9yXCJdWzBdW3NlcnZpY2VJZEtleV0gPSBzZXJ2aWNlRGF0YS5pZDtcbiAgICAgIHNlbGVjdG9yW1wiJG9yXCJdWzFdW3NlcnZpY2VJZEtleV0gPSBwYXJzZUludChzZXJ2aWNlRGF0YS5pZCwgMTApO1xuICAgIH0gZWxzZSB7XG4gICAgICBzZWxlY3RvcltzZXJ2aWNlSWRLZXldID0gc2VydmljZURhdGEuaWQ7XG4gICAgfVxuICAgIGxldCB1c2VyID0gYXdhaXQgdGhpcy51c2Vycy5maW5kT25lQXN5bmMoc2VsZWN0b3IsIHtmaWVsZHM6IHRoaXMuX29wdGlvbnMuZGVmYXVsdEZpZWxkU2VsZWN0b3J9KTtcbiAgICAvLyBDaGVjayB0byBzZWUgaWYgdGhlIGRldmVsb3BlciBoYXMgYSBjdXN0b20gd2F5IHRvIGZpbmQgdGhlIHVzZXIgb3V0c2lkZVxuICAgIC8vIG9mIHRoZSBnZW5lcmFsIHNlbGVjdG9ycyBhYm92ZS5cbiAgICBpZiAoIXVzZXIgJiYgdGhpcy5fYWRkaXRpb25hbEZpbmRVc2VyT25FeHRlcm5hbExvZ2luKSB7XG4gICAgICB1c2VyID0gYXdhaXQgdGhpcy5fYWRkaXRpb25hbEZpbmRVc2VyT25FeHRlcm5hbExvZ2luKHtzZXJ2aWNlTmFtZSwgc2VydmljZURhdGEsIG9wdGlvbnN9KVxuICAgIH1cblxuICAgIC8vIEJlZm9yZSBjb250aW51aW5nLCBydW4gdXNlciBob29rIHRvIHNlZSBpZiB3ZSBzaG91bGQgY29udGludWVcbiAgICBpZiAodGhpcy5fYmVmb3JlRXh0ZXJuYWxMb2dpbkhvb2sgJiYgIShhd2FpdCB0aGlzLl9iZWZvcmVFeHRlcm5hbExvZ2luSG9vayhzZXJ2aWNlTmFtZSwgc2VydmljZURhdGEsIHVzZXIpKSkge1xuICAgICAgdGhyb3cgbmV3IE1ldGVvci5FcnJvcig0MDMsIFwiTG9naW4gZm9yYmlkZGVuXCIpO1xuICAgIH1cblxuICAgIC8vIFdoZW4gY3JlYXRpbmcgYSBuZXcgdXNlciB3ZSBwYXNzIHRocm91Z2ggYWxsIG9wdGlvbnMuIFdoZW4gdXBkYXRpbmcgYW5cbiAgICAvLyBleGlzdGluZyB1c2VyLCBieSBkZWZhdWx0IHdlIG9ubHkgcHJvY2Vzcy9wYXNzIHRocm91Z2ggdGhlIHNlcnZpY2VEYXRhXG4gICAgLy8gKGVnLCBzbyB0aGF0IHdlIGtlZXAgYW4gdW5leHBpcmVkIGFjY2VzcyB0b2tlbiBhbmQgZG9uJ3QgY2FjaGUgb2xkIGVtYWlsXG4gICAgLy8gYWRkcmVzc2VzIGluIHNlcnZpY2VEYXRhLmVtYWlsKS4gVGhlIG9uRXh0ZXJuYWxMb2dpbiBob29rIGNhbiBiZSB1c2VkIHdoZW5cbiAgICAvLyBjcmVhdGluZyBvciB1cGRhdGluZyBhIHVzZXIsIHRvIG1vZGlmeSBvciBwYXNzIHRocm91Z2ggbW9yZSBvcHRpb25zIGFzXG4gICAgLy8gbmVlZGVkLlxuICAgIGxldCBvcHRzID0gdXNlciA/IHt9IDogb3B0aW9ucztcbiAgICBpZiAodGhpcy5fb25FeHRlcm5hbExvZ2luSG9vaykge1xuICAgICAgb3B0cyA9IGF3YWl0IHRoaXMuX29uRXh0ZXJuYWxMb2dpbkhvb2sob3B0aW9ucywgdXNlcik7XG4gICAgfVxuXG4gICAgaWYgKHVzZXIpIHtcbiAgICAgIGF3YWl0IHBpbkVuY3J5cHRlZEZpZWxkc1RvVXNlcihzZXJ2aWNlRGF0YSwgdXNlci5faWQpO1xuXG4gICAgICBsZXQgc2V0QXR0cnMgPSB7fTtcbiAgICAgIE9iamVjdC5rZXlzKHNlcnZpY2VEYXRhKS5mb3JFYWNoKGtleSA9PlxuICAgICAgICBzZXRBdHRyc1tgc2VydmljZXMuJHtzZXJ2aWNlTmFtZX0uJHtrZXl9YF0gPSBzZXJ2aWNlRGF0YVtrZXldXG4gICAgICApO1xuXG4gICAgICAvLyBYWFggTWF5YmUgd2Ugc2hvdWxkIHJlLXVzZSB0aGUgc2VsZWN0b3IgYWJvdmUgYW5kIG5vdGljZSBpZiB0aGUgdXBkYXRlXG4gICAgICAvLyAgICAgdG91Y2hlcyBub3RoaW5nP1xuICAgICAgc2V0QXR0cnMgPSB7IC4uLnNldEF0dHJzLCAuLi5vcHRzIH07XG4gICAgICBhd2FpdCB0aGlzLnVzZXJzLnVwZGF0ZUFzeW5jKHVzZXIuX2lkLCB7XG4gICAgICAgICRzZXQ6IHNldEF0dHJzXG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHtcbiAgICAgICAgdHlwZTogc2VydmljZU5hbWUsXG4gICAgICAgIHVzZXJJZDogdXNlci5faWRcbiAgICAgIH07XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIENyZWF0ZSBhIG5ldyB1c2VyIHdpdGggdGhlIHNlcnZpY2UgZGF0YS5cbiAgICAgIHVzZXIgPSB7c2VydmljZXM6IHt9fTtcbiAgICAgIHVzZXIuc2VydmljZXNbc2VydmljZU5hbWVdID0gc2VydmljZURhdGE7XG4gICAgICBjb25zdCB1c2VySWQgPSBhd2FpdCB0aGlzLmluc2VydFVzZXJEb2Mob3B0cywgdXNlcik7XG4gICAgICByZXR1cm4ge1xuICAgICAgICB0eXBlOiBzZXJ2aWNlTmFtZSxcbiAgICAgICAgdXNlcklkXG4gICAgICB9O1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogQHN1bW1hcnkgUmVtb3ZlcyBkZWZhdWx0IHJhdGUgbGltaXRpbmcgcnVsZVxuICAgKiBAbG9jdXMgU2VydmVyXG4gICAqIEBpbXBvcnRGcm9tUGFja2FnZSBhY2NvdW50cy1iYXNlXG4gICAqL1xuICByZW1vdmVEZWZhdWx0UmF0ZUxpbWl0KCkge1xuICAgIGNvbnN0IHJlc3AgPSBERFBSYXRlTGltaXRlci5yZW1vdmVSdWxlKHRoaXMuZGVmYXVsdFJhdGVMaW1pdGVyUnVsZUlkKTtcbiAgICB0aGlzLmRlZmF1bHRSYXRlTGltaXRlclJ1bGVJZCA9IG51bGw7XG4gICAgcmV0dXJuIHJlc3A7XG4gIH07XG5cbiAgLyoqXG4gICAqIEBzdW1tYXJ5IEFkZCBhIGRlZmF1bHQgcnVsZSBvZiBsaW1pdGluZyBsb2dpbnMsIGNyZWF0aW5nIG5ldyB1c2VycyBhbmQgcGFzc3dvcmQgcmVzZXRcbiAgICogdG8gNSB0aW1lcyBldmVyeSAxMCBzZWNvbmRzIHBlciBjb25uZWN0aW9uLlxuICAgKiBAbG9jdXMgU2VydmVyXG4gICAqIEBpbXBvcnRGcm9tUGFja2FnZSBhY2NvdW50cy1iYXNlXG4gICAqL1xuICBhZGREZWZhdWx0UmF0ZUxpbWl0KCkge1xuICAgIGlmICghdGhpcy5kZWZhdWx0UmF0ZUxpbWl0ZXJSdWxlSWQpIHtcbiAgICAgIHRoaXMuZGVmYXVsdFJhdGVMaW1pdGVyUnVsZUlkID0gRERQUmF0ZUxpbWl0ZXIuYWRkUnVsZSh7XG4gICAgICAgIHVzZXJJZDogbnVsbCxcbiAgICAgICAgY2xpZW50QWRkcmVzczogbnVsbCxcbiAgICAgICAgdHlwZTogJ21ldGhvZCcsXG4gICAgICAgIG5hbWU6IG5hbWUgPT4gWydsb2dpbicsICdjcmVhdGVVc2VyJywgJ3Jlc2V0UGFzc3dvcmQnLCAnZm9yZ290UGFzc3dvcmQnXVxuICAgICAgICAgIC5pbmNsdWRlcyhuYW1lKSxcbiAgICAgICAgY29ubmVjdGlvbklkOiAoY29ubmVjdGlvbklkKSA9PiB0cnVlLFxuICAgICAgfSwgNSwgMTAwMDApO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogQHN1bW1hcnkgQ3JlYXRlcyBvcHRpb25zIGZvciBlbWFpbCBzZW5kaW5nIGZvciByZXNldCBwYXNzd29yZCBhbmQgZW5yb2xsIGFjY291bnQgZW1haWxzLlxuICAgKiBZb3UgY2FuIHVzZSB0aGlzIGZ1bmN0aW9uIHdoZW4gY3VzdG9taXppbmcgYSByZXNldCBwYXNzd29yZCBvciBlbnJvbGwgYWNjb3VudCBlbWFpbCBzZW5kaW5nLlxuICAgKiBAbG9jdXMgU2VydmVyXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBlbWFpbCBXaGljaCBhZGRyZXNzIG9mIHRoZSB1c2VyJ3MgdG8gc2VuZCB0aGUgZW1haWwgdG8uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSB1c2VyIFRoZSB1c2VyIG9iamVjdCB0byBnZW5lcmF0ZSBvcHRpb25zIGZvci5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHVybCBVUkwgdG8gd2hpY2ggdXNlciBpcyBkaXJlY3RlZCB0byBjb25maXJtIHRoZSBlbWFpbC5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHJlYXNvbiBgcmVzZXRQYXNzd29yZGAgb3IgYGVucm9sbEFjY291bnRgLlxuICAgKiBAcmV0dXJucyB7T2JqZWN0fSBPcHRpb25zIHdoaWNoIGNhbiBiZSBwYXNzZWQgdG8gYEVtYWlsLnNlbmRgLlxuICAgKiBAaW1wb3J0RnJvbVBhY2thZ2UgYWNjb3VudHMtYmFzZVxuICAgKi9cbiAgYXN5bmMgZ2VuZXJhdGVPcHRpb25zRm9yRW1haWwoZW1haWwsIHVzZXIsIHVybCwgcmVhc29uLCBleHRyYSA9IHt9KXtcbiAgICBjb25zdCBvcHRpb25zID0ge1xuICAgICAgdG86IGVtYWlsLFxuICAgICAgZnJvbTogdGhpcy5lbWFpbFRlbXBsYXRlc1tyZWFzb25dLmZyb21cbiAgICAgICAgPyBhd2FpdCB0aGlzLmVtYWlsVGVtcGxhdGVzW3JlYXNvbl0uZnJvbSh1c2VyKVxuICAgICAgICA6IHRoaXMuZW1haWxUZW1wbGF0ZXMuZnJvbSxcbiAgICAgIHN1YmplY3Q6IGF3YWl0IHRoaXMuZW1haWxUZW1wbGF0ZXNbcmVhc29uXS5zdWJqZWN0KHVzZXIsIHVybCwgZXh0cmEpLFxuICAgIH07XG5cbiAgICBpZiAodHlwZW9mIHRoaXMuZW1haWxUZW1wbGF0ZXNbcmVhc29uXS50ZXh0ID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICBvcHRpb25zLnRleHQgPSBhd2FpdCB0aGlzLmVtYWlsVGVtcGxhdGVzW3JlYXNvbl0udGV4dCh1c2VyLCB1cmwsIGV4dHJhKTtcbiAgICB9XG5cbiAgICBpZiAodHlwZW9mIHRoaXMuZW1haWxUZW1wbGF0ZXNbcmVhc29uXS5odG1sID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICBvcHRpb25zLmh0bWwgPSBhd2FpdCB0aGlzLmVtYWlsVGVtcGxhdGVzW3JlYXNvbl0uaHRtbCh1c2VyLCB1cmwsIGV4dHJhKTtcbiAgICB9XG5cbiAgICBpZiAodHlwZW9mIHRoaXMuZW1haWxUZW1wbGF0ZXMuaGVhZGVycyA9PT0gJ29iamVjdCcpIHtcbiAgICAgIG9wdGlvbnMuaGVhZGVycyA9IHRoaXMuZW1haWxUZW1wbGF0ZXMuaGVhZGVycztcbiAgICB9XG5cbiAgICByZXR1cm4gb3B0aW9ucztcbiAgfTtcblxuICBhc3luYyBfY2hlY2tGb3JDYXNlSW5zZW5zaXRpdmVEdXBsaWNhdGVzKFxuICAgIGZpZWxkTmFtZSxcbiAgICBkaXNwbGF5TmFtZSxcbiAgICBmaWVsZFZhbHVlLFxuICAgIG93blVzZXJJZFxuICApIHtcbiAgICAvLyBTb21lIHRlc3RzIG5lZWQgdGhlIGFiaWxpdHkgdG8gYWRkIHVzZXJzIHdpdGggdGhlIHNhbWUgY2FzZSBpbnNlbnNpdGl2ZVxuICAgIC8vIHZhbHVlLCBoZW5jZSB0aGUgX3NraXBDYXNlSW5zZW5zaXRpdmVDaGVja3NGb3JUZXN0IGNoZWNrXG4gICAgY29uc3Qgc2tpcENoZWNrID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eS5jYWxsKFxuICAgICAgdGhpcy5fc2tpcENhc2VJbnNlbnNpdGl2ZUNoZWNrc0ZvclRlc3QsXG4gICAgICBmaWVsZFZhbHVlXG4gICAgKTtcblxuICAgIGlmIChmaWVsZFZhbHVlICYmICFza2lwQ2hlY2spIHtcbiAgICAgIGNvbnN0IG1hdGNoZWRVc2VycyA9IGF3YWl0IE1ldGVvci51c2Vyc1xuICAgICAgICAuZmluZChcbiAgICAgICAgICB0aGlzLl9zZWxlY3RvckZvckZhc3RDYXNlSW5zZW5zaXRpdmVMb29rdXAoZmllbGROYW1lLCBmaWVsZFZhbHVlKSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBmaWVsZHM6IHsgX2lkOiAxIH0sXG4gICAgICAgICAgICAvLyB3ZSBvbmx5IG5lZWQgYSBtYXhpbXVtIG9mIDIgdXNlcnMgZm9yIHRoZSBsb2dpYyBiZWxvdyB0byB3b3JrXG4gICAgICAgICAgICBsaW1pdDogMixcbiAgICAgICAgICB9XG4gICAgICAgIClcbiAgICAgICAgLmZldGNoQXN5bmMoKTtcblxuICAgICAgaWYgKFxuICAgICAgICBtYXRjaGVkVXNlcnMubGVuZ3RoID4gMCAmJlxuICAgICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGEgdXNlcklkIHlldCwgYW55IG1hdGNoIHdlIGZpbmQgaXMgYSBkdXBsaWNhdGVcbiAgICAgICAgKCFvd25Vc2VySWQgfHxcbiAgICAgICAgICAvLyBPdGhlcndpc2UsIGNoZWNrIHRvIHNlZSBpZiB0aGVyZSBhcmUgbXVsdGlwbGUgbWF0Y2hlcyBvciBhIG1hdGNoXG4gICAgICAgICAgLy8gdGhhdCBpcyBub3QgdXNcbiAgICAgICAgICBtYXRjaGVkVXNlcnMubGVuZ3RoID4gMSB8fCBtYXRjaGVkVXNlcnNbMF0uX2lkICE9PSBvd25Vc2VySWQpXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5faGFuZGxlRXJyb3IoYCR7ZGlzcGxheU5hbWV9IGFscmVhZHkgZXhpc3RzLmApO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICBhc3luYyBfY3JlYXRlVXNlckNoZWNraW5nRHVwbGljYXRlcyh7IHVzZXIsIGVtYWlsLCB1c2VybmFtZSwgb3B0aW9ucyB9KSB7XG4gICAgY29uc3QgbmV3VXNlciA9IHtcbiAgICAgIC4uLnVzZXIsXG4gICAgICAuLi4odXNlcm5hbWUgPyB7IHVzZXJuYW1lIH0gOiB7fSksXG4gICAgICAuLi4oZW1haWwgPyB7IGVtYWlsczogW3sgYWRkcmVzczogZW1haWwsIHZlcmlmaWVkOiBmYWxzZSB9XSB9IDoge30pLFxuICAgIH07XG5cbiAgICAvLyBQZXJmb3JtIGEgY2FzZSBpbnNlbnNpdGl2ZSBjaGVjayBiZWZvcmUgaW5zZXJ0XG4gICAgYXdhaXQgdGhpcy5fY2hlY2tGb3JDYXNlSW5zZW5zaXRpdmVEdXBsaWNhdGVzKCd1c2VybmFtZScsICdVc2VybmFtZScsIHVzZXJuYW1lKTtcbiAgICBhd2FpdCB0aGlzLl9jaGVja0ZvckNhc2VJbnNlbnNpdGl2ZUR1cGxpY2F0ZXMoJ2VtYWlscy5hZGRyZXNzJywgJ0VtYWlsJywgZW1haWwpO1xuXG4gICAgY29uc3QgdXNlcklkID0gYXdhaXQgdGhpcy5pbnNlcnRVc2VyRG9jKG9wdGlvbnMsIG5ld1VzZXIpO1xuICAgIC8vIFBlcmZvcm0gYW5vdGhlciBjaGVjayBhZnRlciBpbnNlcnQsIGluIGNhc2UgYSBtYXRjaGluZyB1c2VyIGhhcyBiZWVuXG4gICAgLy8gaW5zZXJ0ZWQgaW4gdGhlIG1lYW50aW1lXG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuX2NoZWNrRm9yQ2FzZUluc2Vuc2l0aXZlRHVwbGljYXRlcygndXNlcm5hbWUnLCAnVXNlcm5hbWUnLCB1c2VybmFtZSwgdXNlcklkKTtcbiAgICAgIGF3YWl0IHRoaXMuX2NoZWNrRm9yQ2FzZUluc2Vuc2l0aXZlRHVwbGljYXRlcygnZW1haWxzLmFkZHJlc3MnLCAnRW1haWwnLCBlbWFpbCwgdXNlcklkKTtcbiAgICB9IGNhdGNoIChleCkge1xuICAgICAgLy8gUmVtb3ZlIGluc2VydGVkIHVzZXIgaWYgdGhlIGNoZWNrIGZhaWxzXG4gICAgICBhd2FpdCBNZXRlb3IudXNlcnMucmVtb3ZlQXN5bmModXNlcklkKTtcbiAgICAgIHRocm93IGV4O1xuICAgIH1cbiAgICByZXR1cm4gdXNlcklkO1xuICB9XG5cbiAgX2hhbmRsZUVycm9yID0gKG1zZywgdGhyb3dFcnJvciA9IHRydWUsIGVycm9yQ29kZSA9IDQwMykgPT4ge1xuICAgIGNvbnN0IGlzRXJyb3JBbWJpZ3VvdXMgPSB0aGlzLl9vcHRpb25zLmFtYmlndW91c0Vycm9yTWVzc2FnZXMgPz8gdHJ1ZTtcbiAgICBjb25zdCBlcnJvciA9IG5ldyBNZXRlb3IuRXJyb3IoXG4gICAgICBlcnJvckNvZGUsXG4gICAgICBpc0Vycm9yQW1iaWd1b3VzXG4gICAgICAgID8gJ1NvbWV0aGluZyB3ZW50IHdyb25nLiBQbGVhc2UgY2hlY2sgeW91ciBjcmVkZW50aWFscy4nXG4gICAgICAgIDogbXNnXG4gICAgKTtcbiAgICBpZiAodGhyb3dFcnJvcikge1xuICAgICAgdGhyb3cgZXJyb3I7XG4gICAgfVxuICAgIHJldHVybiBlcnJvcjtcbiAgfVxuXG4gIF91c2VyUXVlcnlWYWxpZGF0b3IgPSBNYXRjaC5XaGVyZSh1c2VyID0+IHtcbiAgICBjaGVjayh1c2VyLCB7XG4gICAgICBpZDogTWF0Y2guT3B0aW9uYWwoTWF0Y2guTm9uRW1wdHlTdHJpbmcpLFxuICAgICAgdXNlcm5hbWU6IE1hdGNoLk9wdGlvbmFsKE1hdGNoLk5vbkVtcHR5U3RyaW5nKSxcbiAgICAgIGVtYWlsOiBNYXRjaC5PcHRpb25hbChNYXRjaC5Ob25FbXB0eVN0cmluZylcbiAgICB9KTtcbiAgICBpZiAoT2JqZWN0LmtleXModXNlcikubGVuZ3RoICE9PSAxKVxuICAgICAgdGhyb3cgbmV3IE1hdGNoLkVycm9yKFwiVXNlciBwcm9wZXJ0eSBtdXN0IGhhdmUgZXhhY3RseSBvbmUgZmllbGRcIik7XG4gICAgcmV0dXJuIHRydWU7XG4gIH0pO1xuXG59XG5cbi8vIEdpdmUgZWFjaCBsb2dpbiBob29rIGNhbGxiYWNrIGEgZnJlc2ggY2xvbmVkIGNvcHkgb2YgdGhlIGF0dGVtcHRcbi8vIG9iamVjdCwgYnV0IGRvbid0IGNsb25lIHRoZSBjb25uZWN0aW9uLlxuLy9cbmNvbnN0IGNsb25lQXR0ZW1wdFdpdGhDb25uZWN0aW9uID0gKGNvbm5lY3Rpb24sIGF0dGVtcHQpID0+IHtcbiAgY29uc3QgY2xvbmVkQXR0ZW1wdCA9IEVKU09OLmNsb25lKGF0dGVtcHQpO1xuICBjbG9uZWRBdHRlbXB0LmNvbm5lY3Rpb24gPSBjb25uZWN0aW9uO1xuICByZXR1cm4gY2xvbmVkQXR0ZW1wdDtcbn07XG5cbmNvbnN0IHRyeUxvZ2luTWV0aG9kID0gYXN5bmMgKHR5cGUsIGZuKSA9PiB7XG4gIGxldCByZXN1bHQ7XG4gIHRyeSB7XG4gICAgcmVzdWx0ID0gYXdhaXQgZm4oKTtcbiAgfVxuICBjYXRjaCAoZSkge1xuICAgIHJlc3VsdCA9IHtlcnJvcjogZX07XG4gIH1cblxuICBpZiAocmVzdWx0ICYmICFyZXN1bHQudHlwZSAmJiB0eXBlKVxuICAgIHJlc3VsdC50eXBlID0gdHlwZTtcblxuICByZXR1cm4gcmVzdWx0O1xufTtcblxuY29uc3Qgc2V0dXBEZWZhdWx0TG9naW5IYW5kbGVycyA9IGFjY291bnRzID0+IHtcbiAgYWNjb3VudHMucmVnaXN0ZXJMb2dpbkhhbmRsZXIoXCJyZXN1bWVcIiwgZnVuY3Rpb24gKG9wdGlvbnMpIHtcbiAgICByZXR1cm4gZGVmYXVsdFJlc3VtZUxvZ2luSGFuZGxlci5jYWxsKHRoaXMsIGFjY291bnRzLCBvcHRpb25zKTtcbiAgfSk7XG59O1xuXG4vLyBMb2dpbiBoYW5kbGVyIGZvciByZXN1bWUgdG9rZW5zLlxuY29uc3QgZGVmYXVsdFJlc3VtZUxvZ2luSGFuZGxlciA9IGFzeW5jIChhY2NvdW50cywgb3B0aW9ucykgPT4ge1xuICBpZiAoIW9wdGlvbnMucmVzdW1lKVxuICAgIHJldHVybiB1bmRlZmluZWQ7XG5cbiAgY2hlY2sob3B0aW9ucy5yZXN1bWUsIFN0cmluZyk7XG5cbiAgY29uc3QgaGFzaGVkVG9rZW4gPSBhY2NvdW50cy5faGFzaExvZ2luVG9rZW4ob3B0aW9ucy5yZXN1bWUpO1xuXG4gIC8vIEZpcnN0IGxvb2sgZm9yIGp1c3QgdGhlIG5ldy1zdHlsZSBoYXNoZWQgbG9naW4gdG9rZW4sIHRvIGF2b2lkXG4gIC8vIHNlbmRpbmcgdGhlIHVuaGFzaGVkIHRva2VuIHRvIHRoZSBkYXRhYmFzZSBpbiBhIHF1ZXJ5IGlmIHdlIGRvbid0XG4gIC8vIG5lZWQgdG8uXG4gIGxldCB1c2VyID0gYXdhaXQgYWNjb3VudHMudXNlcnMuZmluZE9uZUFzeW5jKFxuICAgIHtcInNlcnZpY2VzLnJlc3VtZS5sb2dpblRva2Vucy5oYXNoZWRUb2tlblwiOiBoYXNoZWRUb2tlbn0sXG4gICAge2ZpZWxkczoge1wic2VydmljZXMucmVzdW1lLmxvZ2luVG9rZW5zLiRcIjogMX19KTtcblxuICBpZiAoISB1c2VyKSB7XG4gICAgLy8gSWYgd2UgZGlkbid0IGZpbmQgdGhlIGhhc2hlZCBsb2dpbiB0b2tlbiwgdHJ5IGFsc28gbG9va2luZyBmb3JcbiAgICAvLyB0aGUgb2xkLXN0eWxlIHVuaGFzaGVkIHRva2VuLiAgQnV0IHdlIG5lZWQgdG8gbG9vayBmb3IgZWl0aGVyXG4gICAgLy8gdGhlIG9sZC1zdHlsZSB0b2tlbiBPUiB0aGUgbmV3LXN0eWxlIHRva2VuLCBiZWNhdXNlIGFub3RoZXJcbiAgICAvLyBjbGllbnQgY29ubmVjdGlvbiBsb2dnaW5nIGluIHNpbXVsdGFuZW91c2x5IG1pZ2h0IGhhdmUgYWxyZWFkeVxuICAgIC8vIGNvbnZlcnRlZCB0aGUgdG9rZW4uXG4gICAgdXNlciA9ICBhd2FpdCBhY2NvdW50cy51c2Vycy5maW5kT25lQXN5bmMoe1xuICAgICAgICAkb3I6IFtcbiAgICAgICAgICB7XCJzZXJ2aWNlcy5yZXN1bWUubG9naW5Ub2tlbnMuaGFzaGVkVG9rZW5cIjogaGFzaGVkVG9rZW59LFxuICAgICAgICAgIHtcInNlcnZpY2VzLnJlc3VtZS5sb2dpblRva2Vucy50b2tlblwiOiBvcHRpb25zLnJlc3VtZX1cbiAgICAgICAgXVxuICAgICAgfSxcbiAgICAgIC8vIE5vdGU6IENhbm5vdCB1c2UgLi4ubG9naW5Ub2tlbnMuJCBwb3NpdGlvbmFsIG9wZXJhdG9yIHdpdGggJG9yIHF1ZXJ5LlxuICAgICAge2ZpZWxkczoge1wic2VydmljZXMucmVzdW1lLmxvZ2luVG9rZW5zXCI6IDF9fSk7XG4gIH1cblxuICBpZiAoISB1c2VyKVxuICAgIHJldHVybiB7XG4gICAgICBlcnJvcjogbmV3IE1ldGVvci5FcnJvcig0MDMsIFwiWW91J3ZlIGJlZW4gbG9nZ2VkIG91dCBieSB0aGUgc2VydmVyLiBQbGVhc2UgbG9nIGluIGFnYWluLlwiKVxuICAgIH07XG5cbiAgLy8gRmluZCB0aGUgdG9rZW4sIHdoaWNoIHdpbGwgZWl0aGVyIGJlIGFuIG9iamVjdCB3aXRoIGZpZWxkc1xuICAvLyB7aGFzaGVkVG9rZW4sIHdoZW59IGZvciBhIGhhc2hlZCB0b2tlbiBvciB7dG9rZW4sIHdoZW59IGZvciBhblxuICAvLyB1bmhhc2hlZCB0b2tlbi5cbiAgbGV0IG9sZFVuaGFzaGVkU3R5bGVUb2tlbjtcbiAgbGV0IHRva2VuID0gdXNlci5zZXJ2aWNlcy5yZXN1bWUubG9naW5Ub2tlbnMuZmluZCh0b2tlbiA9PlxuICAgIHRva2VuLmhhc2hlZFRva2VuID09PSBoYXNoZWRUb2tlblxuICApO1xuICBpZiAodG9rZW4pIHtcbiAgICBvbGRVbmhhc2hlZFN0eWxlVG9rZW4gPSBmYWxzZTtcbiAgfSBlbHNlIHtcbiAgICB0b2tlbiA9IHVzZXIuc2VydmljZXMucmVzdW1lLmxvZ2luVG9rZW5zLmZpbmQodG9rZW4gPT5cbiAgICAgIHRva2VuLnRva2VuID09PSBvcHRpb25zLnJlc3VtZVxuICAgICk7XG4gICAgb2xkVW5oYXNoZWRTdHlsZVRva2VuID0gdHJ1ZTtcbiAgfVxuXG4gIGNvbnN0IHRva2VuRXhwaXJlcyA9IGFjY291bnRzLl90b2tlbkV4cGlyYXRpb24odG9rZW4ud2hlbik7XG4gIGlmIChuZXcgRGF0ZSgpID49IHRva2VuRXhwaXJlcylcbiAgICByZXR1cm4ge1xuICAgICAgdXNlcklkOiB1c2VyLl9pZCxcbiAgICAgIGVycm9yOiBuZXcgTWV0ZW9yLkVycm9yKDQwMywgXCJZb3VyIHNlc3Npb24gaGFzIGV4cGlyZWQuIFBsZWFzZSBsb2cgaW4gYWdhaW4uXCIpXG4gICAgfTtcblxuICAvLyBVcGRhdGUgdG8gYSBoYXNoZWQgdG9rZW4gd2hlbiBhbiB1bmhhc2hlZCB0b2tlbiBpcyBlbmNvdW50ZXJlZC5cbiAgaWYgKG9sZFVuaGFzaGVkU3R5bGVUb2tlbikge1xuICAgIC8vIE9ubHkgYWRkIHRoZSBuZXcgaGFzaGVkIHRva2VuIGlmIHRoZSBvbGQgdW5oYXNoZWQgdG9rZW4gc3RpbGxcbiAgICAvLyBleGlzdHMgKHRoaXMgYXZvaWRzIHJlc3VycmVjdGluZyB0aGUgdG9rZW4gaWYgaXQgd2FzIGRlbGV0ZWRcbiAgICAvLyBhZnRlciB3ZSByZWFkIGl0KS4gIFVzaW5nICRhZGRUb1NldCBhdm9pZHMgZ2V0dGluZyBhbiBpbmRleFxuICAgIC8vIGVycm9yIGlmIGFub3RoZXIgY2xpZW50IGxvZ2dpbmcgaW4gc2ltdWx0YW5lb3VzbHkgaGFzIGFscmVhZHlcbiAgICAvLyBpbnNlcnRlZCB0aGUgbmV3IGhhc2hlZCB0b2tlbi5cbiAgICBhd2FpdCBhY2NvdW50cy51c2Vycy51cGRhdGVBc3luYyhcbiAgICAgIHtcbiAgICAgICAgX2lkOiB1c2VyLl9pZCxcbiAgICAgICAgXCJzZXJ2aWNlcy5yZXN1bWUubG9naW5Ub2tlbnMudG9rZW5cIjogb3B0aW9ucy5yZXN1bWVcbiAgICAgIH0sXG4gICAgICB7JGFkZFRvU2V0OiB7XG4gICAgICAgICAgXCJzZXJ2aWNlcy5yZXN1bWUubG9naW5Ub2tlbnNcIjoge1xuICAgICAgICAgICAgXCJoYXNoZWRUb2tlblwiOiBoYXNoZWRUb2tlbixcbiAgICAgICAgICAgIFwid2hlblwiOiB0b2tlbi53aGVuXG4gICAgICAgICAgfVxuICAgICAgICB9fVxuICAgICk7XG5cbiAgICAvLyBSZW1vdmUgdGhlIG9sZCB0b2tlbiAqYWZ0ZXIqIGFkZGluZyB0aGUgbmV3LCBzaW5jZSBvdGhlcndpc2VcbiAgICAvLyBhbm90aGVyIGNsaWVudCB0cnlpbmcgdG8gbG9naW4gYmV0d2VlbiBvdXIgcmVtb3ZpbmcgdGhlIG9sZCBhbmRcbiAgICAvLyBhZGRpbmcgdGhlIG5ldyB3b3VsZG4ndCBmaW5kIGEgdG9rZW4gdG8gbG9naW4gd2l0aC5cbiAgICBhd2FpdCBhY2NvdW50cy51c2Vycy51cGRhdGVBc3luYyh1c2VyLl9pZCwge1xuICAgICAgJHB1bGw6IHtcbiAgICAgICAgXCJzZXJ2aWNlcy5yZXN1bWUubG9naW5Ub2tlbnNcIjogeyBcInRva2VuXCI6IG9wdGlvbnMucmVzdW1lIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgdXNlcklkOiB1c2VyLl9pZCxcbiAgICBzdGFtcGVkTG9naW5Ub2tlbjoge1xuICAgICAgdG9rZW46IG9wdGlvbnMucmVzdW1lLFxuICAgICAgd2hlbjogdG9rZW4ud2hlblxuICAgIH1cbiAgfTtcbn07XG5cbmNvbnN0IGV4cGlyZVBhc3N3b3JkVG9rZW4gPVxuICBhc3luYyAoXG4gICAgYWNjb3VudHMsXG4gICAgb2xkZXN0VmFsaWREYXRlLFxuICAgIHRva2VuRmlsdGVyLFxuICAgIHVzZXJJZFxuICApID0+IHtcbiAgICAvLyBib29sZWFuIHZhbHVlIHVzZWQgdG8gZGV0ZXJtaW5lIGlmIHRoaXMgbWV0aG9kIHdhcyBjYWxsZWQgZnJvbSBlbnJvbGwgYWNjb3VudCB3b3JrZmxvd1xuICAgIGxldCBpc0Vucm9sbCA9IGZhbHNlO1xuICAgIGNvbnN0IHVzZXJGaWx0ZXIgPSB1c2VySWQgPyB7IF9pZDogdXNlcklkIH0gOiB7fTtcbiAgICAvLyBjaGVjayBpZiB0aGlzIG1ldGhvZCB3YXMgY2FsbGVkIGZyb20gZW5yb2xsIGFjY291bnQgd29ya2Zsb3dcbiAgICBpZiAodG9rZW5GaWx0ZXJbJ3NlcnZpY2VzLnBhc3N3b3JkLmVucm9sbC5yZWFzb24nXSkge1xuICAgICAgaXNFbnJvbGwgPSB0cnVlO1xuICAgIH1cbiAgICBsZXQgcmVzZXRSYW5nZU9yID0ge1xuICAgICAgJG9yOiBbXG4gICAgICAgIHsgXCJzZXJ2aWNlcy5wYXNzd29yZC5yZXNldC53aGVuXCI6IHsgJGx0OiBvbGRlc3RWYWxpZERhdGUgfSB9LFxuICAgICAgICB7IFwic2VydmljZXMucGFzc3dvcmQucmVzZXQud2hlblwiOiB7ICRsdDogK29sZGVzdFZhbGlkRGF0ZSB9IH1cbiAgICAgIF1cbiAgICB9O1xuICAgIGlmIChpc0Vucm9sbCkge1xuICAgICAgcmVzZXRSYW5nZU9yID0ge1xuICAgICAgICAkb3I6IFtcbiAgICAgICAgICB7IFwic2VydmljZXMucGFzc3dvcmQuZW5yb2xsLndoZW5cIjogeyAkbHQ6IG9sZGVzdFZhbGlkRGF0ZSB9IH0sXG4gICAgICAgICAgeyBcInNlcnZpY2VzLnBhc3N3b3JkLmVucm9sbC53aGVuXCI6IHsgJGx0OiArb2xkZXN0VmFsaWREYXRlIH0gfVxuICAgICAgICBdXG4gICAgICB9O1xuICAgIH1cbiAgICBjb25zdCBleHBpcmVGaWx0ZXIgPSB7ICRhbmQ6IFt0b2tlbkZpbHRlciwgcmVzZXRSYW5nZU9yXSB9O1xuICAgIGlmIChpc0Vucm9sbCkge1xuICAgICAgYXdhaXQgYWNjb3VudHMudXNlcnMudXBkYXRlQXN5bmMoeyAuLi51c2VyRmlsdGVyLCAuLi5leHBpcmVGaWx0ZXIgfSwge1xuICAgICAgICAkdW5zZXQ6IHtcbiAgICAgICAgICBcInNlcnZpY2VzLnBhc3N3b3JkLmVucm9sbFwiOiBcIlwiXG4gICAgICAgIH1cbiAgICAgIH0sIHsgbXVsdGk6IHRydWUgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGF3YWl0IGFjY291bnRzLnVzZXJzLnVwZGF0ZUFzeW5jKHsgLi4udXNlckZpbHRlciwgLi4uZXhwaXJlRmlsdGVyIH0sIHtcbiAgICAgICAgJHVuc2V0OiB7XG4gICAgICAgICAgXCJzZXJ2aWNlcy5wYXNzd29yZC5yZXNldFwiOiBcIlwiXG4gICAgICAgIH1cbiAgICAgIH0sIHsgbXVsdGk6IHRydWUgfSk7XG4gICAgfVxuXG4gIH07XG5cbmNvbnN0IHNldEV4cGlyZVRva2Vuc0ludGVydmFsID0gYWNjb3VudHMgPT4ge1xuICBhY2NvdW50cy5leHBpcmVUb2tlbkludGVydmFsID0gTWV0ZW9yLnNldEludGVydmFsKGFzeW5jICgpID0+IHtcbiAgIGF3YWl0IGFjY291bnRzLl9leHBpcmVUb2tlbnMoKTtcbiAgIGF3YWl0IGFjY291bnRzLl9leHBpcmVQYXNzd29yZFJlc2V0VG9rZW5zKCk7XG4gICBhd2FpdCBhY2NvdW50cy5fZXhwaXJlUGFzc3dvcmRFbnJvbGxUb2tlbnMoKTtcbiAgfSwgRVhQSVJFX1RPS0VOU19JTlRFUlZBTF9NUyk7XG59O1xuXG5jb25zdCBPQXV0aEVuY3J5cHRpb24gPSBQYWNrYWdlW1wib2F1dGgtZW5jcnlwdGlvblwiXT8uT0F1dGhFbmNyeXB0aW9uO1xuXG4vLyBPQXV0aCBzZXJ2aWNlIGRhdGEgaXMgdGVtcG9yYXJpbHkgc3RvcmVkIGluIHRoZSBwZW5kaW5nIGNyZWRlbnRpYWxzXG4vLyBjb2xsZWN0aW9uIGR1cmluZyB0aGUgb2F1dGggYXV0aGVudGljYXRpb24gcHJvY2Vzcy4gIFNlbnNpdGl2ZSBkYXRhXG4vLyBzdWNoIGFzIGFjY2VzcyB0b2tlbnMgYXJlIGVuY3J5cHRlZCB3aXRob3V0IHRoZSB1c2VyIGlkIGJlY2F1c2Vcbi8vIHdlIGRvbid0IGtub3cgdGhlIHVzZXIgaWQgeWV0LiAgV2UgcmUtZW5jcnlwdCB0aGVzZSBmaWVsZHMgd2l0aCB0aGVcbi8vIHVzZXIgaWQgaW5jbHVkZWQgd2hlbiBzdG9yaW5nIHRoZSBzZXJ2aWNlIGRhdGEgcGVybWFuZW50bHkgaW5cbi8vIHRoZSB1c2VycyBjb2xsZWN0aW9uLlxuLy9cbmNvbnN0IHBpbkVuY3J5cHRlZEZpZWxkc1RvVXNlciA9IChzZXJ2aWNlRGF0YSwgdXNlcklkKSA9PiB7XG4gIE9iamVjdC5rZXlzKHNlcnZpY2VEYXRhKS5mb3JFYWNoKGtleSA9PiB7XG4gICAgbGV0IHZhbHVlID0gc2VydmljZURhdGFba2V5XTtcbiAgICBpZiAoT0F1dGhFbmNyeXB0aW9uPy5pc1NlYWxlZCh2YWx1ZSkpXG4gICAgICB2YWx1ZSA9IE9BdXRoRW5jcnlwdGlvbi5zZWFsKE9BdXRoRW5jcnlwdGlvbi5vcGVuKHZhbHVlKSwgdXNlcklkKTtcbiAgICBzZXJ2aWNlRGF0YVtrZXldID0gdmFsdWU7XG4gIH0pO1xufTtcblxuLy8gWFhYIHNlZSBjb21tZW50IG9uIEFjY291bnRzLmNyZWF0ZVVzZXIgaW4gcGFzc3dvcmRzX3NlcnZlciBhYm91dCBhZGRpbmcgYVxuLy8gc2Vjb25kIFwic2VydmVyIG9wdGlvbnNcIiBhcmd1bWVudC5cbmNvbnN0IGRlZmF1bHRDcmVhdGVVc2VySG9vayA9IChvcHRpb25zLCB1c2VyKSA9PiB7XG4gIGlmIChvcHRpb25zLnByb2ZpbGUpXG4gICAgdXNlci5wcm9maWxlID0gb3B0aW9ucy5wcm9maWxlO1xuICByZXR1cm4gdXNlcjtcbn07XG5cbi8vIFZhbGlkYXRlIG5ldyB1c2VyJ3MgZW1haWwgb3IgR29vZ2xlL0ZhY2Vib29rL0dpdEh1YiBhY2NvdW50J3MgZW1haWxcbmZ1bmN0aW9uIGRlZmF1bHRWYWxpZGF0ZU5ld1VzZXJIb29rKHVzZXIpIHtcbiAgY29uc3QgZG9tYWluID0gdGhpcy5fb3B0aW9ucy5yZXN0cmljdENyZWF0aW9uQnlFbWFpbERvbWFpbjtcbiAgaWYgKCFkb21haW4pIHtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGxldCBlbWFpbElzR29vZCA9IGZhbHNlO1xuICBpZiAodXNlci5lbWFpbHMgJiYgdXNlci5lbWFpbHMubGVuZ3RoID4gMCkge1xuICAgIGVtYWlsSXNHb29kID0gdXNlci5lbWFpbHMucmVkdWNlKFxuICAgICAgKHByZXYsIGVtYWlsKSA9PiBwcmV2IHx8IHRoaXMuX3Rlc3RFbWFpbERvbWFpbihlbWFpbC5hZGRyZXNzKSwgZmFsc2VcbiAgICApO1xuICB9IGVsc2UgaWYgKHVzZXIuc2VydmljZXMgJiYgT2JqZWN0LnZhbHVlcyh1c2VyLnNlcnZpY2VzKS5sZW5ndGggPiAwKSB7XG4gICAgLy8gRmluZCBhbnkgZW1haWwgb2YgYW55IHNlcnZpY2UgYW5kIGNoZWNrIGl0XG4gICAgZW1haWxJc0dvb2QgPSBPYmplY3QudmFsdWVzKHVzZXIuc2VydmljZXMpLnJlZHVjZShcbiAgICAgIChwcmV2LCBzZXJ2aWNlKSA9PiBzZXJ2aWNlLmVtYWlsICYmIHRoaXMuX3Rlc3RFbWFpbERvbWFpbihzZXJ2aWNlLmVtYWlsKSxcbiAgICAgIGZhbHNlLFxuICAgICk7XG4gIH1cblxuICBpZiAoZW1haWxJc0dvb2QpIHtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIGlmICh0eXBlb2YgZG9tYWluID09PSAnc3RyaW5nJykge1xuICAgIHRocm93IG5ldyBNZXRlb3IuRXJyb3IoNDAzLCBgQCR7ZG9tYWlufSBlbWFpbCByZXF1aXJlZGApO1xuICB9IGVsc2Uge1xuICAgIHRocm93IG5ldyBNZXRlb3IuRXJyb3IoNDAzLCBcIkVtYWlsIGRvZXNuJ3QgbWF0Y2ggdGhlIGNyaXRlcmlhLlwiKTtcbiAgfVxufVxuXG5jb25zdCBzZXR1cFVzZXJzQ29sbGVjdGlvbiA9IGFzeW5jIHVzZXJzID0+IHtcbiAgLy8vXG4gIC8vLyBSRVNUUklDVElORyBXUklURVMgVE8gVVNFUiBPQkpFQ1RTXG4gIC8vL1xuICB1c2Vycy5hbGxvdyh7XG4gICAgLy8gY2xpZW50cyBjYW4gbW9kaWZ5IHRoZSBwcm9maWxlIGZpZWxkIG9mIHRoZWlyIG93biBkb2N1bWVudCwgYW5kXG4gICAgLy8gbm90aGluZyBlbHNlLlxuICAgIHVwZGF0ZTogKHVzZXJJZCwgdXNlciwgZmllbGRzLCBtb2RpZmllcikgPT4ge1xuICAgICAgLy8gbWFrZSBzdXJlIGl0IGlzIG91ciByZWNvcmRcbiAgICAgIGlmICh1c2VyLl9pZCAhPT0gdXNlcklkKSB7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gdXNlciBjYW4gb25seSBtb2RpZnkgdGhlICdwcm9maWxlJyBmaWVsZC4gc2V0cyB0byBtdWx0aXBsZVxuICAgICAgLy8gc3ViLWtleXMgKGVnIHByb2ZpbGUuZm9vIGFuZCBwcm9maWxlLmJhcikgYXJlIG1lcmdlZCBpbnRvIGVudHJ5XG4gICAgICAvLyBpbiB0aGUgZmllbGRzIGxpc3QuXG4gICAgICBpZiAoZmllbGRzLmxlbmd0aCAhPT0gMSB8fCBmaWVsZHNbMF0gIT09ICdwcm9maWxlJykge1xuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH0sXG4gICAgZmV0Y2g6IFsnX2lkJ10gLy8gd2Ugb25seSBsb29rIGF0IF9pZC5cbiAgfSk7XG5cbiAgLy8vIERFRkFVTFQgSU5ERVhFUyBPTiBVU0VSU1xuICBhd2FpdCB1c2Vycy5jcmVhdGVJbmRleEFzeW5jKCd1c2VybmFtZScsIHsgdW5pcXVlOiB0cnVlLCBzcGFyc2U6IHRydWUgfSk7XG4gIGF3YWl0IHVzZXJzLmNyZWF0ZUluZGV4QXN5bmMoJ2VtYWlscy5hZGRyZXNzJywgeyB1bmlxdWU6IHRydWUsIHNwYXJzZTogdHJ1ZSB9KTtcbiAgYXdhaXQgdXNlcnMuY3JlYXRlSW5kZXhBc3luYygnc2VydmljZXMucmVzdW1lLmxvZ2luVG9rZW5zLmhhc2hlZFRva2VuJyxcbiAgICB7IHVuaXF1ZTogdHJ1ZSwgc3BhcnNlOiB0cnVlIH0pO1xuICBhd2FpdCB1c2Vycy5jcmVhdGVJbmRleEFzeW5jKCdzZXJ2aWNlcy5yZXN1bWUubG9naW5Ub2tlbnMudG9rZW4nLFxuICAgIHsgdW5pcXVlOiB0cnVlLCBzcGFyc2U6IHRydWUgfSk7XG4gIC8vIEZvciB0YWtpbmcgY2FyZSBvZiBsb2dvdXRPdGhlckNsaWVudHMgY2FsbHMgdGhhdCBjcmFzaGVkIGJlZm9yZSB0aGVcbiAgLy8gdG9rZW5zIHdlcmUgZGVsZXRlZC5cbiAgYXdhaXQgdXNlcnMuY3JlYXRlSW5kZXhBc3luYygnc2VydmljZXMucmVzdW1lLmhhdmVMb2dpblRva2Vuc1RvRGVsZXRlJyxcbiAgICB7IHNwYXJzZTogdHJ1ZSB9KTtcbiAgLy8gRm9yIGV4cGlyaW5nIGxvZ2luIHRva2Vuc1xuICBhd2FpdCB1c2Vycy5jcmVhdGVJbmRleEFzeW5jKFwic2VydmljZXMucmVzdW1lLmxvZ2luVG9rZW5zLndoZW5cIiwgeyBzcGFyc2U6IHRydWUgfSk7XG4gIC8vIEZvciBleHBpcmluZyBwYXNzd29yZCB0b2tlbnNcbiAgYXdhaXQgdXNlcnMuY3JlYXRlSW5kZXhBc3luYygnc2VydmljZXMucGFzc3dvcmQucmVzZXQud2hlbicsIHsgc3BhcnNlOiB0cnVlIH0pO1xuICBhd2FpdCB1c2Vycy5jcmVhdGVJbmRleEFzeW5jKCdzZXJ2aWNlcy5wYXNzd29yZC5lbnJvbGwud2hlbicsIHsgc3BhcnNlOiB0cnVlIH0pO1xufTtcblxuXG4vLyBHZW5lcmF0ZXMgcGVybXV0YXRpb25zIG9mIGFsbCBjYXNlIHZhcmlhdGlvbnMgb2YgYSBnaXZlbiBzdHJpbmcuXG5jb25zdCBnZW5lcmF0ZUNhc2VQZXJtdXRhdGlvbnNGb3JTdHJpbmcgPSBzdHJpbmcgPT4ge1xuICBsZXQgcGVybXV0YXRpb25zID0gWycnXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdHJpbmcubGVuZ3RoOyBpKyspIHtcbiAgICBjb25zdCBjaCA9IHN0cmluZy5jaGFyQXQoaSk7XG4gICAgcGVybXV0YXRpb25zID0gW10uY29uY2F0KC4uLihwZXJtdXRhdGlvbnMubWFwKHByZWZpeCA9PiB7XG4gICAgICBjb25zdCBsb3dlckNhc2VDaGFyID0gY2gudG9Mb3dlckNhc2UoKTtcbiAgICAgIGNvbnN0IHVwcGVyQ2FzZUNoYXIgPSBjaC50b1VwcGVyQ2FzZSgpO1xuICAgICAgLy8gRG9uJ3QgYWRkIHVubmVjZXNzYXJ5IHBlcm11dGF0aW9ucyB3aGVuIGNoIGlzIG5vdCBhIGxldHRlclxuICAgICAgaWYgKGxvd2VyQ2FzZUNoYXIgPT09IHVwcGVyQ2FzZUNoYXIpIHtcbiAgICAgICAgcmV0dXJuIFtwcmVmaXggKyBjaF07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gW3ByZWZpeCArIGxvd2VyQ2FzZUNoYXIsIHByZWZpeCArIHVwcGVyQ2FzZUNoYXJdO1xuICAgICAgfVxuICAgIH0pKSk7XG4gIH1cbiAgcmV0dXJuIHBlcm11dGF0aW9ucztcbn1cbiJdfQ==
