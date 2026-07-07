Package["core-runtime"].queue("ostrio:cookies",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var ECMAScript = Package.ecmascript.ECMAScript;
var WebApp = Package.webapp.WebApp;
var WebAppInternals = Package.webapp.WebAppInternals;
var main = Package.webapp.main;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

var require = meteorInstall({"node_modules":{"meteor":{"ostrio:cookies":{"cookies.js":function module(require,exports,module){

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                     //
// packages/ostrio_cookies/cookies.js                                                                                  //
//                                                                                                                     //
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                       //
module.export({Cookies:()=>Cookies});let Meteor;module.link('meteor/meteor',{Meteor(v){Meteor=v}},0);
let fetch;
let WebApp;
if (Meteor.isServer) {
    WebApp = require('meteor/webapp').WebApp;
} else {
    fetch = require('meteor/fetch').fetch;
}
const NoOp = ()=>{};
const urlRE = /\/___cookie___\/set/;
const rootUrl = Meteor.isServer ? process.env.ROOT_URL : window.__meteor_runtime_config__.ROOT_URL || window.__meteor_runtime_config__.meteorEnv.ROOT_URL || false;
const mobileRootUrl = Meteor.isServer ? process.env.MOBILE_ROOT_URL : window.__meteor_runtime_config__.MOBILE_ROOT_URL || window.__meteor_runtime_config__.meteorEnv.MOBILE_ROOT_URL || false;
const helpers = {
    isUndefined (obj) {
        return obj === void 0;
    },
    isArray (obj) {
        return Array.isArray(obj);
    },
    clone (obj) {
        if (!this.isObject(obj)) return obj;
        return this.isArray(obj) ? obj.slice() : Object.assign({}, obj);
    }
};
const _helpers = [
    'Number',
    'Object',
    'Function'
];
for(let i = 0; i < _helpers.length; i++){
    helpers['is' + _helpers[i]] = function(obj) {
        return Object.prototype.toString.call(obj) === '[object ' + _helpers[i] + ']';
    };
}
/**
 * @url https://github.com/jshttp/cookie/blob/master/index.js
 * @name cookie
 * @author jshttp
 * @license
 * (The MIT License)
 *
 * Copyright (c) 2012-2014 Roman Shtylman <shtylman@gmail.com>
 * Copyright (c) 2015 Douglas Christopher Wilson <doug@somethingdoug.com>
 *
 * Permission is hereby granted, free of charge, to any person obtaining
 * a copy of this software and associated documentation files (the
 * 'Software'), to deal in the Software without restriction, including
 * without limitation the rights to use, copy, modify, merge, publish,
 * distribute, sublicense, and/or sell copies of the Software, and to
 * permit persons to whom the Software is furnished to do so, subject to
 * the following conditions:
 *
 * The above copyright notice and this permission notice shall be
 * included in all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND,
 * EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
 * MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
 * IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY
 * CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT,
 * TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
 * SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
 */ const decode = decodeURIComponent;
const encode = encodeURIComponent;
const pairSplitRegExp = /; */;
/**
 * RegExp to match field-content in RFC 7230 sec 3.2
 *
 * field-content = field-vchar [ 1*( SP / HTAB ) field-vchar ]
 * field-vchar   = VCHAR / obs-text
 * obs-text      = %x80-FF
 */ const fieldContentRegExp = /^[\u0009\u0020-\u007e\u0080-\u00ff]+$/;
/**
 * @function
 * @name tryDecode
 * @param {String} str
 * @param {Function} d
 * @summary Try decoding a string using a decoding function.
 * @private
 */ const tryDecode = (str, d)=>{
    try {
        return d(str);
    } catch (e) {
        return str;
    }
};
/**
 * @function
 * @name parse
 * @param {String} str
 * @param {Object} [options]
 * @return {Object}
 * @summary
 * Parse a cookie header.
 * Parse the given cookie header string into an object
 * The object has the various cookies as keys(names) => values
 * @private
 */ const parse = (str, options)=>{
    if (typeof str !== 'string') {
        throw new Meteor.Error(404, 'argument str must be a string');
    }
    const obj = {};
    const opt = options || {};
    let val;
    let key;
    let eqIndx;
    str.split(pairSplitRegExp).forEach((pair)=>{
        eqIndx = pair.indexOf('=');
        if (eqIndx < 0) {
            return;
        }
        key = pair.substr(0, eqIndx).trim();
        key = tryDecode(unescape(key), opt.decode || decode);
        val = pair.substr(++eqIndx, pair.length).trim();
        if (val[0] === '"') {
            val = val.slice(1, -1);
        }
        if (void 0 === obj[key]) {
            obj[key] = tryDecode(val, opt.decode || decode);
        }
    });
    return obj;
};
/**
 * @function
 * @name antiCircular
 * @param data {Object} - Circular or any other object which needs to be non-circular
 * @private
 */ const antiCircular = (_obj)=>{
    const object = helpers.clone(_obj);
    const cache = new Map();
    return JSON.stringify(object, (key, value)=>{
        if (typeof value === 'object' && value !== null) {
            if (cache.get(value)) {
                return void 0;
            }
            cache.set(value, true);
        }
        return value;
    });
};
/**
 * @function
 * @name serialize
 * @param {String} name
 * @param {String} val
 * @param {Object} [options]
 * @return { cookieString: String, sanitizedValue: Mixed }
 * @summary
 * Serialize data into a cookie header.
 * Serialize the a name value pair into a cookie string suitable for
 * http headers. An optional options object specified cookie parameters.
 * serialize('foo', 'bar', { httpOnly: true }) => "foo=bar; httpOnly"
 * @private
 */ const serialize = (key, val, opt = {})=>{
    let name;
    if (!fieldContentRegExp.test(key)) {
        name = escape(key);
    } else {
        name = key;
    }
    let sanitizedValue = val;
    let value = val;
    if (!helpers.isUndefined(value)) {
        if (helpers.isObject(value) || helpers.isArray(value)) {
            const stringified = antiCircular(value);
            value = encode(`JSON.parse(${stringified})`);
            sanitizedValue = JSON.parse(stringified);
        } else {
            value = encode(value);
            if (value && !fieldContentRegExp.test(value)) {
                value = escape(value);
            }
        }
    } else {
        value = '';
    }
    const pairs = [
        `${name}=${value}`
    ];
    if (helpers.isNumber(opt.maxAge)) {
        pairs.push(`Max-Age=${opt.maxAge}`);
    }
    if (opt.domain && typeof opt.domain === 'string') {
        if (!fieldContentRegExp.test(opt.domain)) {
            throw new Meteor.Error(404, 'option domain is invalid');
        }
        pairs.push(`Domain=${opt.domain}`);
    }
    if (opt.path && typeof opt.path === 'string') {
        if (!fieldContentRegExp.test(opt.path)) {
            throw new Meteor.Error(404, 'option path is invalid');
        }
        pairs.push(`Path=${opt.path}`);
    } else {
        pairs.push('Path=/');
    }
    opt.expires = opt.expires || opt.expire || false;
    if (opt.expires === Infinity) {
        pairs.push('Expires=Fri, 31 Dec 9999 23:59:59 GMT');
    } else if (opt.expires instanceof Date) {
        pairs.push(`Expires=${opt.expires.toUTCString()}`);
    } else if (opt.expires === 0) {
        pairs.push('Expires=0');
    } else if (helpers.isNumber(opt.expires)) {
        pairs.push(`Expires=${new Date(opt.expires).toUTCString()}`);
    }
    if (opt.httpOnly) {
        pairs.push('HttpOnly');
    }
    if (opt.secure) {
        pairs.push('Secure');
    }
    if (opt.firstPartyOnly) {
        pairs.push('First-Party-Only');
    }
    if (opt.sameSite) {
        pairs.push(opt.sameSite === true ? 'SameSite' : `SameSite=${opt.sameSite}`);
    }
    return {
        cookieString: pairs.join('; '),
        sanitizedValue
    };
};
const isStringifiedRegEx = /JSON\.parse\((.*)\)/;
const isTypedRegEx = /false|true|null/;
const deserialize = (string)=>{
    if (typeof string !== 'string') {
        return string;
    }
    if (isStringifiedRegEx.test(string)) {
        let obj = string.match(isStringifiedRegEx)[1];
        if (obj) {
            try {
                return JSON.parse(decode(obj));
            } catch (e) {
                console.error('[ostrio:cookies] [.get()] [deserialize()] Exception:', e, string, obj);
                return string;
            }
        }
        return string;
    } else if (isTypedRegEx.test(string)) {
        try {
            return JSON.parse(string);
        } catch (e) {
            return string;
        }
    }
    return string;
};
/**
 * @locus Anywhere
 * @class __cookies
 * @param opts {Object} - Options (configuration) object
 * @param opts._cookies {Object|String} - Current cookies as String or Object
 * @param opts.TTL {Number|Boolean} - Default cookies expiration time (max-age) in milliseconds, by default - session (false)
 * @param opts.runOnServer {Boolean} - Expose Cookies class to Server
 * @param opts.response {http.ServerResponse|Object} - This object is created internally by a HTTP server
 * @param opts.allowQueryStringCookies {Boolean} - Allow passing Cookies in a query string (in URL). Primary should be used only in Cordova environment
 * @param opts.allowedCordovaOrigins {Regex|Boolean} - [Server] Allow setting Cookies from that specific origin which in Meteor/Cordova is localhost:12XXX (^http://localhost:12[0-9]{3}$)
 * @summary Internal Class
 */ class __cookies {
    /**
	 * @locus Anywhere
	 * @memberOf __cookies
	 * @name get
	 * @param {String} key  - The name of the cookie to read
	 * @param {String} _tmp - Unparsed string instead of user's cookies
	 * @summary Read a cookie. If the cookie doesn't exist a null value will be returned.
	 * @returns {String|void}
	 */ get(key, _tmp) {
        const cookieString = _tmp ? parse(_tmp) : this.cookies;
        if (!key || !cookieString) {
            return void 0;
        }
        if (cookieString.hasOwnProperty(key)) {
            return deserialize(cookieString[key]);
        }
        return void 0;
    }
    /**
	 * @locus Anywhere
	 * @memberOf __cookies
	 * @name set
	 * @param {String} key   - The name of the cookie to create/overwrite
	 * @param {String} value - The value of the cookie
	 * @param {Object} opts  - [Optional] Cookie options (see readme docs)
	 * @summary Create/overwrite a cookie.
	 * @returns {Boolean}
	 */ set(key, value, opts = {}) {
        if (key && !helpers.isUndefined(value)) {
            if (helpers.isNumber(this.TTL) && opts.expires === undefined) {
                opts.expires = new Date(+new Date() + this.TTL);
            }
            const { cookieString, sanitizedValue } = serialize(key, value, opts);
            this.cookies[key] = sanitizedValue;
            if (Meteor.isClient) {
                document.cookie = cookieString;
            } else if (this.response) {
                this.__pendingCookies.push(cookieString);
                this.response.setHeader('Set-Cookie', this.__pendingCookies);
            }
            return true;
        }
        return false;
    }
    /**
	 * @locus Anywhere
	 * @memberOf __cookies
	 * @name remove
	 * @param {String} key    - The name of the cookie to create/overwrite
	 * @param {String} path   - [Optional] The path from where the cookie will be
	 * readable. E.g., "/", "/mydir"; if not specified, defaults to the current
	 * path of the current document location (string or null). The path must be
	 * absolute (see RFC 2965). For more information on how to use relative paths
	 * in this argument, see: https://developer.mozilla.org/en-US/docs/Web/API/document.cookie#Using_relative_URLs_in_the_path_parameter
	 * @param {String} domain - [Optional] The domain from where the cookie will
	 * be readable. E.g., "example.com", ".example.com" (includes all subdomains)
	 * or "subdomain.example.com"; if not specified, defaults to the host portion
	 * of the current document location (string or null).
	 * @summary Remove a cookie(s).
	 * @returns {Boolean}
	 */ remove(key, path = '/', domain = '') {
        if (key && this.cookies.hasOwnProperty(key)) {
            const { cookieString } = serialize(key, '', {
                domain,
                path,
                expires: new Date(0)
            });
            delete this.cookies[key];
            if (Meteor.isClient) {
                document.cookie = cookieString;
            } else if (this.response) {
                this.response.setHeader('Set-Cookie', cookieString);
            }
            return true;
        } else if (!key && this.keys().length > 0 && this.keys()[0] !== '') {
            const keys = Object.keys(this.cookies);
            for(let i = 0; i < keys.length; i++){
                this.remove(keys[i]);
            }
            return true;
        }
        return false;
    }
    /**
	 * @locus Anywhere
	 * @memberOf __cookies
	 * @name has
	 * @param {String} key  - The name of the cookie to create/overwrite
	 * @param {String} _tmp - Unparsed string instead of user's cookies
	 * @summary Check whether a cookie exists in the current position.
	 * @returns {Boolean}
	 */ has(key, _tmp) {
        const cookieString = _tmp ? parse(_tmp) : this.cookies;
        if (!key || !cookieString) {
            return false;
        }
        return cookieString.hasOwnProperty(key);
    }
    /**
	 * @locus Anywhere
	 * @memberOf __cookies
	 * @name keys
	 * @summary Returns an array of all readable cookies from this location.
	 * @returns {[String]}
	 */ keys() {
        if (this.cookies) {
            return Object.keys(this.cookies);
        }
        return [];
    }
    /**
	 * @locus Client
	 * @memberOf __cookies
	 * @name send
	 * @param cb {Function} - Callback
	 * @summary Send all cookies over XHR to server.
	 * @returns {void}
	 */ send(cb = NoOp) {
        if (Meteor.isServer) {
            cb(new Meteor.Error(400, "Can't run `.send()` on server, it's Client only method!"));
        }
        if (this.runOnServer) {
            let path = `${window.__meteor_runtime_config__.ROOT_URL_PATH_PREFIX || window.__meteor_runtime_config__.meteorEnv.ROOT_URL_PATH_PREFIX || ''}/___cookie___/set`;
            let query = '';
            if (Meteor.isCordova && this.allowQueryStringCookies) {
                const cookiesKeys = this.keys();
                const cookiesArray = [];
                for(let i = 0; i < cookiesKeys.length; i++){
                    const { sanitizedValue } = serialize(cookiesKeys[i], this.get(cookiesKeys[i]));
                    const pair = `${cookiesKeys[i]}=${sanitizedValue}`;
                    if (!cookiesArray.includes(pair)) {
                        cookiesArray.push(pair);
                    }
                }
                if (cookiesArray.length) {
                    path = Meteor.absoluteUrl('___cookie___/set');
                    query = `?___cookies___=${encodeURIComponent(cookiesArray.join('; '))}`;
                }
            }
            fetch(`${path}${query}`, {
                credentials: 'include',
                type: 'cors'
            }).then((response)=>{
                cb(void 0, response);
            }).catch(cb);
        } else {
            cb(new Meteor.Error(400, "Can't send cookies on server when `runOnServer` is false."));
        }
        return void 0;
    }
    constructor(opts){
        this.__pendingCookies = [];
        this.TTL = opts.TTL || false;
        this.response = opts.response || false;
        this.runOnServer = opts.runOnServer || false;
        this.allowQueryStringCookies = opts.allowQueryStringCookies || false;
        this.allowedCordovaOrigins = opts.allowedCordovaOrigins || false;
        if (this.allowedCordovaOrigins === true) {
            this.allowedCordovaOrigins = /^http:\/\/localhost:12[0-9]{3}$/;
        }
        this.originRE = new RegExp(`^https?:\/\/(${rootUrl ? rootUrl : ''}${mobileRootUrl ? '|' + mobileRootUrl : ''})$`);
        if (helpers.isObject(opts._cookies)) {
            this.cookies = opts._cookies;
        } else {
            this.cookies = parse(opts._cookies);
        }
    }
}
/**
 * @function
 * @locus Server
 * @summary Middleware handler
 * @private
 */ const __middlewareHandler = (request, response, opts)=>{
    let _cookies = {};
    if (opts.runOnServer) {
        if (request.headers && request.headers.cookie) {
            _cookies = parse(request.headers.cookie);
        }
        return new __cookies({
            _cookies,
            TTL: opts.TTL,
            runOnServer: opts.runOnServer,
            response,
            allowQueryStringCookies: opts.allowQueryStringCookies
        });
    }
    throw new Meteor.Error(400, "Can't use middleware when `runOnServer` is false.");
};
/**
 * @locus Anywhere
 * @class Cookies
 * @param opts {Object}
 * @param opts.TTL {Number} - Default cookies expiration time (max-age) in milliseconds, by default - session (false)
 * @param opts.auto {Boolean} - [Server] Auto-bind in middleware as `req.Cookies`, by default `true`
 * @param opts.handler {Function} - [Server] Middleware handler
 * @param opts.runOnServer {Boolean} - Expose Cookies class to Server
 * @param opts.allowQueryStringCookies {Boolean} - Allow passing Cookies in a query string (in URL). Primary should be used only in Cordova environment
 * @param opts.allowedCordovaOrigins {Regex|Boolean} - [Server] Allow setting Cookies from that specific origin which in Meteor/Cordova is localhost:12XXX (^http://localhost:12[0-9]{3}$)
 * @summary Main Cookie class
 */ class Cookies extends __cookies {
    /**
	 * @locus Server
	 * @memberOf Cookies
	 * @name middleware
	 * @summary Get Cookies instance into callback
	 * @returns {void}
	 */ middleware() {
        if (!Meteor.isServer) {
            throw new Meteor.Error(500, "[ostrio:cookies] Can't use `.middleware()` on Client, it's Server only!");
        }
        return (req, res, next)=>{
            helpers.isFunction(this.handler) && this.handler(__middlewareHandler(req, res, this.opts));
            next();
        };
    }
    constructor(opts = {}){
        opts.TTL = helpers.isNumber(opts.TTL) ? opts.TTL : false;
        opts.runOnServer = opts.runOnServer !== false ? true : false;
        opts.allowQueryStringCookies = opts.allowQueryStringCookies !== true ? false : true;
        if (Meteor.isClient) {
            opts._cookies = document.cookie;
            super(opts);
        } else {
            opts._cookies = {};
            super(opts);
            opts.auto = opts.auto !== false ? true : false;
            this.opts = opts;
            this.handler = helpers.isFunction(opts.handler) ? opts.handler : false;
            this.onCookies = helpers.isFunction(opts.onCookies) ? opts.onCookies : false;
            if (opts.runOnServer && !Cookies.isLoadedOnServer) {
                Cookies.isLoadedOnServer = true;
                if (opts.auto) {
                    WebApp.connectHandlers.use((req, res, next)=>{
                        if (urlRE.test(req._parsedUrl.path)) {
                            const matchedCordovaOrigin = !!req.headers.origin && this.allowedCordovaOrigins && this.allowedCordovaOrigins.test(req.headers.origin);
                            const matchedOrigin = matchedCordovaOrigin || !!req.headers.origin && this.originRE.test(req.headers.origin);
                            if (matchedOrigin) {
                                res.setHeader('Access-Control-Allow-Credentials', 'true');
                                res.setHeader('Access-Control-Allow-Origin', req.headers.origin);
                            }
                            const cookiesArray = [];
                            let cookiesObject = {};
                            if (matchedCordovaOrigin && opts.allowQueryStringCookies && req.query.___cookies___) {
                                cookiesObject = parse(decodeURIComponent(req.query.___cookies___));
                            } else if (req.headers.cookie) {
                                cookiesObject = parse(req.headers.cookie);
                            }
                            const cookiesKeys = Object.keys(cookiesObject);
                            if (cookiesKeys.length) {
                                for(let i = 0; i < cookiesKeys.length; i++){
                                    const { cookieString } = serialize(cookiesKeys[i], cookiesObject[cookiesKeys[i]]);
                                    if (!cookiesArray.includes(cookieString)) {
                                        cookiesArray.push(cookieString);
                                    }
                                }
                                if (cookiesArray.length) {
                                    res.setHeader('Set-Cookie', cookiesArray);
                                }
                            }
                            helpers.isFunction(this.onCookies) && this.onCookies(__middlewareHandler(req, res, opts));
                            res.writeHead(200);
                            res.end('');
                        } else {
                            req.Cookies = __middlewareHandler(req, res, opts);
                            helpers.isFunction(this.handler) && this.handler(req.Cookies);
                            next();
                        }
                    });
                }
            }
        }
    }
}
if (Meteor.isServer) {
    Cookies.isLoadedOnServer = false;
}
/* Export the Cookies class */ 

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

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
    "/node_modules/meteor/ostrio:cookies/cookies.js"
  ],
  mainModulePath: "/node_modules/meteor/ostrio:cookies/cookies.js"
}});

//# sourceURL=meteor://💻app/packages/ostrio_cookies.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvb3N0cmlvOmNvb2tpZXMvY29va2llcy5qcyJdLCJuYW1lcyI6WyJNZXRlb3IiLCJmZXRjaCIsIldlYkFwcCIsImlzU2VydmVyIiwicmVxdWlyZSIsIk5vT3AiLCJ1cmxSRSIsInJvb3RVcmwiLCJwcm9jZXNzIiwiZW52IiwiUk9PVF9VUkwiLCJ3aW5kb3ciLCJfX21ldGVvcl9ydW50aW1lX2NvbmZpZ19fIiwibWV0ZW9yRW52IiwibW9iaWxlUm9vdFVybCIsIk1PQklMRV9ST09UX1VSTCIsImhlbHBlcnMiLCJpc1VuZGVmaW5lZCIsIm9iaiIsImlzQXJyYXkiLCJBcnJheSIsImNsb25lIiwiaXNPYmplY3QiLCJzbGljZSIsIk9iamVjdCIsImFzc2lnbiIsIl9oZWxwZXJzIiwiaSIsImxlbmd0aCIsInByb3RvdHlwZSIsInRvU3RyaW5nIiwiY2FsbCIsImRlY29kZSIsImRlY29kZVVSSUNvbXBvbmVudCIsImVuY29kZSIsImVuY29kZVVSSUNvbXBvbmVudCIsInBhaXJTcGxpdFJlZ0V4cCIsImZpZWxkQ29udGVudFJlZ0V4cCIsInRyeURlY29kZSIsInN0ciIsImQiLCJlIiwicGFyc2UiLCJvcHRpb25zIiwiRXJyb3IiLCJvcHQiLCJ2YWwiLCJrZXkiLCJlcUluZHgiLCJzcGxpdCIsImZvckVhY2giLCJwYWlyIiwiaW5kZXhPZiIsInN1YnN0ciIsInRyaW0iLCJ1bmVzY2FwZSIsImFudGlDaXJjdWxhciIsIl9vYmoiLCJvYmplY3QiLCJjYWNoZSIsIk1hcCIsIkpTT04iLCJzdHJpbmdpZnkiLCJ2YWx1ZSIsImdldCIsInNldCIsInNlcmlhbGl6ZSIsIm5hbWUiLCJ0ZXN0IiwiZXNjYXBlIiwic2FuaXRpemVkVmFsdWUiLCJzdHJpbmdpZmllZCIsInBhaXJzIiwiaXNOdW1iZXIiLCJtYXhBZ2UiLCJwdXNoIiwiZG9tYWluIiwicGF0aCIsImV4cGlyZXMiLCJleHBpcmUiLCJJbmZpbml0eSIsIkRhdGUiLCJ0b1VUQ1N0cmluZyIsImh0dHBPbmx5Iiwic2VjdXJlIiwiZmlyc3RQYXJ0eU9ubHkiLCJzYW1lU2l0ZSIsImNvb2tpZVN0cmluZyIsImpvaW4iLCJpc1N0cmluZ2lmaWVkUmVnRXgiLCJpc1R5cGVkUmVnRXgiLCJkZXNlcmlhbGl6ZSIsInN0cmluZyIsIm1hdGNoIiwiY29uc29sZSIsImVycm9yIiwiX19jb29raWVzIiwiX3RtcCIsImNvb2tpZXMiLCJoYXNPd25Qcm9wZXJ0eSIsIm9wdHMiLCJUVEwiLCJ1bmRlZmluZWQiLCJpc0NsaWVudCIsImRvY3VtZW50IiwiY29va2llIiwicmVzcG9uc2UiLCJfX3BlbmRpbmdDb29raWVzIiwic2V0SGVhZGVyIiwicmVtb3ZlIiwia2V5cyIsImhhcyIsInNlbmQiLCJjYiIsInJ1bk9uU2VydmVyIiwiUk9PVF9VUkxfUEFUSF9QUkVGSVgiLCJxdWVyeSIsImlzQ29yZG92YSIsImFsbG93UXVlcnlTdHJpbmdDb29raWVzIiwiY29va2llc0tleXMiLCJjb29raWVzQXJyYXkiLCJpbmNsdWRlcyIsImFic29sdXRlVXJsIiwiY3JlZGVudGlhbHMiLCJ0eXBlIiwidGhlbiIsImNhdGNoIiwiYWxsb3dlZENvcmRvdmFPcmlnaW5zIiwib3JpZ2luUkUiLCJSZWdFeHAiLCJfY29va2llcyIsIl9fbWlkZGxld2FyZUhhbmRsZXIiLCJyZXF1ZXN0IiwiaGVhZGVycyIsIkNvb2tpZXMiLCJtaWRkbGV3YXJlIiwicmVxIiwicmVzIiwibmV4dCIsImlzRnVuY3Rpb24iLCJoYW5kbGVyIiwiYXV0byIsIm9uQ29va2llcyIsImlzTG9hZGVkT25TZXJ2ZXIiLCJjb25uZWN0SGFuZGxlcnMiLCJ1c2UiLCJfcGFyc2VkVXJsIiwibWF0Y2hlZENvcmRvdmFPcmlnaW4iLCJvcmlnaW4iLCJtYXRjaGVkT3JpZ2luIiwiY29va2llc09iamVjdCIsIl9fX2Nvb2tpZXNfX18iLCJ3cml0ZUhlYWQiLCJlbmQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsU0FBU0EsTUFBTSxRQUFRLGdCQUFnQjtBQUV2QyxJQUFJQztBQUNKLElBQUlDO0FBRUosSUFBSUYsT0FBT0csUUFBUSxFQUFFO0lBQ3BCRCxTQUFTRSxRQUFRLGlCQUFpQkYsTUFBTTtBQUN6QyxPQUFPO0lBQ05ELFFBQVFHLFFBQVEsZ0JBQWdCSCxLQUFLO0FBQ3RDO0FBRUEsTUFBTUksT0FBTyxLQUFPO0FBQ3BCLE1BQU1DLFFBQVE7QUFDZCxNQUFNQyxVQUFVUCxPQUFPRyxRQUFRLEdBQzVCSyxRQUFRQyxHQUFHLENBQUNDLFFBQVEsR0FDcEJDLE9BQU9DLHlCQUF5QixDQUFDRixRQUFRLElBQUlDLE9BQU9DLHlCQUF5QixDQUFDQyxTQUFTLENBQUNILFFBQVEsSUFBSTtBQUN2RyxNQUFNSSxnQkFBZ0JkLE9BQU9HLFFBQVEsR0FDbENLLFFBQVFDLEdBQUcsQ0FBQ00sZUFBZSxHQUMzQkosT0FBT0MseUJBQXlCLENBQUNHLGVBQWUsSUFBSUosT0FBT0MseUJBQXlCLENBQUNDLFNBQVMsQ0FBQ0UsZUFBZSxJQUFJO0FBRXJILE1BQU1DLFVBQVU7SUFDZkMsYUFBWUMsR0FBRztRQUNkLE9BQU9BLFFBQVEsS0FBSztJQUNyQjtJQUNBQyxTQUFRRCxHQUFHO1FBQ1YsT0FBT0UsTUFBTUQsT0FBTyxDQUFDRDtJQUN0QjtJQUNBRyxPQUFNSCxHQUFHO1FBQ1IsSUFBSSxDQUFDLElBQUksQ0FBQ0ksUUFBUSxDQUFDSixNQUFNLE9BQU9BO1FBQ2hDLE9BQU8sSUFBSSxDQUFDQyxPQUFPLENBQUNELE9BQU9BLElBQUlLLEtBQUssS0FBS0MsT0FBT0MsTUFBTSxDQUFDLENBQUMsR0FBR1A7SUFDNUQ7QUFDRDtBQUNBLE1BQU1RLFdBQVc7SUFBQztJQUFVO0lBQVU7Q0FBVztBQUNqRCxJQUFLLElBQUlDLElBQUksR0FBR0EsSUFBSUQsU0FBU0UsTUFBTSxFQUFFRCxJQUFLO0lBQ3pDWCxPQUFPLENBQUMsT0FBT1UsUUFBUSxDQUFDQyxFQUFFLENBQUMsR0FBRyxTQUFVVCxHQUFHO1FBQzFDLE9BQU9NLE9BQU9LLFNBQVMsQ0FBQ0MsUUFBUSxDQUFDQyxJQUFJLENBQUNiLFNBQVMsYUFBYVEsUUFBUSxDQUFDQyxFQUFFLEdBQUc7SUFDM0U7QUFDRDtBQUVBOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0NBNEJDLEdBQ0QsTUFBTUssU0FBU0M7QUFDZixNQUFNQyxTQUFTQztBQUNmLE1BQU1DLGtCQUFrQjtBQUV4Qjs7Ozs7O0NBTUMsR0FDRCxNQUFNQyxxQkFBcUI7QUFFM0I7Ozs7Ozs7Q0FPQyxHQUNELE1BQU1DLFlBQVksQ0FBQ0MsS0FBS0M7SUFDdkIsSUFBSTtRQUNILE9BQU9BLEVBQUVEO0lBQ1YsRUFBRSxPQUFPRSxHQUFHO1FBQ1gsT0FBT0Y7SUFDUjtBQUNEO0FBRUE7Ozs7Ozs7Ozs7O0NBV0MsR0FDRCxNQUFNRyxRQUFRLENBQUNILEtBQUtJO0lBQ25CLElBQUksT0FBT0osUUFBUSxVQUFVO1FBQzVCLE1BQU0sSUFBSXZDLE9BQU80QyxLQUFLLENBQUMsS0FBSztJQUM3QjtJQUNBLE1BQU0xQixNQUFNLENBQUM7SUFDYixNQUFNMkIsTUFBTUYsV0FBVyxDQUFDO0lBQ3hCLElBQUlHO0lBQ0osSUFBSUM7SUFDSixJQUFJQztJQUVKVCxJQUFJVSxLQUFLLENBQUNiLGlCQUFpQmMsT0FBTyxDQUFDLENBQUNDO1FBQ25DSCxTQUFTRyxLQUFLQyxPQUFPLENBQUM7UUFDdEIsSUFBSUosU0FBUyxHQUFHO1lBQ2Y7UUFDRDtRQUNBRCxNQUFNSSxLQUFLRSxNQUFNLENBQUMsR0FBR0wsUUFBUU0sSUFBSTtRQUNqQ1AsTUFBTVQsVUFBVWlCLFNBQVNSLE1BQU1GLElBQUliLE1BQU0sSUFBSUE7UUFDN0NjLE1BQU1LLEtBQUtFLE1BQU0sQ0FBQyxFQUFFTCxRQUFRRyxLQUFLdkIsTUFBTSxFQUFFMEIsSUFBSTtRQUM3QyxJQUFJUixHQUFHLENBQUMsRUFBRSxLQUFLLEtBQUs7WUFDbkJBLE1BQU1BLElBQUl2QixLQUFLLENBQUMsR0FBRyxDQUFDO1FBQ3JCO1FBQ0EsSUFBSSxLQUFLLE1BQU1MLEdBQUcsQ0FBQzZCLElBQUksRUFBRTtZQUN4QjdCLEdBQUcsQ0FBQzZCLElBQUksR0FBR1QsVUFBVVEsS0FBS0QsSUFBSWIsTUFBTSxJQUFJQTtRQUN6QztJQUNEO0lBQ0EsT0FBT2Q7QUFDUjtBQUVBOzs7OztDQUtDLEdBQ0QsTUFBTXNDLGVBQWUsQ0FBQ0M7SUFDckIsTUFBTUMsU0FBUzFDLFFBQVFLLEtBQUssQ0FBQ29DO0lBQzdCLE1BQU1FLFFBQVEsSUFBSUM7SUFDbEIsT0FBT0MsS0FBS0MsU0FBUyxDQUFDSixRQUFRLENBQUNYLEtBQUtnQjtRQUNuQyxJQUFJLE9BQU9BLFVBQVUsWUFBWUEsVUFBVSxNQUFNO1lBQ2hELElBQUlKLE1BQU1LLEdBQUcsQ0FBQ0QsUUFBUTtnQkFDckIsT0FBTyxLQUFLO1lBQ2I7WUFDQUosTUFBTU0sR0FBRyxDQUFDRixPQUFPO1FBQ2xCO1FBQ0EsT0FBT0E7SUFDUjtBQUNEO0FBRUE7Ozs7Ozs7Ozs7Ozs7Q0FhQyxHQUNELE1BQU1HLFlBQVksQ0FBQ25CLEtBQUtELEtBQUtELE1BQU0sQ0FBQyxDQUFDO0lBQ3BDLElBQUlzQjtJQUVKLElBQUksQ0FBQzlCLG1CQUFtQitCLElBQUksQ0FBQ3JCLE1BQU07UUFDbENvQixPQUFPRSxPQUFPdEI7SUFDZixPQUFPO1FBQ05vQixPQUFPcEI7SUFDUjtJQUVBLElBQUl1QixpQkFBaUJ4QjtJQUNyQixJQUFJaUIsUUFBUWpCO0lBQ1osSUFBSSxDQUFDOUIsUUFBUUMsV0FBVyxDQUFDOEMsUUFBUTtRQUNoQyxJQUFJL0MsUUFBUU0sUUFBUSxDQUFDeUMsVUFBVS9DLFFBQVFHLE9BQU8sQ0FBQzRDLFFBQVE7WUFDdEQsTUFBTVEsY0FBY2YsYUFBYU87WUFDakNBLFFBQVE3QixPQUFPLENBQUMsV0FBVyxFQUFFcUMsWUFBWSxDQUFDLENBQUM7WUFDM0NELGlCQUFpQlQsS0FBS25CLEtBQUssQ0FBQzZCO1FBQzdCLE9BQU87WUFDTlIsUUFBUTdCLE9BQU82QjtZQUNmLElBQUlBLFNBQVMsQ0FBQzFCLG1CQUFtQitCLElBQUksQ0FBQ0wsUUFBUTtnQkFDN0NBLFFBQVFNLE9BQU9OO1lBQ2hCO1FBQ0Q7SUFDRCxPQUFPO1FBQ05BLFFBQVE7SUFDVDtJQUVBLE1BQU1TLFFBQVE7UUFBQyxHQUFHTCxLQUFLLENBQUMsRUFBRUosT0FBTztLQUFDO0lBRWxDLElBQUkvQyxRQUFReUQsUUFBUSxDQUFDNUIsSUFBSTZCLE1BQU0sR0FBRztRQUNqQ0YsTUFBTUcsSUFBSSxDQUFDLENBQUMsUUFBUSxFQUFFOUIsSUFBSTZCLE1BQU0sRUFBRTtJQUNuQztJQUVBLElBQUk3QixJQUFJK0IsTUFBTSxJQUFJLE9BQU8vQixJQUFJK0IsTUFBTSxLQUFLLFVBQVU7UUFDakQsSUFBSSxDQUFDdkMsbUJBQW1CK0IsSUFBSSxDQUFDdkIsSUFBSStCLE1BQU0sR0FBRztZQUN6QyxNQUFNLElBQUk1RSxPQUFPNEMsS0FBSyxDQUFDLEtBQUs7UUFDN0I7UUFDQTRCLE1BQU1HLElBQUksQ0FBQyxDQUFDLE9BQU8sRUFBRTlCLElBQUkrQixNQUFNLEVBQUU7SUFDbEM7SUFFQSxJQUFJL0IsSUFBSWdDLElBQUksSUFBSSxPQUFPaEMsSUFBSWdDLElBQUksS0FBSyxVQUFVO1FBQzdDLElBQUksQ0FBQ3hDLG1CQUFtQitCLElBQUksQ0FBQ3ZCLElBQUlnQyxJQUFJLEdBQUc7WUFDdkMsTUFBTSxJQUFJN0UsT0FBTzRDLEtBQUssQ0FBQyxLQUFLO1FBQzdCO1FBQ0E0QixNQUFNRyxJQUFJLENBQUMsQ0FBQyxLQUFLLEVBQUU5QixJQUFJZ0MsSUFBSSxFQUFFO0lBQzlCLE9BQU87UUFDTkwsTUFBTUcsSUFBSSxDQUFDO0lBQ1o7SUFFQTlCLElBQUlpQyxPQUFPLEdBQUdqQyxJQUFJaUMsT0FBTyxJQUFJakMsSUFBSWtDLE1BQU0sSUFBSTtJQUMzQyxJQUFJbEMsSUFBSWlDLE9BQU8sS0FBS0UsVUFBVTtRQUM3QlIsTUFBTUcsSUFBSSxDQUFDO0lBQ1osT0FBTyxJQUFJOUIsSUFBSWlDLE9BQU8sWUFBWUcsTUFBTTtRQUN2Q1QsTUFBTUcsSUFBSSxDQUFDLENBQUMsUUFBUSxFQUFFOUIsSUFBSWlDLE9BQU8sQ0FBQ0ksV0FBVyxJQUFJO0lBQ2xELE9BQU8sSUFBSXJDLElBQUlpQyxPQUFPLEtBQUssR0FBRztRQUM3Qk4sTUFBTUcsSUFBSSxDQUFDO0lBQ1osT0FBTyxJQUFJM0QsUUFBUXlELFFBQVEsQ0FBQzVCLElBQUlpQyxPQUFPLEdBQUc7UUFDekNOLE1BQU1HLElBQUksQ0FBQyxDQUFDLFFBQVEsRUFBRSxJQUFJTSxLQUFLcEMsSUFBSWlDLE9BQU8sRUFBRUksV0FBVyxJQUFJO0lBQzVEO0lBRUEsSUFBSXJDLElBQUlzQyxRQUFRLEVBQUU7UUFDakJYLE1BQU1HLElBQUksQ0FBQztJQUNaO0lBRUEsSUFBSTlCLElBQUl1QyxNQUFNLEVBQUU7UUFDZlosTUFBTUcsSUFBSSxDQUFDO0lBQ1o7SUFFQSxJQUFJOUIsSUFBSXdDLGNBQWMsRUFBRTtRQUN2QmIsTUFBTUcsSUFBSSxDQUFDO0lBQ1o7SUFFQSxJQUFJOUIsSUFBSXlDLFFBQVEsRUFBRTtRQUNqQmQsTUFBTUcsSUFBSSxDQUFDOUIsSUFBSXlDLFFBQVEsS0FBSyxPQUFPLGFBQWEsQ0FBQyxTQUFTLEVBQUV6QyxJQUFJeUMsUUFBUSxFQUFFO0lBQzNFO0lBRUEsT0FBTztRQUFFQyxjQUFjZixNQUFNZ0IsSUFBSSxDQUFDO1FBQU9sQjtJQUFlO0FBQ3pEO0FBRUEsTUFBTW1CLHFCQUFxQjtBQUMzQixNQUFNQyxlQUFlO0FBQ3JCLE1BQU1DLGNBQWMsQ0FBQ0M7SUFDcEIsSUFBSSxPQUFPQSxXQUFXLFVBQVU7UUFDL0IsT0FBT0E7SUFDUjtJQUVBLElBQUlILG1CQUFtQnJCLElBQUksQ0FBQ3dCLFNBQVM7UUFDcEMsSUFBSTFFLE1BQU0wRSxPQUFPQyxLQUFLLENBQUNKLG1CQUFtQixDQUFDLEVBQUU7UUFDN0MsSUFBSXZFLEtBQUs7WUFDUixJQUFJO2dCQUNILE9BQU8yQyxLQUFLbkIsS0FBSyxDQUFDVixPQUFPZDtZQUMxQixFQUFFLE9BQU91QixHQUFHO2dCQUNYcUQsUUFBUUMsS0FBSyxDQUFDLHdEQUF3RHRELEdBQUdtRCxRQUFRMUU7Z0JBQ2pGLE9BQU8wRTtZQUNSO1FBQ0Q7UUFDQSxPQUFPQTtJQUNSLE9BQU8sSUFBSUYsYUFBYXRCLElBQUksQ0FBQ3dCLFNBQVM7UUFDckMsSUFBSTtZQUNILE9BQU8vQixLQUFLbkIsS0FBSyxDQUFDa0Q7UUFDbkIsRUFBRSxPQUFPbkQsR0FBRztZQUNYLE9BQU9tRDtRQUNSO0lBQ0Q7SUFDQSxPQUFPQTtBQUNSO0FBRUE7Ozs7Ozs7Ozs7O0NBV0MsR0FDRCxNQUFNSTtJQXNCTDs7Ozs7Ozs7RUFRQyxHQUNEaEMsSUFBSWpCLEdBQUcsRUFBRWtELElBQUksRUFBRTtRQUNkLE1BQU1WLGVBQWVVLE9BQU92RCxNQUFNdUQsUUFBUSxJQUFJLENBQUNDLE9BQU87UUFDdEQsSUFBSSxDQUFDbkQsT0FBTyxDQUFDd0MsY0FBYztZQUMxQixPQUFPLEtBQUs7UUFDYjtRQUVBLElBQUlBLGFBQWFZLGNBQWMsQ0FBQ3BELE1BQU07WUFDckMsT0FBTzRDLFlBQVlKLFlBQVksQ0FBQ3hDLElBQUk7UUFDckM7UUFFQSxPQUFPLEtBQUs7SUFDYjtJQUVBOzs7Ozs7Ozs7RUFTQyxHQUNEa0IsSUFBSWxCLEdBQUcsRUFBRWdCLEtBQUssRUFBRXFDLE9BQU8sQ0FBQyxDQUFDLEVBQUU7UUFDMUIsSUFBSXJELE9BQU8sQ0FBQy9CLFFBQVFDLFdBQVcsQ0FBQzhDLFFBQVE7WUFDdkMsSUFBSS9DLFFBQVF5RCxRQUFRLENBQUMsSUFBSSxDQUFDNEIsR0FBRyxLQUFLRCxLQUFLdEIsT0FBTyxLQUFLd0IsV0FBVztnQkFDN0RGLEtBQUt0QixPQUFPLEdBQUcsSUFBSUcsS0FBSyxDQUFDLElBQUlBLFNBQVMsSUFBSSxDQUFDb0IsR0FBRztZQUMvQztZQUNBLE1BQU0sRUFBRWQsWUFBWSxFQUFFakIsY0FBYyxFQUFFLEdBQUdKLFVBQVVuQixLQUFLZ0IsT0FBT3FDO1lBRS9ELElBQUksQ0FBQ0YsT0FBTyxDQUFDbkQsSUFBSSxHQUFHdUI7WUFDcEIsSUFBSXRFLE9BQU91RyxRQUFRLEVBQUU7Z0JBQ3BCQyxTQUFTQyxNQUFNLEdBQUdsQjtZQUNuQixPQUFPLElBQUksSUFBSSxDQUFDbUIsUUFBUSxFQUFFO2dCQUN6QixJQUFJLENBQUNDLGdCQUFnQixDQUFDaEMsSUFBSSxDQUFDWTtnQkFDM0IsSUFBSSxDQUFDbUIsUUFBUSxDQUFDRSxTQUFTLENBQUMsY0FBYyxJQUFJLENBQUNELGdCQUFnQjtZQUM1RDtZQUNBLE9BQU87UUFDUjtRQUNBLE9BQU87SUFDUjtJQUVBOzs7Ozs7Ozs7Ozs7Ozs7O0VBZ0JDLEdBQ0RFLE9BQU85RCxHQUFHLEVBQUU4QixPQUFPLEdBQUcsRUFBRUQsU0FBUyxFQUFFLEVBQUU7UUFDcEMsSUFBSTdCLE9BQU8sSUFBSSxDQUFDbUQsT0FBTyxDQUFDQyxjQUFjLENBQUNwRCxNQUFNO1lBQzVDLE1BQU0sRUFBRXdDLFlBQVksRUFBRSxHQUFHckIsVUFBVW5CLEtBQUssSUFBSTtnQkFDM0M2QjtnQkFDQUM7Z0JBQ0FDLFNBQVMsSUFBSUcsS0FBSztZQUNuQjtZQUVBLE9BQU8sSUFBSSxDQUFDaUIsT0FBTyxDQUFDbkQsSUFBSTtZQUN4QixJQUFJL0MsT0FBT3VHLFFBQVEsRUFBRTtnQkFDcEJDLFNBQVNDLE1BQU0sR0FBR2xCO1lBQ25CLE9BQU8sSUFBSSxJQUFJLENBQUNtQixRQUFRLEVBQUU7Z0JBQ3pCLElBQUksQ0FBQ0EsUUFBUSxDQUFDRSxTQUFTLENBQUMsY0FBY3JCO1lBQ3ZDO1lBQ0EsT0FBTztRQUNSLE9BQU8sSUFBSSxDQUFDeEMsT0FBTyxJQUFJLENBQUMrRCxJQUFJLEdBQUdsRixNQUFNLEdBQUcsS0FBSyxJQUFJLENBQUNrRixJQUFJLEVBQUUsQ0FBQyxFQUFFLEtBQUssSUFBSTtZQUNuRSxNQUFNQSxPQUFPdEYsT0FBT3NGLElBQUksQ0FBQyxJQUFJLENBQUNaLE9BQU87WUFDckMsSUFBSyxJQUFJdkUsSUFBSSxHQUFHQSxJQUFJbUYsS0FBS2xGLE1BQU0sRUFBRUQsSUFBSztnQkFDckMsSUFBSSxDQUFDa0YsTUFBTSxDQUFDQyxJQUFJLENBQUNuRixFQUFFO1lBQ3BCO1lBQ0EsT0FBTztRQUNSO1FBQ0EsT0FBTztJQUNSO0lBRUE7Ozs7Ozs7O0VBUUMsR0FDRG9GLElBQUloRSxHQUFHLEVBQUVrRCxJQUFJLEVBQUU7UUFDZCxNQUFNVixlQUFlVSxPQUFPdkQsTUFBTXVELFFBQVEsSUFBSSxDQUFDQyxPQUFPO1FBQ3RELElBQUksQ0FBQ25ELE9BQU8sQ0FBQ3dDLGNBQWM7WUFDMUIsT0FBTztRQUNSO1FBRUEsT0FBT0EsYUFBYVksY0FBYyxDQUFDcEQ7SUFDcEM7SUFFQTs7Ozs7O0VBTUMsR0FDRCtELE9BQU87UUFDTixJQUFJLElBQUksQ0FBQ1osT0FBTyxFQUFFO1lBQ2pCLE9BQU8xRSxPQUFPc0YsSUFBSSxDQUFDLElBQUksQ0FBQ1osT0FBTztRQUNoQztRQUNBLE9BQU8sRUFBRTtJQUNWO0lBRUE7Ozs7Ozs7RUFPQyxHQUNEYyxLQUFLQyxLQUFLNUcsSUFBSSxFQUFFO1FBQ2YsSUFBSUwsT0FBT0csUUFBUSxFQUFFO1lBQ3BCOEcsR0FBRyxJQUFJakgsT0FBTzRDLEtBQUssQ0FBQyxLQUFLO1FBQzFCO1FBRUEsSUFBSSxJQUFJLENBQUNzRSxXQUFXLEVBQUU7WUFDckIsSUFBSXJDLE9BQU8sR0FDVmxFLE9BQU9DLHlCQUF5QixDQUFDdUcsb0JBQW9CLElBQUl4RyxPQUFPQyx5QkFBeUIsQ0FBQ0MsU0FBUyxDQUFDc0csb0JBQW9CLElBQUksR0FDNUgsaUJBQWlCLENBQUM7WUFDbkIsSUFBSUMsUUFBUTtZQUVaLElBQUlwSCxPQUFPcUgsU0FBUyxJQUFJLElBQUksQ0FBQ0MsdUJBQXVCLEVBQUU7Z0JBQ3JELE1BQU1DLGNBQWMsSUFBSSxDQUFDVCxJQUFJO2dCQUM3QixNQUFNVSxlQUFlLEVBQUU7Z0JBQ3ZCLElBQUssSUFBSTdGLElBQUksR0FBR0EsSUFBSTRGLFlBQVkzRixNQUFNLEVBQUVELElBQUs7b0JBQzVDLE1BQU0sRUFBRTJDLGNBQWMsRUFBRSxHQUFHSixVQUFVcUQsV0FBVyxDQUFDNUYsRUFBRSxFQUFFLElBQUksQ0FBQ3FDLEdBQUcsQ0FBQ3VELFdBQVcsQ0FBQzVGLEVBQUU7b0JBQzVFLE1BQU13QixPQUFPLEdBQUdvRSxXQUFXLENBQUM1RixFQUFFLENBQUMsQ0FBQyxFQUFFMkMsZ0JBQWdCO29CQUNsRCxJQUFJLENBQUNrRCxhQUFhQyxRQUFRLENBQUN0RSxPQUFPO3dCQUNqQ3FFLGFBQWE3QyxJQUFJLENBQUN4QjtvQkFDbkI7Z0JBQ0Q7Z0JBRUEsSUFBSXFFLGFBQWE1RixNQUFNLEVBQUU7b0JBQ3hCaUQsT0FBTzdFLE9BQU8wSCxXQUFXLENBQUM7b0JBQzFCTixRQUFRLENBQUMsZUFBZSxFQUFFakYsbUJBQW1CcUYsYUFBYWhDLElBQUksQ0FBQyxRQUFRO2dCQUN4RTtZQUNEO1lBRUF2RixNQUFNLEdBQUc0RSxPQUFPdUMsT0FBTyxFQUFFO2dCQUN4Qk8sYUFBYTtnQkFDYkMsTUFBTTtZQUNQLEdBQ0VDLElBQUksQ0FBQyxDQUFDbkI7Z0JBQ05PLEdBQUcsS0FBSyxHQUFHUDtZQUNaLEdBQ0NvQixLQUFLLENBQUNiO1FBQ1QsT0FBTztZQUNOQSxHQUFHLElBQUlqSCxPQUFPNEMsS0FBSyxDQUFDLEtBQUs7UUFDMUI7UUFDQSxPQUFPLEtBQUs7SUFDYjtJQWxNQSxZQUFZd0QsSUFBSSxDQUFFO1FBQ2pCLElBQUksQ0FBQ08sZ0JBQWdCLEdBQUcsRUFBRTtRQUMxQixJQUFJLENBQUNOLEdBQUcsR0FBR0QsS0FBS0MsR0FBRyxJQUFJO1FBQ3ZCLElBQUksQ0FBQ0ssUUFBUSxHQUFHTixLQUFLTSxRQUFRLElBQUk7UUFDakMsSUFBSSxDQUFDUSxXQUFXLEdBQUdkLEtBQUtjLFdBQVcsSUFBSTtRQUN2QyxJQUFJLENBQUNJLHVCQUF1QixHQUFHbEIsS0FBS2tCLHVCQUF1QixJQUFJO1FBQy9ELElBQUksQ0FBQ1MscUJBQXFCLEdBQUczQixLQUFLMkIscUJBQXFCLElBQUk7UUFFM0QsSUFBSSxJQUFJLENBQUNBLHFCQUFxQixLQUFLLE1BQU07WUFDeEMsSUFBSSxDQUFDQSxxQkFBcUIsR0FBRztRQUM5QjtRQUVBLElBQUksQ0FBQ0MsUUFBUSxHQUFHLElBQUlDLE9BQU8sQ0FBQyxhQUFhLEVBQUUxSCxVQUFVQSxVQUFVLEtBQUtPLGdCQUFnQixNQUFNQSxnQkFBZ0IsR0FBRyxFQUFFLENBQUM7UUFFaEgsSUFBSUUsUUFBUU0sUUFBUSxDQUFDOEUsS0FBSzhCLFFBQVEsR0FBRztZQUNwQyxJQUFJLENBQUNoQyxPQUFPLEdBQUdFLEtBQUs4QixRQUFRO1FBQzdCLE9BQU87WUFDTixJQUFJLENBQUNoQyxPQUFPLEdBQUd4RCxNQUFNMEQsS0FBSzhCLFFBQVE7UUFDbkM7SUFDRDtBQWdMRDtBQUVBOzs7OztDQUtDLEdBQ0QsTUFBTUMsc0JBQXNCLENBQUNDLFNBQVMxQixVQUFVTjtJQUMvQyxJQUFJOEIsV0FBVyxDQUFDO0lBQ2hCLElBQUk5QixLQUFLYyxXQUFXLEVBQUU7UUFDckIsSUFBSWtCLFFBQVFDLE9BQU8sSUFBSUQsUUFBUUMsT0FBTyxDQUFDNUIsTUFBTSxFQUFFO1lBQzlDeUIsV0FBV3hGLE1BQU0wRixRQUFRQyxPQUFPLENBQUM1QixNQUFNO1FBQ3hDO1FBRUEsT0FBTyxJQUFJVCxVQUFVO1lBQ3BCa0M7WUFDQTdCLEtBQUtELEtBQUtDLEdBQUc7WUFDYmEsYUFBYWQsS0FBS2MsV0FBVztZQUM3QlI7WUFDQVkseUJBQXlCbEIsS0FBS2tCLHVCQUF1QjtRQUN0RDtJQUNEO0lBRUEsTUFBTSxJQUFJdEgsT0FBTzRDLEtBQUssQ0FBQyxLQUFLO0FBQzdCO0FBRUE7Ozs7Ozs7Ozs7O0NBV0MsR0FDRCxNQUFNMEYsZ0JBQWdCdEM7SUFvRXJCOzs7Ozs7RUFNQyxHQUNEdUMsYUFBYTtRQUNaLElBQUksQ0FBQ3ZJLE9BQU9HLFFBQVEsRUFBRTtZQUNyQixNQUFNLElBQUlILE9BQU80QyxLQUFLLENBQUMsS0FBSztRQUM3QjtRQUVBLE9BQU8sQ0FBQzRGLEtBQUtDLEtBQUtDO1lBQ2pCMUgsUUFBUTJILFVBQVUsQ0FBQyxJQUFJLENBQUNDLE9BQU8sS0FBSyxJQUFJLENBQUNBLE9BQU8sQ0FBQ1Qsb0JBQW9CSyxLQUFLQyxLQUFLLElBQUksQ0FBQ3JDLElBQUk7WUFDeEZzQztRQUNEO0lBQ0Q7SUFuRkEsWUFBWXRDLE9BQU8sQ0FBQyxDQUFDLENBQUU7UUFDdEJBLEtBQUtDLEdBQUcsR0FBR3JGLFFBQVF5RCxRQUFRLENBQUMyQixLQUFLQyxHQUFHLElBQUlELEtBQUtDLEdBQUcsR0FBRztRQUNuREQsS0FBS2MsV0FBVyxHQUFHZCxLQUFLYyxXQUFXLEtBQUssUUFBUSxPQUFPO1FBQ3ZEZCxLQUFLa0IsdUJBQXVCLEdBQUdsQixLQUFLa0IsdUJBQXVCLEtBQUssT0FBTyxRQUFRO1FBRS9FLElBQUl0SCxPQUFPdUcsUUFBUSxFQUFFO1lBQ3BCSCxLQUFLOEIsUUFBUSxHQUFHMUIsU0FBU0MsTUFBTTtZQUMvQixLQUFLLENBQUNMO1FBQ1AsT0FBTztZQUNOQSxLQUFLOEIsUUFBUSxHQUFHLENBQUM7WUFDakIsS0FBSyxDQUFDOUI7WUFDTkEsS0FBS3lDLElBQUksR0FBR3pDLEtBQUt5QyxJQUFJLEtBQUssUUFBUSxPQUFPO1lBQ3pDLElBQUksQ0FBQ3pDLElBQUksR0FBR0E7WUFDWixJQUFJLENBQUN3QyxPQUFPLEdBQUc1SCxRQUFRMkgsVUFBVSxDQUFDdkMsS0FBS3dDLE9BQU8sSUFBSXhDLEtBQUt3QyxPQUFPLEdBQUc7WUFDakUsSUFBSSxDQUFDRSxTQUFTLEdBQUc5SCxRQUFRMkgsVUFBVSxDQUFDdkMsS0FBSzBDLFNBQVMsSUFBSTFDLEtBQUswQyxTQUFTLEdBQUc7WUFFdkUsSUFBSTFDLEtBQUtjLFdBQVcsSUFBSSxDQUFDb0IsUUFBUVMsZ0JBQWdCLEVBQUU7Z0JBQ2xEVCxRQUFRUyxnQkFBZ0IsR0FBRztnQkFDM0IsSUFBSTNDLEtBQUt5QyxJQUFJLEVBQUU7b0JBQ2QzSSxPQUFPOEksZUFBZSxDQUFDQyxHQUFHLENBQUMsQ0FBQ1QsS0FBS0MsS0FBS0M7d0JBQ3JDLElBQUlwSSxNQUFNOEQsSUFBSSxDQUFDb0UsSUFBSVUsVUFBVSxDQUFDckUsSUFBSSxHQUFHOzRCQUNwQyxNQUFNc0UsdUJBQ0wsQ0FBQyxDQUFDWCxJQUFJSCxPQUFPLENBQUNlLE1BQU0sSUFBSSxJQUFJLENBQUNyQixxQkFBcUIsSUFBSSxJQUFJLENBQUNBLHFCQUFxQixDQUFDM0QsSUFBSSxDQUFDb0UsSUFBSUgsT0FBTyxDQUFDZSxNQUFNOzRCQUN6RyxNQUFNQyxnQkFBZ0JGLHdCQUF5QixDQUFDLENBQUNYLElBQUlILE9BQU8sQ0FBQ2UsTUFBTSxJQUFJLElBQUksQ0FBQ3BCLFFBQVEsQ0FBQzVELElBQUksQ0FBQ29FLElBQUlILE9BQU8sQ0FBQ2UsTUFBTTs0QkFFNUcsSUFBSUMsZUFBZTtnQ0FDbEJaLElBQUk3QixTQUFTLENBQUMsb0NBQW9DO2dDQUNsRDZCLElBQUk3QixTQUFTLENBQUMsK0JBQStCNEIsSUFBSUgsT0FBTyxDQUFDZSxNQUFNOzRCQUNoRTs0QkFFQSxNQUFNNUIsZUFBZSxFQUFFOzRCQUN2QixJQUFJOEIsZ0JBQWdCLENBQUM7NEJBQ3JCLElBQUlILHdCQUF3Qi9DLEtBQUtrQix1QkFBdUIsSUFBSWtCLElBQUlwQixLQUFLLENBQUNtQyxhQUFhLEVBQUU7Z0NBQ3BGRCxnQkFBZ0I1RyxNQUFNVCxtQkFBbUJ1RyxJQUFJcEIsS0FBSyxDQUFDbUMsYUFBYTs0QkFDakUsT0FBTyxJQUFJZixJQUFJSCxPQUFPLENBQUM1QixNQUFNLEVBQUU7Z0NBQzlCNkMsZ0JBQWdCNUcsTUFBTThGLElBQUlILE9BQU8sQ0FBQzVCLE1BQU07NEJBQ3pDOzRCQUVBLE1BQU1jLGNBQWMvRixPQUFPc0YsSUFBSSxDQUFDd0M7NEJBQ2hDLElBQUkvQixZQUFZM0YsTUFBTSxFQUFFO2dDQUN2QixJQUFLLElBQUlELElBQUksR0FBR0EsSUFBSTRGLFlBQVkzRixNQUFNLEVBQUVELElBQUs7b0NBQzVDLE1BQU0sRUFBRTRELFlBQVksRUFBRSxHQUFHckIsVUFBVXFELFdBQVcsQ0FBQzVGLEVBQUUsRUFBRTJILGFBQWEsQ0FBQy9CLFdBQVcsQ0FBQzVGLEVBQUUsQ0FBQztvQ0FDaEYsSUFBSSxDQUFDNkYsYUFBYUMsUUFBUSxDQUFDbEMsZUFBZTt3Q0FDekNpQyxhQUFhN0MsSUFBSSxDQUFDWTtvQ0FDbkI7Z0NBQ0Q7Z0NBRUEsSUFBSWlDLGFBQWE1RixNQUFNLEVBQUU7b0NBQ3hCNkcsSUFBSTdCLFNBQVMsQ0FBQyxjQUFjWTtnQ0FDN0I7NEJBQ0Q7NEJBRUF4RyxRQUFRMkgsVUFBVSxDQUFDLElBQUksQ0FBQ0csU0FBUyxLQUFLLElBQUksQ0FBQ0EsU0FBUyxDQUFDWCxvQkFBb0JLLEtBQUtDLEtBQUtyQzs0QkFFbkZxQyxJQUFJZSxTQUFTLENBQUM7NEJBQ2RmLElBQUlnQixHQUFHLENBQUM7d0JBQ1QsT0FBTzs0QkFDTmpCLElBQUlGLE9BQU8sR0FBR0gsb0JBQW9CSyxLQUFLQyxLQUFLckM7NEJBQzVDcEYsUUFBUTJILFVBQVUsQ0FBQyxJQUFJLENBQUNDLE9BQU8sS0FBSyxJQUFJLENBQUNBLE9BQU8sQ0FBQ0osSUFBSUYsT0FBTzs0QkFDNURJO3dCQUNEO29CQUNEO2dCQUNEO1lBQ0Q7UUFDRDtJQUNEO0FBbUJEO0FBRUEsSUFBSTFJLE9BQU9HLFFBQVEsRUFBRTtJQUNwQm1JLFFBQVFTLGdCQUFnQixHQUFHO0FBQzVCO0FBRUEsNEJBQTRCLEdBQ1QiLCJmaWxlIjoiL3BhY2thZ2VzL29zdHJpb19jb29raWVzLmpzIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgTWV0ZW9yIH0gZnJvbSAnbWV0ZW9yL21ldGVvcic7XG5cbmxldCBmZXRjaDtcbmxldCBXZWJBcHA7XG5cbmlmIChNZXRlb3IuaXNTZXJ2ZXIpIHtcblx0V2ViQXBwID0gcmVxdWlyZSgnbWV0ZW9yL3dlYmFwcCcpLldlYkFwcDtcbn0gZWxzZSB7XG5cdGZldGNoID0gcmVxdWlyZSgnbWV0ZW9yL2ZldGNoJykuZmV0Y2g7XG59XG5cbmNvbnN0IE5vT3AgPSAoKSA9PiB7fTtcbmNvbnN0IHVybFJFID0gL1xcL19fX2Nvb2tpZV9fX1xcL3NldC87XG5jb25zdCByb290VXJsID0gTWV0ZW9yLmlzU2VydmVyXG5cdD8gcHJvY2Vzcy5lbnYuUk9PVF9VUkxcblx0OiB3aW5kb3cuX19tZXRlb3JfcnVudGltZV9jb25maWdfXy5ST09UX1VSTCB8fCB3aW5kb3cuX19tZXRlb3JfcnVudGltZV9jb25maWdfXy5tZXRlb3JFbnYuUk9PVF9VUkwgfHwgZmFsc2U7XG5jb25zdCBtb2JpbGVSb290VXJsID0gTWV0ZW9yLmlzU2VydmVyXG5cdD8gcHJvY2Vzcy5lbnYuTU9CSUxFX1JPT1RfVVJMXG5cdDogd2luZG93Ll9fbWV0ZW9yX3J1bnRpbWVfY29uZmlnX18uTU9CSUxFX1JPT1RfVVJMIHx8IHdpbmRvdy5fX21ldGVvcl9ydW50aW1lX2NvbmZpZ19fLm1ldGVvckVudi5NT0JJTEVfUk9PVF9VUkwgfHwgZmFsc2U7XG5cbmNvbnN0IGhlbHBlcnMgPSB7XG5cdGlzVW5kZWZpbmVkKG9iaikge1xuXHRcdHJldHVybiBvYmogPT09IHZvaWQgMDtcblx0fSxcblx0aXNBcnJheShvYmopIHtcblx0XHRyZXR1cm4gQXJyYXkuaXNBcnJheShvYmopO1xuXHR9LFxuXHRjbG9uZShvYmopIHtcblx0XHRpZiAoIXRoaXMuaXNPYmplY3Qob2JqKSkgcmV0dXJuIG9iajtcblx0XHRyZXR1cm4gdGhpcy5pc0FycmF5KG9iaikgPyBvYmouc2xpY2UoKSA6IE9iamVjdC5hc3NpZ24oe30sIG9iaik7XG5cdH0sXG59O1xuY29uc3QgX2hlbHBlcnMgPSBbJ051bWJlcicsICdPYmplY3QnLCAnRnVuY3Rpb24nXTtcbmZvciAobGV0IGkgPSAwOyBpIDwgX2hlbHBlcnMubGVuZ3RoOyBpKyspIHtcblx0aGVscGVyc1snaXMnICsgX2hlbHBlcnNbaV1dID0gZnVuY3Rpb24gKG9iaikge1xuXHRcdHJldHVybiBPYmplY3QucHJvdG90eXBlLnRvU3RyaW5nLmNhbGwob2JqKSA9PT0gJ1tvYmplY3QgJyArIF9oZWxwZXJzW2ldICsgJ10nO1xuXHR9O1xufVxuXG4vKipcbiAqIEB1cmwgaHR0cHM6Ly9naXRodWIuY29tL2pzaHR0cC9jb29raWUvYmxvYi9tYXN0ZXIvaW5kZXguanNcbiAqIEBuYW1lIGNvb2tpZVxuICogQGF1dGhvciBqc2h0dHBcbiAqIEBsaWNlbnNlXG4gKiAoVGhlIE1JVCBMaWNlbnNlKVxuICpcbiAqIENvcHlyaWdodCAoYykgMjAxMi0yMDE0IFJvbWFuIFNodHlsbWFuIDxzaHR5bG1hbkBnbWFpbC5jb20+XG4gKiBDb3B5cmlnaHQgKGMpIDIwMTUgRG91Z2xhcyBDaHJpc3RvcGhlciBXaWxzb24gPGRvdWdAc29tZXRoaW5nZG91Zy5jb20+XG4gKlxuICogUGVybWlzc2lvbiBpcyBoZXJlYnkgZ3JhbnRlZCwgZnJlZSBvZiBjaGFyZ2UsIHRvIGFueSBwZXJzb24gb2J0YWluaW5nXG4gKiBhIGNvcHkgb2YgdGhpcyBzb2Z0d2FyZSBhbmQgYXNzb2NpYXRlZCBkb2N1bWVudGF0aW9uIGZpbGVzICh0aGVcbiAqICdTb2Z0d2FyZScpLCB0byBkZWFsIGluIHRoZSBTb2Z0d2FyZSB3aXRob3V0IHJlc3RyaWN0aW9uLCBpbmNsdWRpbmdcbiAqIHdpdGhvdXQgbGltaXRhdGlvbiB0aGUgcmlnaHRzIHRvIHVzZSwgY29weSwgbW9kaWZ5LCBtZXJnZSwgcHVibGlzaCxcbiAqIGRpc3RyaWJ1dGUsIHN1YmxpY2Vuc2UsIGFuZC9vciBzZWxsIGNvcGllcyBvZiB0aGUgU29mdHdhcmUsIGFuZCB0b1xuICogcGVybWl0IHBlcnNvbnMgdG8gd2hvbSB0aGUgU29mdHdhcmUgaXMgZnVybmlzaGVkIHRvIGRvIHNvLCBzdWJqZWN0IHRvXG4gKiB0aGUgZm9sbG93aW5nIGNvbmRpdGlvbnM6XG4gKlxuICogVGhlIGFib3ZlIGNvcHlyaWdodCBub3RpY2UgYW5kIHRoaXMgcGVybWlzc2lvbiBub3RpY2Ugc2hhbGwgYmVcbiAqIGluY2x1ZGVkIGluIGFsbCBjb3BpZXMgb3Igc3Vic3RhbnRpYWwgcG9ydGlvbnMgb2YgdGhlIFNvZnR3YXJlLlxuICpcbiAqIFRIRSBTT0ZUV0FSRSBJUyBQUk9WSURFRCAnQVMgSVMnLCBXSVRIT1VUIFdBUlJBTlRZIE9GIEFOWSBLSU5ELFxuICogRVhQUkVTUyBPUiBJTVBMSUVELCBJTkNMVURJTkcgQlVUIE5PVCBMSU1JVEVEIFRPIFRIRSBXQVJSQU5USUVTIE9GXG4gKiBNRVJDSEFOVEFCSUxJVFksIEZJVE5FU1MgRk9SIEEgUEFSVElDVUxBUiBQVVJQT1NFIEFORCBOT05JTkZSSU5HRU1FTlQuXG4gKiBJTiBOTyBFVkVOVCBTSEFMTCBUSEUgQVVUSE9SUyBPUiBDT1BZUklHSFQgSE9MREVSUyBCRSBMSUFCTEUgRk9SIEFOWVxuICogQ0xBSU0sIERBTUFHRVMgT1IgT1RIRVIgTElBQklMSVRZLCBXSEVUSEVSIElOIEFOIEFDVElPTiBPRiBDT05UUkFDVCxcbiAqIFRPUlQgT1IgT1RIRVJXSVNFLCBBUklTSU5HIEZST00sIE9VVCBPRiBPUiBJTiBDT05ORUNUSU9OIFdJVEggVEhFXG4gKiBTT0ZUV0FSRSBPUiBUSEUgVVNFIE9SIE9USEVSIERFQUxJTkdTIElOIFRIRSBTT0ZUV0FSRS5cbiAqL1xuY29uc3QgZGVjb2RlID0gZGVjb2RlVVJJQ29tcG9uZW50O1xuY29uc3QgZW5jb2RlID0gZW5jb2RlVVJJQ29tcG9uZW50O1xuY29uc3QgcGFpclNwbGl0UmVnRXhwID0gLzsgKi87XG5cbi8qKlxuICogUmVnRXhwIHRvIG1hdGNoIGZpZWxkLWNvbnRlbnQgaW4gUkZDIDcyMzAgc2VjIDMuMlxuICpcbiAqIGZpZWxkLWNvbnRlbnQgPSBmaWVsZC12Y2hhciBbIDEqKCBTUCAvIEhUQUIgKSBmaWVsZC12Y2hhciBdXG4gKiBmaWVsZC12Y2hhciAgID0gVkNIQVIgLyBvYnMtdGV4dFxuICogb2JzLXRleHQgICAgICA9ICV4ODAtRkZcbiAqL1xuY29uc3QgZmllbGRDb250ZW50UmVnRXhwID0gL15bXFx1MDAwOVxcdTAwMjAtXFx1MDA3ZVxcdTAwODAtXFx1MDBmZl0rJC87XG5cbi8qKlxuICogQGZ1bmN0aW9uXG4gKiBAbmFtZSB0cnlEZWNvZGVcbiAqIEBwYXJhbSB7U3RyaW5nfSBzdHJcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGRcbiAqIEBzdW1tYXJ5IFRyeSBkZWNvZGluZyBhIHN0cmluZyB1c2luZyBhIGRlY29kaW5nIGZ1bmN0aW9uLlxuICogQHByaXZhdGVcbiAqL1xuY29uc3QgdHJ5RGVjb2RlID0gKHN0ciwgZCkgPT4ge1xuXHR0cnkge1xuXHRcdHJldHVybiBkKHN0cik7XG5cdH0gY2F0Y2ggKGUpIHtcblx0XHRyZXR1cm4gc3RyO1xuXHR9XG59O1xuXG4vKipcbiAqIEBmdW5jdGlvblxuICogQG5hbWUgcGFyc2VcbiAqIEBwYXJhbSB7U3RyaW5nfSBzdHJcbiAqIEBwYXJhbSB7T2JqZWN0fSBbb3B0aW9uc11cbiAqIEByZXR1cm4ge09iamVjdH1cbiAqIEBzdW1tYXJ5XG4gKiBQYXJzZSBhIGNvb2tpZSBoZWFkZXIuXG4gKiBQYXJzZSB0aGUgZ2l2ZW4gY29va2llIGhlYWRlciBzdHJpbmcgaW50byBhbiBvYmplY3RcbiAqIFRoZSBvYmplY3QgaGFzIHRoZSB2YXJpb3VzIGNvb2tpZXMgYXMga2V5cyhuYW1lcykgPT4gdmFsdWVzXG4gKiBAcHJpdmF0ZVxuICovXG5jb25zdCBwYXJzZSA9IChzdHIsIG9wdGlvbnMpID0+IHtcblx0aWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG5cdFx0dGhyb3cgbmV3IE1ldGVvci5FcnJvcig0MDQsICdhcmd1bWVudCBzdHIgbXVzdCBiZSBhIHN0cmluZycpO1xuXHR9XG5cdGNvbnN0IG9iaiA9IHt9O1xuXHRjb25zdCBvcHQgPSBvcHRpb25zIHx8IHt9O1xuXHRsZXQgdmFsO1xuXHRsZXQga2V5O1xuXHRsZXQgZXFJbmR4O1xuXG5cdHN0ci5zcGxpdChwYWlyU3BsaXRSZWdFeHApLmZvckVhY2goKHBhaXIpID0+IHtcblx0XHRlcUluZHggPSBwYWlyLmluZGV4T2YoJz0nKTtcblx0XHRpZiAoZXFJbmR4IDwgMCkge1xuXHRcdFx0cmV0dXJuO1xuXHRcdH1cblx0XHRrZXkgPSBwYWlyLnN1YnN0cigwLCBlcUluZHgpLnRyaW0oKTtcblx0XHRrZXkgPSB0cnlEZWNvZGUodW5lc2NhcGUoa2V5KSwgb3B0LmRlY29kZSB8fCBkZWNvZGUpO1xuXHRcdHZhbCA9IHBhaXIuc3Vic3RyKCsrZXFJbmR4LCBwYWlyLmxlbmd0aCkudHJpbSgpO1xuXHRcdGlmICh2YWxbMF0gPT09ICdcIicpIHtcblx0XHRcdHZhbCA9IHZhbC5zbGljZSgxLCAtMSk7XG5cdFx0fVxuXHRcdGlmICh2b2lkIDAgPT09IG9ialtrZXldKSB7XG5cdFx0XHRvYmpba2V5XSA9IHRyeURlY29kZSh2YWwsIG9wdC5kZWNvZGUgfHwgZGVjb2RlKTtcblx0XHR9XG5cdH0pO1xuXHRyZXR1cm4gb2JqO1xufTtcblxuLyoqXG4gKiBAZnVuY3Rpb25cbiAqIEBuYW1lIGFudGlDaXJjdWxhclxuICogQHBhcmFtIGRhdGEge09iamVjdH0gLSBDaXJjdWxhciBvciBhbnkgb3RoZXIgb2JqZWN0IHdoaWNoIG5lZWRzIHRvIGJlIG5vbi1jaXJjdWxhclxuICogQHByaXZhdGVcbiAqL1xuY29uc3QgYW50aUNpcmN1bGFyID0gKF9vYmopID0+IHtcblx0Y29uc3Qgb2JqZWN0ID0gaGVscGVycy5jbG9uZShfb2JqKTtcblx0Y29uc3QgY2FjaGUgPSBuZXcgTWFwKCk7XG5cdHJldHVybiBKU09OLnN0cmluZ2lmeShvYmplY3QsIChrZXksIHZhbHVlKSA9PiB7XG5cdFx0aWYgKHR5cGVvZiB2YWx1ZSA9PT0gJ29iamVjdCcgJiYgdmFsdWUgIT09IG51bGwpIHtcblx0XHRcdGlmIChjYWNoZS5nZXQodmFsdWUpKSB7XG5cdFx0XHRcdHJldHVybiB2b2lkIDA7XG5cdFx0XHR9XG5cdFx0XHRjYWNoZS5zZXQodmFsdWUsIHRydWUpO1xuXHRcdH1cblx0XHRyZXR1cm4gdmFsdWU7XG5cdH0pO1xufTtcblxuLyoqXG4gKiBAZnVuY3Rpb25cbiAqIEBuYW1lIHNlcmlhbGl6ZVxuICogQHBhcmFtIHtTdHJpbmd9IG5hbWVcbiAqIEBwYXJhbSB7U3RyaW5nfSB2YWxcbiAqIEBwYXJhbSB7T2JqZWN0fSBbb3B0aW9uc11cbiAqIEByZXR1cm4geyBjb29raWVTdHJpbmc6IFN0cmluZywgc2FuaXRpemVkVmFsdWU6IE1peGVkIH1cbiAqIEBzdW1tYXJ5XG4gKiBTZXJpYWxpemUgZGF0YSBpbnRvIGEgY29va2llIGhlYWRlci5cbiAqIFNlcmlhbGl6ZSB0aGUgYSBuYW1lIHZhbHVlIHBhaXIgaW50byBhIGNvb2tpZSBzdHJpbmcgc3VpdGFibGUgZm9yXG4gKiBodHRwIGhlYWRlcnMuIEFuIG9wdGlvbmFsIG9wdGlvbnMgb2JqZWN0IHNwZWNpZmllZCBjb29raWUgcGFyYW1ldGVycy5cbiAqIHNlcmlhbGl6ZSgnZm9vJywgJ2JhcicsIHsgaHR0cE9ubHk6IHRydWUgfSkgPT4gXCJmb289YmFyOyBodHRwT25seVwiXG4gKiBAcHJpdmF0ZVxuICovXG5jb25zdCBzZXJpYWxpemUgPSAoa2V5LCB2YWwsIG9wdCA9IHt9KSA9PiB7XG5cdGxldCBuYW1lO1xuXG5cdGlmICghZmllbGRDb250ZW50UmVnRXhwLnRlc3Qoa2V5KSkge1xuXHRcdG5hbWUgPSBlc2NhcGUoa2V5KTtcblx0fSBlbHNlIHtcblx0XHRuYW1lID0ga2V5O1xuXHR9XG5cblx0bGV0IHNhbml0aXplZFZhbHVlID0gdmFsO1xuXHRsZXQgdmFsdWUgPSB2YWw7XG5cdGlmICghaGVscGVycy5pc1VuZGVmaW5lZCh2YWx1ZSkpIHtcblx0XHRpZiAoaGVscGVycy5pc09iamVjdCh2YWx1ZSkgfHwgaGVscGVycy5pc0FycmF5KHZhbHVlKSkge1xuXHRcdFx0Y29uc3Qgc3RyaW5naWZpZWQgPSBhbnRpQ2lyY3VsYXIodmFsdWUpO1xuXHRcdFx0dmFsdWUgPSBlbmNvZGUoYEpTT04ucGFyc2UoJHtzdHJpbmdpZmllZH0pYCk7XG5cdFx0XHRzYW5pdGl6ZWRWYWx1ZSA9IEpTT04ucGFyc2Uoc3RyaW5naWZpZWQpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHR2YWx1ZSA9IGVuY29kZSh2YWx1ZSk7XG5cdFx0XHRpZiAodmFsdWUgJiYgIWZpZWxkQ29udGVudFJlZ0V4cC50ZXN0KHZhbHVlKSkge1xuXHRcdFx0XHR2YWx1ZSA9IGVzY2FwZSh2YWx1ZSk7XG5cdFx0XHR9XG5cdFx0fVxuXHR9IGVsc2Uge1xuXHRcdHZhbHVlID0gJyc7XG5cdH1cblxuXHRjb25zdCBwYWlycyA9IFtgJHtuYW1lfT0ke3ZhbHVlfWBdO1xuXG5cdGlmIChoZWxwZXJzLmlzTnVtYmVyKG9wdC5tYXhBZ2UpKSB7XG5cdFx0cGFpcnMucHVzaChgTWF4LUFnZT0ke29wdC5tYXhBZ2V9YCk7XG5cdH1cblxuXHRpZiAob3B0LmRvbWFpbiAmJiB0eXBlb2Ygb3B0LmRvbWFpbiA9PT0gJ3N0cmluZycpIHtcblx0XHRpZiAoIWZpZWxkQ29udGVudFJlZ0V4cC50ZXN0KG9wdC5kb21haW4pKSB7XG5cdFx0XHR0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKDQwNCwgJ29wdGlvbiBkb21haW4gaXMgaW52YWxpZCcpO1xuXHRcdH1cblx0XHRwYWlycy5wdXNoKGBEb21haW49JHtvcHQuZG9tYWlufWApO1xuXHR9XG5cblx0aWYgKG9wdC5wYXRoICYmIHR5cGVvZiBvcHQucGF0aCA9PT0gJ3N0cmluZycpIHtcblx0XHRpZiAoIWZpZWxkQ29udGVudFJlZ0V4cC50ZXN0KG9wdC5wYXRoKSkge1xuXHRcdFx0dGhyb3cgbmV3IE1ldGVvci5FcnJvcig0MDQsICdvcHRpb24gcGF0aCBpcyBpbnZhbGlkJyk7XG5cdFx0fVxuXHRcdHBhaXJzLnB1c2goYFBhdGg9JHtvcHQucGF0aH1gKTtcblx0fSBlbHNlIHtcblx0XHRwYWlycy5wdXNoKCdQYXRoPS8nKTtcblx0fVxuXG5cdG9wdC5leHBpcmVzID0gb3B0LmV4cGlyZXMgfHwgb3B0LmV4cGlyZSB8fCBmYWxzZTtcblx0aWYgKG9wdC5leHBpcmVzID09PSBJbmZpbml0eSkge1xuXHRcdHBhaXJzLnB1c2goJ0V4cGlyZXM9RnJpLCAzMSBEZWMgOTk5OSAyMzo1OTo1OSBHTVQnKTtcblx0fSBlbHNlIGlmIChvcHQuZXhwaXJlcyBpbnN0YW5jZW9mIERhdGUpIHtcblx0XHRwYWlycy5wdXNoKGBFeHBpcmVzPSR7b3B0LmV4cGlyZXMudG9VVENTdHJpbmcoKX1gKTtcblx0fSBlbHNlIGlmIChvcHQuZXhwaXJlcyA9PT0gMCkge1xuXHRcdHBhaXJzLnB1c2goJ0V4cGlyZXM9MCcpO1xuXHR9IGVsc2UgaWYgKGhlbHBlcnMuaXNOdW1iZXIob3B0LmV4cGlyZXMpKSB7XG5cdFx0cGFpcnMucHVzaChgRXhwaXJlcz0ke25ldyBEYXRlKG9wdC5leHBpcmVzKS50b1VUQ1N0cmluZygpfWApO1xuXHR9XG5cblx0aWYgKG9wdC5odHRwT25seSkge1xuXHRcdHBhaXJzLnB1c2goJ0h0dHBPbmx5Jyk7XG5cdH1cblxuXHRpZiAob3B0LnNlY3VyZSkge1xuXHRcdHBhaXJzLnB1c2goJ1NlY3VyZScpO1xuXHR9XG5cblx0aWYgKG9wdC5maXJzdFBhcnR5T25seSkge1xuXHRcdHBhaXJzLnB1c2goJ0ZpcnN0LVBhcnR5LU9ubHknKTtcblx0fVxuXG5cdGlmIChvcHQuc2FtZVNpdGUpIHtcblx0XHRwYWlycy5wdXNoKG9wdC5zYW1lU2l0ZSA9PT0gdHJ1ZSA/ICdTYW1lU2l0ZScgOiBgU2FtZVNpdGU9JHtvcHQuc2FtZVNpdGV9YCk7XG5cdH1cblxuXHRyZXR1cm4geyBjb29raWVTdHJpbmc6IHBhaXJzLmpvaW4oJzsgJyksIHNhbml0aXplZFZhbHVlIH07XG59O1xuXG5jb25zdCBpc1N0cmluZ2lmaWVkUmVnRXggPSAvSlNPTlxcLnBhcnNlXFwoKC4qKVxcKS87XG5jb25zdCBpc1R5cGVkUmVnRXggPSAvZmFsc2V8dHJ1ZXxudWxsLztcbmNvbnN0IGRlc2VyaWFsaXplID0gKHN0cmluZykgPT4ge1xuXHRpZiAodHlwZW9mIHN0cmluZyAhPT0gJ3N0cmluZycpIHtcblx0XHRyZXR1cm4gc3RyaW5nO1xuXHR9XG5cblx0aWYgKGlzU3RyaW5naWZpZWRSZWdFeC50ZXN0KHN0cmluZykpIHtcblx0XHRsZXQgb2JqID0gc3RyaW5nLm1hdGNoKGlzU3RyaW5naWZpZWRSZWdFeClbMV07XG5cdFx0aWYgKG9iaikge1xuXHRcdFx0dHJ5IHtcblx0XHRcdFx0cmV0dXJuIEpTT04ucGFyc2UoZGVjb2RlKG9iaikpO1xuXHRcdFx0fSBjYXRjaCAoZSkge1xuXHRcdFx0XHRjb25zb2xlLmVycm9yKCdbb3N0cmlvOmNvb2tpZXNdIFsuZ2V0KCldIFtkZXNlcmlhbGl6ZSgpXSBFeGNlcHRpb246JywgZSwgc3RyaW5nLCBvYmopO1xuXHRcdFx0XHRyZXR1cm4gc3RyaW5nO1xuXHRcdFx0fVxuXHRcdH1cblx0XHRyZXR1cm4gc3RyaW5nO1xuXHR9IGVsc2UgaWYgKGlzVHlwZWRSZWdFeC50ZXN0KHN0cmluZykpIHtcblx0XHR0cnkge1xuXHRcdFx0cmV0dXJuIEpTT04ucGFyc2Uoc3RyaW5nKTtcblx0XHR9IGNhdGNoIChlKSB7XG5cdFx0XHRyZXR1cm4gc3RyaW5nO1xuXHRcdH1cblx0fVxuXHRyZXR1cm4gc3RyaW5nO1xufTtcblxuLyoqXG4gKiBAbG9jdXMgQW55d2hlcmVcbiAqIEBjbGFzcyBfX2Nvb2tpZXNcbiAqIEBwYXJhbSBvcHRzIHtPYmplY3R9IC0gT3B0aW9ucyAoY29uZmlndXJhdGlvbikgb2JqZWN0XG4gKiBAcGFyYW0gb3B0cy5fY29va2llcyB7T2JqZWN0fFN0cmluZ30gLSBDdXJyZW50IGNvb2tpZXMgYXMgU3RyaW5nIG9yIE9iamVjdFxuICogQHBhcmFtIG9wdHMuVFRMIHtOdW1iZXJ8Qm9vbGVhbn0gLSBEZWZhdWx0IGNvb2tpZXMgZXhwaXJhdGlvbiB0aW1lIChtYXgtYWdlKSBpbiBtaWxsaXNlY29uZHMsIGJ5IGRlZmF1bHQgLSBzZXNzaW9uIChmYWxzZSlcbiAqIEBwYXJhbSBvcHRzLnJ1bk9uU2VydmVyIHtCb29sZWFufSAtIEV4cG9zZSBDb29raWVzIGNsYXNzIHRvIFNlcnZlclxuICogQHBhcmFtIG9wdHMucmVzcG9uc2Uge2h0dHAuU2VydmVyUmVzcG9uc2V8T2JqZWN0fSAtIFRoaXMgb2JqZWN0IGlzIGNyZWF0ZWQgaW50ZXJuYWxseSBieSBhIEhUVFAgc2VydmVyXG4gKiBAcGFyYW0gb3B0cy5hbGxvd1F1ZXJ5U3RyaW5nQ29va2llcyB7Qm9vbGVhbn0gLSBBbGxvdyBwYXNzaW5nIENvb2tpZXMgaW4gYSBxdWVyeSBzdHJpbmcgKGluIFVSTCkuIFByaW1hcnkgc2hvdWxkIGJlIHVzZWQgb25seSBpbiBDb3Jkb3ZhIGVudmlyb25tZW50XG4gKiBAcGFyYW0gb3B0cy5hbGxvd2VkQ29yZG92YU9yaWdpbnMge1JlZ2V4fEJvb2xlYW59IC0gW1NlcnZlcl0gQWxsb3cgc2V0dGluZyBDb29raWVzIGZyb20gdGhhdCBzcGVjaWZpYyBvcmlnaW4gd2hpY2ggaW4gTWV0ZW9yL0NvcmRvdmEgaXMgbG9jYWxob3N0OjEyWFhYICheaHR0cDovL2xvY2FsaG9zdDoxMlswLTldezN9JClcbiAqIEBzdW1tYXJ5IEludGVybmFsIENsYXNzXG4gKi9cbmNsYXNzIF9fY29va2llcyB7XG5cdGNvbnN0cnVjdG9yKG9wdHMpIHtcblx0XHR0aGlzLl9fcGVuZGluZ0Nvb2tpZXMgPSBbXTtcblx0XHR0aGlzLlRUTCA9IG9wdHMuVFRMIHx8IGZhbHNlO1xuXHRcdHRoaXMucmVzcG9uc2UgPSBvcHRzLnJlc3BvbnNlIHx8IGZhbHNlO1xuXHRcdHRoaXMucnVuT25TZXJ2ZXIgPSBvcHRzLnJ1bk9uU2VydmVyIHx8IGZhbHNlO1xuXHRcdHRoaXMuYWxsb3dRdWVyeVN0cmluZ0Nvb2tpZXMgPSBvcHRzLmFsbG93UXVlcnlTdHJpbmdDb29raWVzIHx8IGZhbHNlO1xuXHRcdHRoaXMuYWxsb3dlZENvcmRvdmFPcmlnaW5zID0gb3B0cy5hbGxvd2VkQ29yZG92YU9yaWdpbnMgfHwgZmFsc2U7XG5cblx0XHRpZiAodGhpcy5hbGxvd2VkQ29yZG92YU9yaWdpbnMgPT09IHRydWUpIHtcblx0XHRcdHRoaXMuYWxsb3dlZENvcmRvdmFPcmlnaW5zID0gL15odHRwOlxcL1xcL2xvY2FsaG9zdDoxMlswLTldezN9JC87XG5cdFx0fVxuXG5cdFx0dGhpcy5vcmlnaW5SRSA9IG5ldyBSZWdFeHAoYF5odHRwcz86XFwvXFwvKCR7cm9vdFVybCA/IHJvb3RVcmwgOiAnJ30ke21vYmlsZVJvb3RVcmwgPyAnfCcgKyBtb2JpbGVSb290VXJsIDogJyd9KSRgKTtcblxuXHRcdGlmIChoZWxwZXJzLmlzT2JqZWN0KG9wdHMuX2Nvb2tpZXMpKSB7XG5cdFx0XHR0aGlzLmNvb2tpZXMgPSBvcHRzLl9jb29raWVzO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHR0aGlzLmNvb2tpZXMgPSBwYXJzZShvcHRzLl9jb29raWVzKTtcblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICogQGxvY3VzIEFueXdoZXJlXG5cdCAqIEBtZW1iZXJPZiBfX2Nvb2tpZXNcblx0ICogQG5hbWUgZ2V0XG5cdCAqIEBwYXJhbSB7U3RyaW5nfSBrZXkgIC0gVGhlIG5hbWUgb2YgdGhlIGNvb2tpZSB0byByZWFkXG5cdCAqIEBwYXJhbSB7U3RyaW5nfSBfdG1wIC0gVW5wYXJzZWQgc3RyaW5nIGluc3RlYWQgb2YgdXNlcidzIGNvb2tpZXNcblx0ICogQHN1bW1hcnkgUmVhZCBhIGNvb2tpZS4gSWYgdGhlIGNvb2tpZSBkb2Vzbid0IGV4aXN0IGEgbnVsbCB2YWx1ZSB3aWxsIGJlIHJldHVybmVkLlxuXHQgKiBAcmV0dXJucyB7U3RyaW5nfHZvaWR9XG5cdCAqL1xuXHRnZXQoa2V5LCBfdG1wKSB7XG5cdFx0Y29uc3QgY29va2llU3RyaW5nID0gX3RtcCA/IHBhcnNlKF90bXApIDogdGhpcy5jb29raWVzO1xuXHRcdGlmICgha2V5IHx8ICFjb29raWVTdHJpbmcpIHtcblx0XHRcdHJldHVybiB2b2lkIDA7XG5cdFx0fVxuXG5cdFx0aWYgKGNvb2tpZVN0cmluZy5oYXNPd25Qcm9wZXJ0eShrZXkpKSB7XG5cdFx0XHRyZXR1cm4gZGVzZXJpYWxpemUoY29va2llU3RyaW5nW2tleV0pO1xuXHRcdH1cblxuXHRcdHJldHVybiB2b2lkIDA7XG5cdH1cblxuXHQvKipcblx0ICogQGxvY3VzIEFueXdoZXJlXG5cdCAqIEBtZW1iZXJPZiBfX2Nvb2tpZXNcblx0ICogQG5hbWUgc2V0XG5cdCAqIEBwYXJhbSB7U3RyaW5nfSBrZXkgICAtIFRoZSBuYW1lIG9mIHRoZSBjb29raWUgdG8gY3JlYXRlL292ZXJ3cml0ZVxuXHQgKiBAcGFyYW0ge1N0cmluZ30gdmFsdWUgLSBUaGUgdmFsdWUgb2YgdGhlIGNvb2tpZVxuXHQgKiBAcGFyYW0ge09iamVjdH0gb3B0cyAgLSBbT3B0aW9uYWxdIENvb2tpZSBvcHRpb25zIChzZWUgcmVhZG1lIGRvY3MpXG5cdCAqIEBzdW1tYXJ5IENyZWF0ZS9vdmVyd3JpdGUgYSBjb29raWUuXG5cdCAqIEByZXR1cm5zIHtCb29sZWFufVxuXHQgKi9cblx0c2V0KGtleSwgdmFsdWUsIG9wdHMgPSB7fSkge1xuXHRcdGlmIChrZXkgJiYgIWhlbHBlcnMuaXNVbmRlZmluZWQodmFsdWUpKSB7XG5cdFx0XHRpZiAoaGVscGVycy5pc051bWJlcih0aGlzLlRUTCkgJiYgb3B0cy5leHBpcmVzID09PSB1bmRlZmluZWQpIHtcblx0XHRcdFx0b3B0cy5leHBpcmVzID0gbmV3IERhdGUoK25ldyBEYXRlKCkgKyB0aGlzLlRUTCk7XG5cdFx0XHR9XG5cdFx0XHRjb25zdCB7IGNvb2tpZVN0cmluZywgc2FuaXRpemVkVmFsdWUgfSA9IHNlcmlhbGl6ZShrZXksIHZhbHVlLCBvcHRzKTtcblxuXHRcdFx0dGhpcy5jb29raWVzW2tleV0gPSBzYW5pdGl6ZWRWYWx1ZTtcblx0XHRcdGlmIChNZXRlb3IuaXNDbGllbnQpIHtcblx0XHRcdFx0ZG9jdW1lbnQuY29va2llID0gY29va2llU3RyaW5nO1xuXHRcdFx0fSBlbHNlIGlmICh0aGlzLnJlc3BvbnNlKSB7XG5cdFx0XHRcdHRoaXMuX19wZW5kaW5nQ29va2llcy5wdXNoKGNvb2tpZVN0cmluZyk7XG5cdFx0XHRcdHRoaXMucmVzcG9uc2Uuc2V0SGVhZGVyKCdTZXQtQ29va2llJywgdGhpcy5fX3BlbmRpbmdDb29raWVzKTtcblx0XHRcdH1cblx0XHRcdHJldHVybiB0cnVlO1xuXHRcdH1cblx0XHRyZXR1cm4gZmFsc2U7XG5cdH1cblxuXHQvKipcblx0ICogQGxvY3VzIEFueXdoZXJlXG5cdCAqIEBtZW1iZXJPZiBfX2Nvb2tpZXNcblx0ICogQG5hbWUgcmVtb3ZlXG5cdCAqIEBwYXJhbSB7U3RyaW5nfSBrZXkgICAgLSBUaGUgbmFtZSBvZiB0aGUgY29va2llIHRvIGNyZWF0ZS9vdmVyd3JpdGVcblx0ICogQHBhcmFtIHtTdHJpbmd9IHBhdGggICAtIFtPcHRpb25hbF0gVGhlIHBhdGggZnJvbSB3aGVyZSB0aGUgY29va2llIHdpbGwgYmVcblx0ICogcmVhZGFibGUuIEUuZy4sIFwiL1wiLCBcIi9teWRpclwiOyBpZiBub3Qgc3BlY2lmaWVkLCBkZWZhdWx0cyB0byB0aGUgY3VycmVudFxuXHQgKiBwYXRoIG9mIHRoZSBjdXJyZW50IGRvY3VtZW50IGxvY2F0aW9uIChzdHJpbmcgb3IgbnVsbCkuIFRoZSBwYXRoIG11c3QgYmVcblx0ICogYWJzb2x1dGUgKHNlZSBSRkMgMjk2NSkuIEZvciBtb3JlIGluZm9ybWF0aW9uIG9uIGhvdyB0byB1c2UgcmVsYXRpdmUgcGF0aHNcblx0ICogaW4gdGhpcyBhcmd1bWVudCwgc2VlOiBodHRwczovL2RldmVsb3Blci5tb3ppbGxhLm9yZy9lbi1VUy9kb2NzL1dlYi9BUEkvZG9jdW1lbnQuY29va2llI1VzaW5nX3JlbGF0aXZlX1VSTHNfaW5fdGhlX3BhdGhfcGFyYW1ldGVyXG5cdCAqIEBwYXJhbSB7U3RyaW5nfSBkb21haW4gLSBbT3B0aW9uYWxdIFRoZSBkb21haW4gZnJvbSB3aGVyZSB0aGUgY29va2llIHdpbGxcblx0ICogYmUgcmVhZGFibGUuIEUuZy4sIFwiZXhhbXBsZS5jb21cIiwgXCIuZXhhbXBsZS5jb21cIiAoaW5jbHVkZXMgYWxsIHN1YmRvbWFpbnMpXG5cdCAqIG9yIFwic3ViZG9tYWluLmV4YW1wbGUuY29tXCI7IGlmIG5vdCBzcGVjaWZpZWQsIGRlZmF1bHRzIHRvIHRoZSBob3N0IHBvcnRpb25cblx0ICogb2YgdGhlIGN1cnJlbnQgZG9jdW1lbnQgbG9jYXRpb24gKHN0cmluZyBvciBudWxsKS5cblx0ICogQHN1bW1hcnkgUmVtb3ZlIGEgY29va2llKHMpLlxuXHQgKiBAcmV0dXJucyB7Qm9vbGVhbn1cblx0ICovXG5cdHJlbW92ZShrZXksIHBhdGggPSAnLycsIGRvbWFpbiA9ICcnKSB7XG5cdFx0aWYgKGtleSAmJiB0aGlzLmNvb2tpZXMuaGFzT3duUHJvcGVydHkoa2V5KSkge1xuXHRcdFx0Y29uc3QgeyBjb29raWVTdHJpbmcgfSA9IHNlcmlhbGl6ZShrZXksICcnLCB7XG5cdFx0XHRcdGRvbWFpbixcblx0XHRcdFx0cGF0aCxcblx0XHRcdFx0ZXhwaXJlczogbmV3IERhdGUoMCksXG5cdFx0XHR9KTtcblxuXHRcdFx0ZGVsZXRlIHRoaXMuY29va2llc1trZXldO1xuXHRcdFx0aWYgKE1ldGVvci5pc0NsaWVudCkge1xuXHRcdFx0XHRkb2N1bWVudC5jb29raWUgPSBjb29raWVTdHJpbmc7XG5cdFx0XHR9IGVsc2UgaWYgKHRoaXMucmVzcG9uc2UpIHtcblx0XHRcdFx0dGhpcy5yZXNwb25zZS5zZXRIZWFkZXIoJ1NldC1Db29raWUnLCBjb29raWVTdHJpbmcpO1xuXHRcdFx0fVxuXHRcdFx0cmV0dXJuIHRydWU7XG5cdFx0fSBlbHNlIGlmICgha2V5ICYmIHRoaXMua2V5cygpLmxlbmd0aCA+IDAgJiYgdGhpcy5rZXlzKClbMF0gIT09ICcnKSB7XG5cdFx0XHRjb25zdCBrZXlzID0gT2JqZWN0LmtleXModGhpcy5jb29raWVzKTtcblx0XHRcdGZvciAobGV0IGkgPSAwOyBpIDwga2V5cy5sZW5ndGg7IGkrKykge1xuXHRcdFx0XHR0aGlzLnJlbW92ZShrZXlzW2ldKTtcblx0XHRcdH1cblx0XHRcdHJldHVybiB0cnVlO1xuXHRcdH1cblx0XHRyZXR1cm4gZmFsc2U7XG5cdH1cblxuXHQvKipcblx0ICogQGxvY3VzIEFueXdoZXJlXG5cdCAqIEBtZW1iZXJPZiBfX2Nvb2tpZXNcblx0ICogQG5hbWUgaGFzXG5cdCAqIEBwYXJhbSB7U3RyaW5nfSBrZXkgIC0gVGhlIG5hbWUgb2YgdGhlIGNvb2tpZSB0byBjcmVhdGUvb3ZlcndyaXRlXG5cdCAqIEBwYXJhbSB7U3RyaW5nfSBfdG1wIC0gVW5wYXJzZWQgc3RyaW5nIGluc3RlYWQgb2YgdXNlcidzIGNvb2tpZXNcblx0ICogQHN1bW1hcnkgQ2hlY2sgd2hldGhlciBhIGNvb2tpZSBleGlzdHMgaW4gdGhlIGN1cnJlbnQgcG9zaXRpb24uXG5cdCAqIEByZXR1cm5zIHtCb29sZWFufVxuXHQgKi9cblx0aGFzKGtleSwgX3RtcCkge1xuXHRcdGNvbnN0IGNvb2tpZVN0cmluZyA9IF90bXAgPyBwYXJzZShfdG1wKSA6IHRoaXMuY29va2llcztcblx0XHRpZiAoIWtleSB8fCAhY29va2llU3RyaW5nKSB7XG5cdFx0XHRyZXR1cm4gZmFsc2U7XG5cdFx0fVxuXG5cdFx0cmV0dXJuIGNvb2tpZVN0cmluZy5oYXNPd25Qcm9wZXJ0eShrZXkpO1xuXHR9XG5cblx0LyoqXG5cdCAqIEBsb2N1cyBBbnl3aGVyZVxuXHQgKiBAbWVtYmVyT2YgX19jb29raWVzXG5cdCAqIEBuYW1lIGtleXNcblx0ICogQHN1bW1hcnkgUmV0dXJucyBhbiBhcnJheSBvZiBhbGwgcmVhZGFibGUgY29va2llcyBmcm9tIHRoaXMgbG9jYXRpb24uXG5cdCAqIEByZXR1cm5zIHtbU3RyaW5nXX1cblx0ICovXG5cdGtleXMoKSB7XG5cdFx0aWYgKHRoaXMuY29va2llcykge1xuXHRcdFx0cmV0dXJuIE9iamVjdC5rZXlzKHRoaXMuY29va2llcyk7XG5cdFx0fVxuXHRcdHJldHVybiBbXTtcblx0fVxuXG5cdC8qKlxuXHQgKiBAbG9jdXMgQ2xpZW50XG5cdCAqIEBtZW1iZXJPZiBfX2Nvb2tpZXNcblx0ICogQG5hbWUgc2VuZFxuXHQgKiBAcGFyYW0gY2Ige0Z1bmN0aW9ufSAtIENhbGxiYWNrXG5cdCAqIEBzdW1tYXJ5IFNlbmQgYWxsIGNvb2tpZXMgb3ZlciBYSFIgdG8gc2VydmVyLlxuXHQgKiBAcmV0dXJucyB7dm9pZH1cblx0ICovXG5cdHNlbmQoY2IgPSBOb09wKSB7XG5cdFx0aWYgKE1ldGVvci5pc1NlcnZlcikge1xuXHRcdFx0Y2IobmV3IE1ldGVvci5FcnJvcig0MDAsIFwiQ2FuJ3QgcnVuIGAuc2VuZCgpYCBvbiBzZXJ2ZXIsIGl0J3MgQ2xpZW50IG9ubHkgbWV0aG9kIVwiKSk7XG5cdFx0fVxuXG5cdFx0aWYgKHRoaXMucnVuT25TZXJ2ZXIpIHtcblx0XHRcdGxldCBwYXRoID0gYCR7XG5cdFx0XHRcdHdpbmRvdy5fX21ldGVvcl9ydW50aW1lX2NvbmZpZ19fLlJPT1RfVVJMX1BBVEhfUFJFRklYIHx8IHdpbmRvdy5fX21ldGVvcl9ydW50aW1lX2NvbmZpZ19fLm1ldGVvckVudi5ST09UX1VSTF9QQVRIX1BSRUZJWCB8fCAnJ1xuXHRcdFx0fS9fX19jb29raWVfX18vc2V0YDtcblx0XHRcdGxldCBxdWVyeSA9ICcnO1xuXG5cdFx0XHRpZiAoTWV0ZW9yLmlzQ29yZG92YSAmJiB0aGlzLmFsbG93UXVlcnlTdHJpbmdDb29raWVzKSB7XG5cdFx0XHRcdGNvbnN0IGNvb2tpZXNLZXlzID0gdGhpcy5rZXlzKCk7XG5cdFx0XHRcdGNvbnN0IGNvb2tpZXNBcnJheSA9IFtdO1xuXHRcdFx0XHRmb3IgKGxldCBpID0gMDsgaSA8IGNvb2tpZXNLZXlzLmxlbmd0aDsgaSsrKSB7XG5cdFx0XHRcdFx0Y29uc3QgeyBzYW5pdGl6ZWRWYWx1ZSB9ID0gc2VyaWFsaXplKGNvb2tpZXNLZXlzW2ldLCB0aGlzLmdldChjb29raWVzS2V5c1tpXSkpO1xuXHRcdFx0XHRcdGNvbnN0IHBhaXIgPSBgJHtjb29raWVzS2V5c1tpXX09JHtzYW5pdGl6ZWRWYWx1ZX1gO1xuXHRcdFx0XHRcdGlmICghY29va2llc0FycmF5LmluY2x1ZGVzKHBhaXIpKSB7XG5cdFx0XHRcdFx0XHRjb29raWVzQXJyYXkucHVzaChwYWlyKTtcblx0XHRcdFx0XHR9XG5cdFx0XHRcdH1cblxuXHRcdFx0XHRpZiAoY29va2llc0FycmF5Lmxlbmd0aCkge1xuXHRcdFx0XHRcdHBhdGggPSBNZXRlb3IuYWJzb2x1dGVVcmwoJ19fX2Nvb2tpZV9fXy9zZXQnKTtcblx0XHRcdFx0XHRxdWVyeSA9IGA/X19fY29va2llc19fXz0ke2VuY29kZVVSSUNvbXBvbmVudChjb29raWVzQXJyYXkuam9pbignOyAnKSl9YDtcblx0XHRcdFx0fVxuXHRcdFx0fVxuXG5cdFx0XHRmZXRjaChgJHtwYXRofSR7cXVlcnl9YCwge1xuXHRcdFx0XHRjcmVkZW50aWFsczogJ2luY2x1ZGUnLFxuXHRcdFx0XHR0eXBlOiAnY29ycycsXG5cdFx0XHR9KVxuXHRcdFx0XHQudGhlbigocmVzcG9uc2UpID0+IHtcblx0XHRcdFx0XHRjYih2b2lkIDAsIHJlc3BvbnNlKTtcblx0XHRcdFx0fSlcblx0XHRcdFx0LmNhdGNoKGNiKTtcblx0XHR9IGVsc2Uge1xuXHRcdFx0Y2IobmV3IE1ldGVvci5FcnJvcig0MDAsIFwiQ2FuJ3Qgc2VuZCBjb29raWVzIG9uIHNlcnZlciB3aGVuIGBydW5PblNlcnZlcmAgaXMgZmFsc2UuXCIpKTtcblx0XHR9XG5cdFx0cmV0dXJuIHZvaWQgMDtcblx0fVxufVxuXG4vKipcbiAqIEBmdW5jdGlvblxuICogQGxvY3VzIFNlcnZlclxuICogQHN1bW1hcnkgTWlkZGxld2FyZSBoYW5kbGVyXG4gKiBAcHJpdmF0ZVxuICovXG5jb25zdCBfX21pZGRsZXdhcmVIYW5kbGVyID0gKHJlcXVlc3QsIHJlc3BvbnNlLCBvcHRzKSA9PiB7XG5cdGxldCBfY29va2llcyA9IHt9O1xuXHRpZiAob3B0cy5ydW5PblNlcnZlcikge1xuXHRcdGlmIChyZXF1ZXN0LmhlYWRlcnMgJiYgcmVxdWVzdC5oZWFkZXJzLmNvb2tpZSkge1xuXHRcdFx0X2Nvb2tpZXMgPSBwYXJzZShyZXF1ZXN0LmhlYWRlcnMuY29va2llKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gbmV3IF9fY29va2llcyh7XG5cdFx0XHRfY29va2llcyxcblx0XHRcdFRUTDogb3B0cy5UVEwsXG5cdFx0XHRydW5PblNlcnZlcjogb3B0cy5ydW5PblNlcnZlcixcblx0XHRcdHJlc3BvbnNlLFxuXHRcdFx0YWxsb3dRdWVyeVN0cmluZ0Nvb2tpZXM6IG9wdHMuYWxsb3dRdWVyeVN0cmluZ0Nvb2tpZXMsXG5cdFx0fSk7XG5cdH1cblxuXHR0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKDQwMCwgXCJDYW4ndCB1c2UgbWlkZGxld2FyZSB3aGVuIGBydW5PblNlcnZlcmAgaXMgZmFsc2UuXCIpO1xufTtcblxuLyoqXG4gKiBAbG9jdXMgQW55d2hlcmVcbiAqIEBjbGFzcyBDb29raWVzXG4gKiBAcGFyYW0gb3B0cyB7T2JqZWN0fVxuICogQHBhcmFtIG9wdHMuVFRMIHtOdW1iZXJ9IC0gRGVmYXVsdCBjb29raWVzIGV4cGlyYXRpb24gdGltZSAobWF4LWFnZSkgaW4gbWlsbGlzZWNvbmRzLCBieSBkZWZhdWx0IC0gc2Vzc2lvbiAoZmFsc2UpXG4gKiBAcGFyYW0gb3B0cy5hdXRvIHtCb29sZWFufSAtIFtTZXJ2ZXJdIEF1dG8tYmluZCBpbiBtaWRkbGV3YXJlIGFzIGByZXEuQ29va2llc2AsIGJ5IGRlZmF1bHQgYHRydWVgXG4gKiBAcGFyYW0gb3B0cy5oYW5kbGVyIHtGdW5jdGlvbn0gLSBbU2VydmVyXSBNaWRkbGV3YXJlIGhhbmRsZXJcbiAqIEBwYXJhbSBvcHRzLnJ1bk9uU2VydmVyIHtCb29sZWFufSAtIEV4cG9zZSBDb29raWVzIGNsYXNzIHRvIFNlcnZlclxuICogQHBhcmFtIG9wdHMuYWxsb3dRdWVyeVN0cmluZ0Nvb2tpZXMge0Jvb2xlYW59IC0gQWxsb3cgcGFzc2luZyBDb29raWVzIGluIGEgcXVlcnkgc3RyaW5nIChpbiBVUkwpLiBQcmltYXJ5IHNob3VsZCBiZSB1c2VkIG9ubHkgaW4gQ29yZG92YSBlbnZpcm9ubWVudFxuICogQHBhcmFtIG9wdHMuYWxsb3dlZENvcmRvdmFPcmlnaW5zIHtSZWdleHxCb29sZWFufSAtIFtTZXJ2ZXJdIEFsbG93IHNldHRpbmcgQ29va2llcyBmcm9tIHRoYXQgc3BlY2lmaWMgb3JpZ2luIHdoaWNoIGluIE1ldGVvci9Db3Jkb3ZhIGlzIGxvY2FsaG9zdDoxMlhYWCAoXmh0dHA6Ly9sb2NhbGhvc3Q6MTJbMC05XXszfSQpXG4gKiBAc3VtbWFyeSBNYWluIENvb2tpZSBjbGFzc1xuICovXG5jbGFzcyBDb29raWVzIGV4dGVuZHMgX19jb29raWVzIHtcblx0Y29uc3RydWN0b3Iob3B0cyA9IHt9KSB7XG5cdFx0b3B0cy5UVEwgPSBoZWxwZXJzLmlzTnVtYmVyKG9wdHMuVFRMKSA/IG9wdHMuVFRMIDogZmFsc2U7XG5cdFx0b3B0cy5ydW5PblNlcnZlciA9IG9wdHMucnVuT25TZXJ2ZXIgIT09IGZhbHNlID8gdHJ1ZSA6IGZhbHNlO1xuXHRcdG9wdHMuYWxsb3dRdWVyeVN0cmluZ0Nvb2tpZXMgPSBvcHRzLmFsbG93UXVlcnlTdHJpbmdDb29raWVzICE9PSB0cnVlID8gZmFsc2UgOiB0cnVlO1xuXG5cdFx0aWYgKE1ldGVvci5pc0NsaWVudCkge1xuXHRcdFx0b3B0cy5fY29va2llcyA9IGRvY3VtZW50LmNvb2tpZTtcblx0XHRcdHN1cGVyKG9wdHMpO1xuXHRcdH0gZWxzZSB7XG5cdFx0XHRvcHRzLl9jb29raWVzID0ge307XG5cdFx0XHRzdXBlcihvcHRzKTtcblx0XHRcdG9wdHMuYXV0byA9IG9wdHMuYXV0byAhPT0gZmFsc2UgPyB0cnVlIDogZmFsc2U7XG5cdFx0XHR0aGlzLm9wdHMgPSBvcHRzO1xuXHRcdFx0dGhpcy5oYW5kbGVyID0gaGVscGVycy5pc0Z1bmN0aW9uKG9wdHMuaGFuZGxlcikgPyBvcHRzLmhhbmRsZXIgOiBmYWxzZTtcblx0XHRcdHRoaXMub25Db29raWVzID0gaGVscGVycy5pc0Z1bmN0aW9uKG9wdHMub25Db29raWVzKSA/IG9wdHMub25Db29raWVzIDogZmFsc2U7XG5cblx0XHRcdGlmIChvcHRzLnJ1bk9uU2VydmVyICYmICFDb29raWVzLmlzTG9hZGVkT25TZXJ2ZXIpIHtcblx0XHRcdFx0Q29va2llcy5pc0xvYWRlZE9uU2VydmVyID0gdHJ1ZTtcblx0XHRcdFx0aWYgKG9wdHMuYXV0bykge1xuXHRcdFx0XHRcdFdlYkFwcC5jb25uZWN0SGFuZGxlcnMudXNlKChyZXEsIHJlcywgbmV4dCkgPT4ge1xuXHRcdFx0XHRcdFx0aWYgKHVybFJFLnRlc3QocmVxLl9wYXJzZWRVcmwucGF0aCkpIHtcblx0XHRcdFx0XHRcdFx0Y29uc3QgbWF0Y2hlZENvcmRvdmFPcmlnaW4gPVxuXHRcdFx0XHRcdFx0XHRcdCEhcmVxLmhlYWRlcnMub3JpZ2luICYmIHRoaXMuYWxsb3dlZENvcmRvdmFPcmlnaW5zICYmIHRoaXMuYWxsb3dlZENvcmRvdmFPcmlnaW5zLnRlc3QocmVxLmhlYWRlcnMub3JpZ2luKTtcblx0XHRcdFx0XHRcdFx0Y29uc3QgbWF0Y2hlZE9yaWdpbiA9IG1hdGNoZWRDb3Jkb3ZhT3JpZ2luIHx8ICghIXJlcS5oZWFkZXJzLm9yaWdpbiAmJiB0aGlzLm9yaWdpblJFLnRlc3QocmVxLmhlYWRlcnMub3JpZ2luKSk7XG5cblx0XHRcdFx0XHRcdFx0aWYgKG1hdGNoZWRPcmlnaW4pIHtcblx0XHRcdFx0XHRcdFx0XHRyZXMuc2V0SGVhZGVyKCdBY2Nlc3MtQ29udHJvbC1BbGxvdy1DcmVkZW50aWFscycsICd0cnVlJyk7XG5cdFx0XHRcdFx0XHRcdFx0cmVzLnNldEhlYWRlcignQWNjZXNzLUNvbnRyb2wtQWxsb3ctT3JpZ2luJywgcmVxLmhlYWRlcnMub3JpZ2luKTtcblx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdGNvbnN0IGNvb2tpZXNBcnJheSA9IFtdO1xuXHRcdFx0XHRcdFx0XHRsZXQgY29va2llc09iamVjdCA9IHt9O1xuXHRcdFx0XHRcdFx0XHRpZiAobWF0Y2hlZENvcmRvdmFPcmlnaW4gJiYgb3B0cy5hbGxvd1F1ZXJ5U3RyaW5nQ29va2llcyAmJiByZXEucXVlcnkuX19fY29va2llc19fXykge1xuXHRcdFx0XHRcdFx0XHRcdGNvb2tpZXNPYmplY3QgPSBwYXJzZShkZWNvZGVVUklDb21wb25lbnQocmVxLnF1ZXJ5Ll9fX2Nvb2tpZXNfX18pKTtcblx0XHRcdFx0XHRcdFx0fSBlbHNlIGlmIChyZXEuaGVhZGVycy5jb29raWUpIHtcblx0XHRcdFx0XHRcdFx0XHRjb29raWVzT2JqZWN0ID0gcGFyc2UocmVxLmhlYWRlcnMuY29va2llKTtcblx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdGNvbnN0IGNvb2tpZXNLZXlzID0gT2JqZWN0LmtleXMoY29va2llc09iamVjdCk7XG5cdFx0XHRcdFx0XHRcdGlmIChjb29raWVzS2V5cy5sZW5ndGgpIHtcblx0XHRcdFx0XHRcdFx0XHRmb3IgKGxldCBpID0gMDsgaSA8IGNvb2tpZXNLZXlzLmxlbmd0aDsgaSsrKSB7XG5cdFx0XHRcdFx0XHRcdFx0XHRjb25zdCB7IGNvb2tpZVN0cmluZyB9ID0gc2VyaWFsaXplKGNvb2tpZXNLZXlzW2ldLCBjb29raWVzT2JqZWN0W2Nvb2tpZXNLZXlzW2ldXSk7XG5cdFx0XHRcdFx0XHRcdFx0XHRpZiAoIWNvb2tpZXNBcnJheS5pbmNsdWRlcyhjb29raWVTdHJpbmcpKSB7XG5cdFx0XHRcdFx0XHRcdFx0XHRcdGNvb2tpZXNBcnJheS5wdXNoKGNvb2tpZVN0cmluZyk7XG5cdFx0XHRcdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdFx0aWYgKGNvb2tpZXNBcnJheS5sZW5ndGgpIHtcblx0XHRcdFx0XHRcdFx0XHRcdHJlcy5zZXRIZWFkZXIoJ1NldC1Db29raWUnLCBjb29raWVzQXJyYXkpO1xuXHRcdFx0XHRcdFx0XHRcdH1cblx0XHRcdFx0XHRcdFx0fVxuXG5cdFx0XHRcdFx0XHRcdGhlbHBlcnMuaXNGdW5jdGlvbih0aGlzLm9uQ29va2llcykgJiYgdGhpcy5vbkNvb2tpZXMoX19taWRkbGV3YXJlSGFuZGxlcihyZXEsIHJlcywgb3B0cykpO1xuXG5cdFx0XHRcdFx0XHRcdHJlcy53cml0ZUhlYWQoMjAwKTtcblx0XHRcdFx0XHRcdFx0cmVzLmVuZCgnJyk7XG5cdFx0XHRcdFx0XHR9IGVsc2Uge1xuXHRcdFx0XHRcdFx0XHRyZXEuQ29va2llcyA9IF9fbWlkZGxld2FyZUhhbmRsZXIocmVxLCByZXMsIG9wdHMpO1xuXHRcdFx0XHRcdFx0XHRoZWxwZXJzLmlzRnVuY3Rpb24odGhpcy5oYW5kbGVyKSAmJiB0aGlzLmhhbmRsZXIocmVxLkNvb2tpZXMpO1xuXHRcdFx0XHRcdFx0XHRuZXh0KCk7XG5cdFx0XHRcdFx0XHR9XG5cdFx0XHRcdFx0fSk7XG5cdFx0XHRcdH1cblx0XHRcdH1cblx0XHR9XG5cdH1cblxuXHQvKipcblx0ICogQGxvY3VzIFNlcnZlclxuXHQgKiBAbWVtYmVyT2YgQ29va2llc1xuXHQgKiBAbmFtZSBtaWRkbGV3YXJlXG5cdCAqIEBzdW1tYXJ5IEdldCBDb29raWVzIGluc3RhbmNlIGludG8gY2FsbGJhY2tcblx0ICogQHJldHVybnMge3ZvaWR9XG5cdCAqL1xuXHRtaWRkbGV3YXJlKCkge1xuXHRcdGlmICghTWV0ZW9yLmlzU2VydmVyKSB7XG5cdFx0XHR0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKDUwMCwgXCJbb3N0cmlvOmNvb2tpZXNdIENhbid0IHVzZSBgLm1pZGRsZXdhcmUoKWAgb24gQ2xpZW50LCBpdCdzIFNlcnZlciBvbmx5IVwiKTtcblx0XHR9XG5cblx0XHRyZXR1cm4gKHJlcSwgcmVzLCBuZXh0KSA9PiB7XG5cdFx0XHRoZWxwZXJzLmlzRnVuY3Rpb24odGhpcy5oYW5kbGVyKSAmJiB0aGlzLmhhbmRsZXIoX19taWRkbGV3YXJlSGFuZGxlcihyZXEsIHJlcywgdGhpcy5vcHRzKSk7XG5cdFx0XHRuZXh0KCk7XG5cdFx0fTtcblx0fVxufVxuXG5pZiAoTWV0ZW9yLmlzU2VydmVyKSB7XG5cdENvb2tpZXMuaXNMb2FkZWRPblNlcnZlciA9IGZhbHNlO1xufVxuXG4vKiBFeHBvcnQgdGhlIENvb2tpZXMgY2xhc3MgKi9cbmV4cG9ydCB7IENvb2tpZXMgfTtcbiJdfQ==
