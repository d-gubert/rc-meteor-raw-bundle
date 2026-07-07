Package["core-runtime"].queue("http",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var URL = Package.url.URL;
var URLSearchParams = Package.url.URLSearchParams;
var ECMAScript = Package.ecmascript.ECMAScript;
var fetch = Package.fetch.fetch;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

/* Package-scope variables */
var HTTP, HTTPInternals;

var require = meteorInstall({"node_modules":{"meteor":{"http":{"httpcall_server.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// packages/http/httpcall_server.js                                                                                  //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {"use strict"; try {module.export({HTTP:()=>HTTP});module.export({HTTPInternals:()=>HTTPInternals},true);let Util;module.link('util',{default(v){Util=v}},0);let fetch,Request;module.link('meteor/fetch',{fetch(v){fetch=v},Request(v){Request=v}},1);let URL,URLSearchParams;module.link('meteor/url',{URL(v){URL=v},URLSearchParams(v){URLSearchParams=v}},2);let HTTP,makeErrorByStatus,populateData;module.link('./httpcall_common.js',{HTTP(v){HTTP=v},makeErrorByStatus(v){makeErrorByStatus=v},populateData(v){populateData=v}},3);if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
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





const hasOwn = Object.prototype.hasOwnProperty;
/**
 * @deprecated
 */ const HTTPInternals = {};
// _call always runs asynchronously; HTTP.call, defined below,
// wraps _call and runs synchronously when no callback is provided.
function _call(method, url, options, callback) {
    ////////// Process arguments //////////
    if (!callback && typeof options === 'function') {
        // support (method, url, callback) argument list
        callback = options;
        options = null;
    }
    options = options || {};
    if (hasOwn.call(options, 'beforeSend')) {
        throw new Error('Option beforeSend not supported on server.');
    }
    method = (method || '').toUpperCase();
    if (!/^https?:\/\//.test(url)) {
        throw new Error('url must be absolute and start with http:// or https://');
    }
    const headers = {};
    let content = options.content;
    if (options.data) {
        content = JSON.stringify(options.data);
        headers['Content-Type'] = 'application/json';
    }
    let paramsForUrl;
    let paramsForBody;
    if (content || method === 'GET' || method === 'HEAD') {
        paramsForUrl = options.params;
    } else {
        paramsForBody = options.params;
    }
    const newUrl = URL._constructUrl(url, options.query, paramsForUrl);
    if (options.auth) {
        if (options.auth.indexOf(':') < 0) {
            throw new Error('auth option should be of the form "username:password"');
        }
        const base64 = Buffer.from(options.auth, 'ascii').toString('base64');
        headers['Authorization'] = `Basic ${base64}`;
    }
    if (paramsForBody) {
        const data = new URLSearchParams();
        Object.entries(paramsForBody).forEach(([key, value])=>{
            data.append(key, value);
        });
        content = data;
        headers['Content-Type'] = 'application/x-www-form-urlencoded';
    }
    if (options.headers) {
        Object.keys(options.headers).forEach(function(key) {
            headers[key] = options.headers[key];
        });
    }
    let caching;
    if (options.caching) {
    // TODO implement fetch-specific options
    }
    let corsMode;
    if (options.mode) {
    // TODO implement fetch-specific options
    }
    let credentials;
    // wrap callback to add a 'response' property on an error, in case
    // we have both (http 4xx/5xx error, which has a response payload)
    callback = function(cb) {
        let called = false;
        return function(error, response) {
            if (!called) {
                called = true;
                if (error && response) {
                    error.response = response;
                }
                cb(error, response);
            }
        };
    }(callback);
    // is false if false, otherwise always true
    const followRedirects = options.followRedirects === false ? 'manual' : 'follow';
    ////////// Kickoff! //////////
    const requestOptions = {
        method: method,
        caching: caching,
        mode: corsMode,
        jar: false,
        timeout: options.timeout,
        body: content,
        redirect: followRedirects,
        referrer: options.referrer,
        integrity: options.integrity,
        headers: headers
    };
    const request = new Request(newUrl, requestOptions);
    fetch(request).then((res)=>_async_to_generator(function*() {
            const content = yield res.text();
            const response = {};
            response.statusCode = res.status;
            response.content = '' + content;
            // fetch headers don't allow simple read using bracket notation
            // so we iterate their entries and assign them to a new Object
            response.headers = {};
            for (const entry of res.headers.entries()){
                const [key, val] = entry;
                response.headers[key] = val;
            }
            response.ok = res.ok;
            response.redirected = res.redirected;
            populateData(response);
            if (response.statusCode >= 400) {
                const error = makeErrorByStatus(response.statusCode, response.content);
                callback(error, response);
            } else {
                callback(undefined, response);
            }
        })()).catch((err)=>callback(err));
}
HTTP.call = function(...args) {
    const cb = args.pop();
    if (typeof cb === 'function') {
        return _call(...args, cb);
    }
    return Util.promisify(_call)(...args, cb);
};
//*/
__reifyAsyncResult__();} catch (_reifyError) { __reifyAsyncResult__(_reifyError); }}, { self: this, async: false });
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"httpcall_common.js":function module(require,exports){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// packages/http/httpcall_common.js                                                                                  //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
var MAX_LENGTH = 500; // if you change this, also change the appropriate test
var slice = Array.prototype.slice;
exports.makeErrorByStatus = function(statusCode, content) {
    var message = "failed [" + statusCode + "]";
    if (content) {
        var stringContent = typeof content == "string" ? content : content.toString();
        message += ' ' + truncate(stringContent.replace(/\n/g, ' '), MAX_LENGTH);
    }
    return new Error(message);
};
function truncate(str, length) {
    return str.length > length ? str.slice(0, length) + '...' : str;
}
// Fill in `response.data` if the content-type is JSON.
exports.populateData = function(response) {
    // Read Content-Type header, up to a ';' if there is one.
    // A typical header might be "application/json; charset=utf-8"
    // or just "application/json".
    var contentType = (response.headers['content-type'] || ';').split(';')[0];
    // Only try to parse data as JSON if server sets correct content type.
    if ([
        'application/json',
        'text/javascript',
        'application/javascript',
        'application/x-javascript'
    ].indexOf(contentType) >= 0) {
        try {
            response.data = JSON.parse(response.content);
        } catch (err) {
            response.data = null;
        }
    } else {
        response.data = null;
    }
};
var HTTP = exports.HTTP = {};
/**
 * @summary Send an HTTP `GET` request. Equivalent to calling [`HTTP.call`](#http_call) with "GET" as the first argument.
 * @param {String} url The URL to which the request should be sent.
 * @param {Object} [callOptions] Options passed on to [`HTTP.call`](#http_call).
 * @param {Function} [asyncCallback] Callback that is called when the request is completed. Required on the client.
 * @locus Anywhere
 * @deprecated
 */ HTTP.get = function() {
    return HTTP.call.apply(this, [
        "GET"
    ].concat(slice.call(arguments)));
};
/**
 * @summary Send an HTTP `POST` request. Equivalent to calling [`HTTP.call`](#http_call) with "POST" as the first argument.
 * @param {String} url The URL to which the request should be sent.
 * @param {Object} [callOptions] Options passed on to [`HTTP.call`](#http_call).
 * @param {Function} [asyncCallback] Callback that is called when the request is completed. Required on the client.
 * @locus Anywhere
 * @deprecated
 */ HTTP.post = function() {
    return HTTP.call.apply(this, [
        "POST"
    ].concat(slice.call(arguments)));
};
/**
 * @summary Send an HTTP `PUT` request. Equivalent to calling [`HTTP.call`](#http_call) with "PUT" as the first argument.
 * @param {String} url The URL to which the request should be sent.
 * @param {Object} [callOptions] Options passed on to [`HTTP.call`](#http_call).
 * @param {Function} [asyncCallback] Callback that is called when the request is completed. Required on the client.
 * @locus Anywhere
 * @deprecated
 */ HTTP.put = function() {
    return HTTP.call.apply(this, [
        "PUT"
    ].concat(slice.call(arguments)));
};
/**
 * @summary Send an HTTP `DELETE` request. Equivalent to calling [`HTTP.call`](#http_call) with "DELETE" as the first argument. (Named `del` to avoid conflict with the Javascript keyword `delete`)
 * @param {String} url The URL to which the request should be sent.
 * @param {Object} [callOptions] Options passed on to [`HTTP.call`](#http_call).
 * @param {Function} [asyncCallback] Callback that is called when the request is completed. Required on the client.
 * @locus Anywhere
 * @deprecated
 */ HTTP.del = function() {
    return HTTP.call.apply(this, [
        "DELETE"
    ].concat(slice.call(arguments)));
};
/**
 * @summary Send an HTTP `PATCH` request. Equivalent to calling [`HTTP.call`](#http_call) with "PATCH" as the first argument.
 * @param {String} url The URL to which the request should be sent.
 * @param {Object} [callOptions] Options passed on to [`HTTP.call`](#http_call).
 * @param {Function} [asyncCallback] Callback that is called when the request is completed. Required on the client.
 * @locus Anywhere
 * @deprecated
 */ HTTP.patch = function() {
    return HTTP.call.apply(this, [
        "PATCH"
    ].concat(slice.call(arguments)));
};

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
      HTTP: HTTP,
      HTTPInternals: HTTPInternals
    };},
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/http/httpcall_server.js"
  ],
  mainModulePath: "/node_modules/meteor/http/httpcall_server.js"
}});

//# sourceURL=meteor://💻app/packages/http.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvaHR0cC9odHRwY2FsbF9zZXJ2ZXIuanMiLCJtZXRlb3I6Ly/wn5K7YXBwL3BhY2thZ2VzL2h0dHAvaHR0cGNhbGxfY29tbW9uLmpzIl0sIm5hbWVzIjpbImhhc093biIsIk9iamVjdCIsInByb3RvdHlwZSIsImhhc093blByb3BlcnR5IiwiSFRUUEludGVybmFscyIsIl9jYWxsIiwibWV0aG9kIiwidXJsIiwib3B0aW9ucyIsImNhbGxiYWNrIiwiY2FsbCIsIkVycm9yIiwidG9VcHBlckNhc2UiLCJ0ZXN0IiwiaGVhZGVycyIsImNvbnRlbnQiLCJkYXRhIiwiSlNPTiIsInN0cmluZ2lmeSIsInBhcmFtc0ZvclVybCIsInBhcmFtc0ZvckJvZHkiLCJwYXJhbXMiLCJuZXdVcmwiLCJVUkwiLCJfY29uc3RydWN0VXJsIiwicXVlcnkiLCJhdXRoIiwiaW5kZXhPZiIsImJhc2U2NCIsIkJ1ZmZlciIsImZyb20iLCJ0b1N0cmluZyIsIlVSTFNlYXJjaFBhcmFtcyIsImVudHJpZXMiLCJmb3JFYWNoIiwia2V5IiwidmFsdWUiLCJhcHBlbmQiLCJrZXlzIiwiY2FjaGluZyIsImNvcnNNb2RlIiwibW9kZSIsImNyZWRlbnRpYWxzIiwiY2IiLCJjYWxsZWQiLCJlcnJvciIsInJlc3BvbnNlIiwiZm9sbG93UmVkaXJlY3RzIiwicmVxdWVzdE9wdGlvbnMiLCJqYXIiLCJ0aW1lb3V0IiwiYm9keSIsInJlZGlyZWN0IiwicmVmZXJyZXIiLCJpbnRlZ3JpdHkiLCJyZXF1ZXN0IiwiUmVxdWVzdCIsImZldGNoIiwidGhlbiIsInJlcyIsInRleHQiLCJzdGF0dXNDb2RlIiwic3RhdHVzIiwiZW50cnkiLCJ2YWwiLCJvayIsInJlZGlyZWN0ZWQiLCJwb3B1bGF0ZURhdGEiLCJtYWtlRXJyb3JCeVN0YXR1cyIsInVuZGVmaW5lZCIsImNhdGNoIiwiZXJyIiwiSFRUUCIsImFyZ3MiLCJwb3AiLCJVdGlsIiwicHJvbWlzaWZ5IiwiTUFYX0xFTkdUSCIsInNsaWNlIiwiQXJyYXkiLCJleHBvcnRzIiwibWVzc2FnZSIsInN0cmluZ0NvbnRlbnQiLCJ0cnVuY2F0ZSIsInJlcGxhY2UiLCJzdHIiLCJsZW5ndGgiLCJjb250ZW50VHlwZSIsInNwbGl0IiwicGFyc2UiLCJnZXQiLCJhcHBseSIsImNvbmNhdCIsImFyZ3VtZW50cyIsInBvc3QiLCJwdXQiLCJkZWwiLCJwYXRjaCJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUF3QjtBQUNzQjtBQUNJO0FBQzJCO0FBRTdEO0FBQ2hCLE1BQU1BLFNBQVNDLE9BQU9DLFNBQVMsQ0FBQ0MsY0FBYztBQUU5Qzs7Q0FFQyxHQUNELE9BQU8sTUFBTUMsWUFBbUI7QUFFaEMsOERBQThEO0FBQzlELG1FQUFtRTtBQUNuRSxTQUFTQyxNQUFPQyxNQUFNLEVBQUVDLEdBQUcsRUFBRUMsT0FBTyxFQUFFQyxRQUFRO0lBQzVDLHVDQUF1QztJQUV2QyxJQUFJLENBQUNBLFlBQVksT0FBT0QsWUFBWSxZQUFZO1FBQzlDLGdEQUFnRDtRQUNoREMsV0FBV0Q7UUFDWEEsVUFBVTtJQUNaO0lBRUFBLFVBQVVBLFdBQVcsQ0FBQztJQUV0QixJQUFJUixPQUFPVSxJQUFJLENBQUNGLFNBQVMsZUFBZTtRQUN0QyxNQUFNLElBQUlHLE1BQU07SUFDbEI7SUFFQUwsU0FBVUEsV0FBVSxFQUFDLEVBQUdNLFdBQVc7SUFFbkMsSUFBSSxDQUFDLGVBQWVDLElBQUksQ0FBQ04sTUFBTTtRQUM3QixNQUFNLElBQUlJLE1BQU07SUFDbEI7SUFFQSxNQUFNRyxVQUFVLENBQUM7SUFDakIsSUFBSUMsVUFBVVAsUUFBUU8sT0FBTztJQUU3QixJQUFJUCxRQUFRUSxJQUFJLEVBQUU7UUFDaEJELFVBQVVFLEtBQUtDLFNBQVMsQ0FBQ1YsUUFBUVEsSUFBSTtRQUNyQ0YsT0FBTyxDQUFDLGVBQWUsR0FBRztJQUM1QjtJQUVBLElBQUlLO0lBQ0osSUFBSUM7SUFFSixJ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QUFDLElBQUksRUFBRTtRQUFDO0tBQVMsQ0FBQ0MsTUFBTSxDQUFDZCxNQUFNcEUsSUFBSSxDQUFDbUY7QUFDNUQ7QUFFQTs7Ozs7OztDQU9DLEdBQ0RyQixLQUFLeUIsS0FBSyxHQUFHO0lBQ1gsT0FBT3pCLEtBQUs5RCxJQUFJLENBQUNpRixLQUFLLENBQUMsSUFBSSxFQUFFO1FBQUM7S0FBUSxDQUFDQyxNQUFNLENBQUNkLE1BQU1wRSxJQUFJLENBQUNtRjtBQUMzRCIsImZpbGUiOiIvcGFja2FnZXMvaHR0cC5qcyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCBVdGlsIGZyb20gJ3V0aWwnO1xuaW1wb3J0IHsgZmV0Y2gsIFJlcXVlc3QgfSBmcm9tICdtZXRlb3IvZmV0Y2gnO1xuaW1wb3J0IHsgVVJMLCBVUkxTZWFyY2hQYXJhbXMgfSBmcm9tICdtZXRlb3IvdXJsJztcbmltcG9ydCB7IEhUVFAsIG1ha2VFcnJvckJ5U3RhdHVzLCBwb3B1bGF0ZURhdGEgfSBmcm9tICcuL2h0dHBjYWxsX2NvbW1vbi5qcyc7XG5cbmV4cG9ydCB7IEhUVFAgfTtcbmNvbnN0IGhhc093biA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHk7XG5cbi8qKlxuICogQGRlcHJlY2F0ZWRcbiAqL1xuZXhwb3J0IGNvbnN0IEhUVFBJbnRlcm5hbHMgPSB7fTtcblxuLy8gX2NhbGwgYWx3YXlzIHJ1bnMgYXN5bmNocm9ub3VzbHk7IEhUVFAuY2FsbCwgZGVmaW5lZCBiZWxvdyxcbi8vIHdyYXBzIF9jYWxsIGFuZCBydW5zIHN5bmNocm9ub3VzbHkgd2hlbiBubyBjYWxsYmFjayBpcyBwcm92aWRlZC5cbmZ1bmN0aW9uIF9jYWxsIChtZXRob2QsIHVybCwgb3B0aW9ucywgY2FsbGJhY2spIHtcbiAgLy8vLy8vLy8vLyBQcm9jZXNzIGFyZ3VtZW50cyAvLy8vLy8vLy8vXG5cbiAgaWYgKCFjYWxsYmFjayAmJiB0eXBlb2Ygb3B0aW9ucyA9PT0gJ2Z1bmN0aW9uJykge1xuICAgIC8vIHN1cHBvcnQgKG1ldGhvZCwgdXJsLCBjYWxsYmFjaykgYXJndW1lbnQgbGlzdFxuICAgIGNhbGxiYWNrID0gb3B0aW9ucztcbiAgICBvcHRpb25zID0gbnVsbDtcbiAgfVxuXG4gIG9wdGlvbnMgPSBvcHRpb25zIHx8IHt9O1xuXG4gIGlmIChoYXNPd24uY2FsbChvcHRpb25zLCAnYmVmb3JlU2VuZCcpKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKCdPcHRpb24gYmVmb3JlU2VuZCBub3Qgc3VwcG9ydGVkIG9uIHNlcnZlci4nKTtcbiAgfVxuXG4gIG1ldGhvZCA9IChtZXRob2QgfHwgJycpLnRvVXBwZXJDYXNlKCk7XG5cbiAgaWYgKCEvXmh0dHBzPzpcXC9cXC8vLnRlc3QodXJsKSkge1xuICAgIHRocm93IG5ldyBFcnJvcigndXJsIG11c3QgYmUgYWJzb2x1dGUgYW5kIHN0YXJ0IHdpdGggaHR0cDovLyBvciBodHRwczovLycpO1xuICB9XG5cbiAgY29uc3QgaGVhZGVycyA9IHt9O1xuICBsZXQgY29udGVudCA9IG9wdGlvbnMuY29udGVudDtcblxuICBpZiAob3B0aW9ucy5kYXRhKSB7XG4gICAgY29udGVudCA9IEpTT04uc3RyaW5naWZ5KG9wdGlvbnMuZGF0YSk7XG4gICAgaGVhZGVyc1snQ29udGVudC1UeXBlJ10gPSAnYXBwbGljYXRpb24vanNvbic7XG4gIH1cblxuICBsZXQgcGFyYW1zRm9yVXJsO1xuICBsZXQgcGFyYW1zRm9yQm9keTtcblxuICBpZiAoY29udGVudCB8fCBtZXRob2QgPT09ICdHRVQnIHx8IG1ldGhvZCA9PT0gJ0hFQUQnKSB7XG4gICAgcGFyYW1zRm9yVXJsID0gb3B0aW9ucy5wYXJhbXM7XG4gIH1cbiAgZWxzZSB7XG4gICAgcGFyYW1zRm9yQm9keSA9IG9wdGlvbnMucGFyYW1zO1xuICB9XG5cbiAgY29uc3QgbmV3VXJsID0gVVJMLl9jb25zdHJ1Y3RVcmwodXJsLCBvcHRpb25zLnF1ZXJ5LCBwYXJhbXNGb3JVcmwpO1xuXG4gIGlmIChvcHRpb25zLmF1dGgpIHtcbiAgICBpZiAob3B0aW9ucy5hdXRoLmluZGV4T2YoJzonKSA8IDApIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignYXV0aCBvcHRpb24gc2hvdWxkIGJlIG9mIHRoZSBmb3JtIFwidXNlcm5hbWU6cGFzc3dvcmRcIicpO1xuICAgIH1cblxuICAgIGNvbnN0IGJhc2U2NCA9IEJ1ZmZlci5mcm9tKG9wdGlvbnMuYXV0aCwgJ2FzY2lpJykudG9TdHJpbmcoJ2Jhc2U2NCcpO1xuICAgIGhlYWRlcnNbJ0F1dGhvcml6YXRpb24nXSA9IGBCYXNpYyAke2Jhc2U2NH1gO1xuICB9XG5cbiAgaWYgKHBhcmFtc0ZvckJvZHkpIHtcbiAgICBjb25zdCBkYXRhID0gbmV3IFVSTFNlYXJjaFBhcmFtcygpO1xuICAgIE9iamVjdC5lbnRyaWVzKHBhcmFtc0ZvckJvZHkpLmZvckVhY2goKFtrZXksIHZhbHVlXSkgPT4ge1xuICAgICAgZGF0YS5hcHBlbmQoa2V5LCB2YWx1ZSk7XG4gICAgfSk7XG4gICAgY29udGVudCA9IGRhdGE7XG4gICAgaGVhZGVyc1snQ29udGVudC1UeXBlJ10gPSAnYXBwbGljYXRpb24veC13d3ctZm9ybS11cmxlbmNvZGVkJztcbiAgfVxuXG4gIGlmIChvcHRpb25zLmhlYWRlcnMpIHtcbiAgICBPYmplY3Qua2V5cyhvcHRpb25zLmhlYWRlcnMpLmZvckVhY2goZnVuY3Rpb24gKGtleSkge1xuICAgICAgaGVhZGVyc1trZXldID0gb3B0aW9ucy5oZWFkZXJzW2tleV07XG4gICAgfSk7XG4gIH1cblxuICBsZXQgY2FjaGluZztcbiAgaWYgKG9wdGlvbnMuY2FjaGluZykge1xuICAgIC8vIFRPRE8gaW1wbGVtZW50IGZldGNoLXNwZWNpZmljIG9wdGlvbnNcbiAgfVxuXG4gIGxldCBjb3JzTW9kZTtcbiAgaWYgKG9wdGlvbnMubW9kZSkge1xuICAgIC8vIFRPRE8gaW1wbGVtZW50IGZldGNoLXNwZWNpZmljIG9wdGlvbnNcbiAgfVxuXG4gIGxldCBjcmVkZW50aWFscztcblxuICAvLyB3cmFwIGNhbGxiYWNrIHRvIGFkZCBhICdyZXNwb25zZScgcHJvcGVydHkgb24gYW4gZXJyb3IsIGluIGNhc2VcbiAgLy8gd2UgaGF2ZSBib3RoIChodHRwIDR4eC81eHggZXJyb3IsIHdoaWNoIGhhcyBhIHJlc3BvbnNlIHBheWxvYWQpXG4gIGNhbGxiYWNrID0gKGZ1bmN0aW9uIChjYikge1xuICAgIGxldCBjYWxsZWQgPSBmYWxzZTtcbiAgICByZXR1cm4gZnVuY3Rpb24gKGVycm9yLCByZXNwb25zZSkge1xuICAgICAgaWYgKCFjYWxsZWQpIHtcbiAgICAgICAgY2FsbGVkID0gdHJ1ZTtcbiAgICAgICAgaWYgKGVycm9yICYmIHJlc3BvbnNlKSB7XG4gICAgICAgICAgZXJyb3IucmVzcG9uc2UgPSByZXNwb25zZTtcbiAgICAgICAgfVxuICAgICAgICBjYihlcnJvciwgcmVzcG9uc2UpO1xuICAgICAgfVxuICAgIH1cbiAgfSkoY2FsbGJhY2spO1xuXG4gIC8vIGlzIGZhbHNlIGlmIGZhbHNlLCBvdGhlcndpc2UgYWx3YXlzIHRydWVcbiAgY29uc3QgZm9sbG93UmVkaXJlY3RzID0gb3B0aW9ucy5mb2xsb3dSZWRpcmVjdHMgPT09IGZhbHNlXG4gICAgPyAnbWFudWFsJ1xuICAgIDogJ2ZvbGxvdyc7XG5cbiAgLy8vLy8vLy8vLyBLaWNrb2ZmISAvLy8vLy8vLy8vXG5cbiAgY29uc3QgcmVxdWVzdE9wdGlvbnMgPSB7XG4gICAgbWV0aG9kOiBtZXRob2QsXG4gICAgY2FjaGluZzogY2FjaGluZyxcbiAgICBtb2RlOiBjb3JzTW9kZSxcblxuICAgIGphcjogZmFsc2UsXG4gICAgdGltZW91dDogb3B0aW9ucy50aW1lb3V0LFxuICAgIGJvZHk6IGNvbnRlbnQsXG4gICAgcmVkaXJlY3Q6IGZvbGxvd1JlZGlyZWN0cyxcbiAgICByZWZlcnJlcjogb3B0aW9ucy5yZWZlcnJlcixcbiAgICBpbnRlZ3JpdHk6IG9wdGlvbnMuaW50ZWdyaXR5LFxuICAgIGhlYWRlcnM6IGhlYWRlcnNcbiAgfTtcblxuICBjb25zdCByZXF1ZXN0ID0gbmV3IFJlcXVlc3QobmV3VXJsLCByZXF1ZXN0T3B0aW9ucyk7XG5cbiAgZmV0Y2gocmVxdWVzdClcbiAgICAudGhlbihhc3luYyByZXMgPT4ge1xuICAgICAgY29uc3QgY29udGVudCA9IGF3YWl0IHJlcy50ZXh0KCk7XG4gICAgICBjb25zdCByZXNwb25zZSA9IHt9O1xuICAgICAgcmVzcG9uc2Uuc3RhdHVzQ29kZSA9IHJlcy5zdGF0dXM7XG4gICAgICByZXNwb25zZS5jb250ZW50ID0gJycgKyBjb250ZW50O1xuXG4gICAgICAvLyBmZXRjaCBoZWFkZXJzIGRvbid0IGFsbG93IHNpbXBsZSByZWFkIHVzaW5nIGJyYWNrZXQgbm90YXRpb25cbiAgICAgIC8vIHNvIHdlIGl0ZXJhdGUgdGhlaXIgZW50cmllcyBhbmQgYXNzaWduIHRoZW0gdG8gYSBuZXcgT2JqZWN0XG4gICAgICByZXNwb25zZS5oZWFkZXJzID0ge307XG4gICAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIHJlcy5oZWFkZXJzLmVudHJpZXMoKSkge1xuICAgICAgICBjb25zdCBba2V5LCB2YWxdID0gZW50cnk7XG4gICAgICAgIHJlc3BvbnNlLmhlYWRlcnNba2V5XSA9IHZhbDtcbiAgICAgIH1cblxuICAgICAgcmVzcG9uc2Uub2sgPSByZXMub2s7XG4gICAgICByZXNwb25zZS5yZWRpcmVjdGVkID0gcmVzLnJlZGlyZWN0ZWQ7XG5cbiAgICAgIHBvcHVsYXRlRGF0YShyZXNwb25zZSk7XG5cbiAgICAgIGlmIChyZXNwb25zZS5zdGF0dXNDb2RlID49IDQwMCkge1xuICAgICAgICBjb25zdCBlcnJvciA9IG1ha2VFcnJvckJ5U3RhdHVzKFxuICAgICAgICAgIHJlc3BvbnNlLnN0YXR1c0NvZGUsXG4gICAgICAgICAgcmVzcG9uc2UuY29udGVudFxuICAgICAgICApO1xuICAgICAgICBjYWxsYmFjayhlcnJvciwgcmVzcG9uc2UpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY2FsbGJhY2sodW5kZWZpbmVkLCByZXNwb25zZSk7XG4gICAgICB9XG4gICAgfSlcbiAgICAuY2F0Y2goZXJyID0+IGNhbGxiYWNrKGVycikpO1xufVxuXG5IVFRQLmNhbGwgPSBmdW5jdGlvbiguLi5hcmdzKSB7XG4gIGNvbnN0IGNiID0gYXJncy5wb3AoKTtcbiAgaWYgKHR5cGVvZiBjYiA9PT0gJ2Z1bmN0aW9uJykge1xuICAgIHJldHVybiBfY2FsbCguLi5hcmdzLCBjYik7XG4gIH1cbiAgcmV0dXJuIFV0aWwucHJvbWlzaWZ5KF9jYWxsKSguLi5hcmdzLCBjYik7XG59XG4iLCJ2YXIgTUFYX0xFTkdUSCA9IDUwMDsgLy8gaWYgeW91IGNoYW5nZSB0aGlzLCBhbHNvIGNoYW5nZSB0aGUgYXBwcm9wcmlhdGUgdGVzdFxudmFyIHNsaWNlID0gQXJyYXkucHJvdG90eXBlLnNsaWNlO1xuXG5leHBvcnRzLm1ha2VFcnJvckJ5U3RhdHVzID0gZnVuY3Rpb24oc3RhdHVzQ29kZSwgY29udGVudCkge1xuICB2YXIgbWVzc2FnZSA9IFwiZmFpbGVkIFtcIiArIHN0YXR1c0NvZGUgKyBcIl1cIjtcblxuICBpZiAoY29udGVudCkge1xuICAgIHZhciBzdHJpbmdDb250ZW50ID0gdHlwZW9mIGNvbnRlbnQgPT0gXCJzdHJpbmdcIiA/XG4gICAgICBjb250ZW50IDogY29udGVudC50b1N0cmluZygpO1xuXG4gICAgbWVzc2FnZSArPSAnICcgKyB0cnVuY2F0ZShzdHJpbmdDb250ZW50LnJlcGxhY2UoL1xcbi9nLCAnICcpLCBNQVhfTEVOR1RIKTtcbiAgfVxuXG4gIHJldHVybiBuZXcgRXJyb3IobWVzc2FnZSk7XG59O1xuXG5mdW5jdGlvbiB0cnVuY2F0ZShzdHIsIGxlbmd0aCkge1xuICByZXR1cm4gc3RyLmxlbmd0aCA+IGxlbmd0aCA/IHN0ci5zbGljZSgwLCBsZW5ndGgpICsgJy4uLicgOiBzdHI7XG59XG5cbi8vIEZpbGwgaW4gYHJlc3BvbnNlLmRhdGFgIGlmIHRoZSBjb250ZW50LXR5cGUgaXMgSlNPTi5cbmV4cG9ydHMucG9wdWxhdGVEYXRhID0gZnVuY3Rpb24ocmVzcG9uc2UpIHtcbiAgLy8gUmVhZCBDb250ZW50LVR5cGUgaGVhZGVyLCB1cCB0byBhICc7JyBpZiB0aGVyZSBpcyBvbmUuXG4gIC8vIEEgdHlwaWNhbCBoZWFkZXIgbWlnaHQgYmUgXCJhcHBsaWNhdGlvbi9qc29uOyBjaGFyc2V0PXV0Zi04XCJcbiAgLy8gb3IganVzdCBcImFwcGxpY2F0aW9uL2pzb25cIi5cbiAgdmFyIGNvbnRlbnRUeXBlID0gKHJlc3BvbnNlLmhlYWRlcnNbJ2NvbnRlbnQtdHlwZSddIHx8ICc7Jykuc3BsaXQoJzsnKVswXTtcblxuICAvLyBPbmx5IHRyeSB0byBwYXJzZSBkYXRhIGFzIEpTT04gaWYgc2VydmVyIHNldHMgY29ycmVjdCBjb250ZW50IHR5cGUuXG4gIGlmIChbJ2FwcGxpY2F0aW9uL2pzb24nLFxuICAgICAgICd0ZXh0L2phdmFzY3JpcHQnLFxuICAgICAgICdhcHBsaWNhdGlvbi9qYXZhc2NyaXB0JyxcbiAgICAgICAnYXBwbGljYXRpb24veC1qYXZhc2NyaXB0JyxcbiAgICAgIF0uaW5kZXhPZihjb250ZW50VHlwZSkgPj0gMCkge1xuICAgIHRyeSB7XG4gICAgICByZXNwb25zZS5kYXRhID0gSlNPTi5wYXJzZShyZXNwb25zZS5jb250ZW50KTtcbiAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgIHJlc3BvbnNlLmRhdGEgPSBudWxsO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICByZXNwb25zZS5kYXRhID0gbnVsbDtcbiAgfVxufTtcblxudmFyIEhUVFAgPSBleHBvcnRzLkhUVFAgPSB7fTtcblxuLyoqXG4gKiBAc3VtbWFyeSBTZW5kIGFuIEhUVFAgYEdFVGAgcmVxdWVzdC4gRXF1aXZhbGVudCB0byBjYWxsaW5nIFtgSFRUUC5jYWxsYF0oI2h0dHBfY2FsbCkgd2l0aCBcIkdFVFwiIGFzIHRoZSBmaXJzdCBhcmd1bWVudC5cbiAqIEBwYXJhbSB7U3RyaW5nfSB1cmwgVGhlIFVSTCB0byB3aGljaCB0aGUgcmVxdWVzdCBzaG91bGQgYmUgc2VudC5cbiAqIEBwYXJhbSB7T2JqZWN0fSBbY2FsbE9wdGlvbnNdIE9wdGlvbnMgcGFzc2VkIG9uIHRvIFtgSFRUUC5jYWxsYF0oI2h0dHBfY2FsbCkuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBbYXN5bmNDYWxsYmFja10gQ2FsbGJhY2sgdGhhdCBpcyBjYWxsZWQgd2hlbiB0aGUgcmVxdWVzdCBpcyBjb21wbGV0ZWQuIFJlcXVpcmVkIG9uIHRoZSBjbGllbnQuXG4gKiBAbG9jdXMgQW55d2hlcmVcbiAqIEBkZXByZWNhdGVkXG4gKi9cbkhUVFAuZ2V0ID0gZnVuY3Rpb24gKC8qIHZhcmFyZ3MgKi8pIHtcbiAgcmV0dXJuIEhUVFAuY2FsbC5hcHBseSh0aGlzLCBbXCJHRVRcIl0uY29uY2F0KHNsaWNlLmNhbGwoYXJndW1lbnRzKSkpO1xufTtcblxuLyoqXG4gKiBAc3VtbWFyeSBTZW5kIGFuIEhUVFAgYFBPU1RgIHJlcXVlc3QuIEVxdWl2YWxlbnQgdG8gY2FsbGluZyBbYEhUVFAuY2FsbGBdKCNodHRwX2NhbGwpIHdpdGggXCJQT1NUXCIgYXMgdGhlIGZpcnN0IGFyZ3VtZW50LlxuICogQHBhcmFtIHtTdHJpbmd9IHVybCBUaGUgVVJMIHRvIHdoaWNoIHRoZSByZXF1ZXN0IHNob3VsZCBiZSBzZW50LlxuICogQHBhcmFtIHtPYmplY3R9IFtjYWxsT3B0aW9uc10gT3B0aW9ucyBwYXNzZWQgb24gdG8gW2BIVFRQLmNhbGxgXSgjaHR0cF9jYWxsKS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IFthc3luY0NhbGxiYWNrXSBDYWxsYmFjayB0aGF0IGlzIGNhbGxlZCB3aGVuIHRoZSByZXF1ZXN0IGlzIGNvbXBsZXRlZC4gUmVxdWlyZWQgb24gdGhlIGNsaWVudC5cbiAqIEBsb2N1cyBBbnl3aGVyZVxuICogQGRlcHJlY2F0ZWRcbiAqL1xuSFRUUC5wb3N0ID0gZnVuY3Rpb24gKC8qIHZhcmFyZ3MgKi8pIHtcbiAgcmV0dXJuIEhUVFAuY2FsbC5hcHBseSh0aGlzLCBbXCJQT1NUXCJdLmNvbmNhdChzbGljZS5jYWxsKGFyZ3VtZW50cykpKTtcbn07XG5cbi8qKlxuICogQHN1bW1hcnkgU2VuZCBhbiBIVFRQIGBQVVRgIHJlcXVlc3QuIEVxdWl2YWxlbnQgdG8gY2FsbGluZyBbYEhUVFAuY2FsbGBdKCNodHRwX2NhbGwpIHdpdGggXCJQVVRcIiBhcyB0aGUgZmlyc3QgYXJndW1lbnQuXG4gKiBAcGFyYW0ge1N0cmluZ30gdXJsIFRoZSBVUkwgdG8gd2hpY2ggdGhlIHJlcXVlc3Qgc2hvdWxkIGJlIHNlbnQuXG4gKiBAcGFyYW0ge09iamVjdH0gW2NhbGxPcHRpb25zXSBPcHRpb25zIHBhc3NlZCBvbiB0byBbYEhUVFAuY2FsbGBdKCNodHRwX2NhbGwpLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gW2FzeW5jQ2FsbGJhY2tdIENhbGxiYWNrIHRoYXQgaXMgY2FsbGVkIHdoZW4gdGhlIHJlcXVlc3QgaXMgY29tcGxldGVkLiBSZXF1aXJlZCBvbiB0aGUgY2xpZW50LlxuICogQGxvY3VzIEFueXdoZXJlXG4gKiBAZGVwcmVjYXRlZFxuICovXG5IVFRQLnB1dCA9IGZ1bmN0aW9uICgvKiB2YXJhcmdzICovKSB7XG4gIHJldHVybiBIVFRQLmNhbGwuYXBwbHkodGhpcywgW1wiUFVUXCJdLmNvbmNhdChzbGljZS5jYWxsKGFyZ3VtZW50cykpKTtcbn07XG5cbi8qKlxuICogQHN1bW1hcnkgU2VuZCBhbiBIVFRQIGBERUxFVEVgIHJlcXVlc3QuIEVxdWl2YWxlbnQgdG8gY2FsbGluZyBbYEhUVFAuY2FsbGBdKCNodHRwX2NhbGwpIHdpdGggXCJERUxFVEVcIiBhcyB0aGUgZmlyc3QgYXJndW1lbnQuIChOYW1lZCBgZGVsYCB0byBhdm9pZCBjb25mbGljdCB3aXRoIHRoZSBKYXZhc2NyaXB0IGtleXdvcmQgYGRlbGV0ZWApXG4gKiBAcGFyYW0ge1N0cmluZ30gdXJsIFRoZSBVUkwgdG8gd2hpY2ggdGhlIHJlcXVlc3Qgc2hvdWxkIGJlIHNlbnQuXG4gKiBAcGFyYW0ge09iamVjdH0gW2NhbGxPcHRpb25zXSBPcHRpb25zIHBhc3NlZCBvbiB0byBbYEhUVFAuY2FsbGBdKCNodHRwX2NhbGwpLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gW2FzeW5jQ2FsbGJhY2tdIENhbGxiYWNrIHRoYXQgaXMgY2FsbGVkIHdoZW4gdGhlIHJlcXVlc3QgaXMgY29tcGxldGVkLiBSZXF1aXJlZCBvbiB0aGUgY2xpZW50LlxuICogQGxvY3VzIEFueXdoZXJlXG4gKiBAZGVwcmVjYXRlZFxuICovXG5IVFRQLmRlbCA9IGZ1bmN0aW9uICgvKiB2YXJhcmdzICovKSB7XG4gIHJldHVybiBIVFRQLmNhbGwuYXBwbHkodGhpcywgW1wiREVMRVRFXCJdLmNvbmNhdChzbGljZS5jYWxsKGFyZ3VtZW50cykpKTtcbn07XG5cbi8qKlxuICogQHN1bW1hcnkgU2VuZCBhbiBIVFRQIGBQQVRDSGAgcmVxdWVzdC4gRXF1aXZhbGVudCB0byBjYWxsaW5nIFtgSFRUUC5jYWxsYF0oI2h0dHBfY2FsbCkgd2l0aCBcIlBBVENIXCIgYXMgdGhlIGZpcnN0IGFyZ3VtZW50LlxuICogQHBhcmFtIHtTdHJpbmd9IHVybCBUaGUgVVJMIHRvIHdoaWNoIHRoZSByZXF1ZXN0IHNob3VsZCBiZSBzZW50LlxuICogQHBhcmFtIHtPYmplY3R9IFtjYWxsT3B0aW9uc10gT3B0aW9ucyBwYXNzZWQgb24gdG8gW2BIVFRQLmNhbGxgXSgjaHR0cF9jYWxsKS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IFthc3luY0NhbGxiYWNrXSBDYWxsYmFjayB0aGF0IGlzIGNhbGxlZCB3aGVuIHRoZSByZXF1ZXN0IGlzIGNvbXBsZXRlZC4gUmVxdWlyZWQgb24gdGhlIGNsaWVudC5cbiAqIEBsb2N1cyBBbnl3aGVyZVxuICogQGRlcHJlY2F0ZWRcbiAqL1xuSFRUUC5wYXRjaCA9IGZ1bmN0aW9uICgvKiB2YXJhcmdzICovKSB7XG4gIHJldHVybiBIVFRQLmNhbGwuYXBwbHkodGhpcywgW1wiUEFUQ0hcIl0uY29uY2F0KHNsaWNlLmNhbGwoYXJndW1lbnRzKSkpO1xufTtcbiJdfQ==
