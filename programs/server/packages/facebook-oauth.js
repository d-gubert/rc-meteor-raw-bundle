Package["core-runtime"].queue("facebook-oauth",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var ECMAScript = Package.ecmascript.ECMAScript;
var OAuth = Package.oauth.OAuth;
var ServiceConfiguration = Package['service-configuration'].ServiceConfiguration;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

/* Package-scope variables */
var Facebook;

var require = meteorInstall({"node_modules":{"meteor":{"facebook-oauth":{"facebook_server.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// packages/facebook-oauth/facebook_server.js                                                                        //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {"use strict"; try {let crypto;module.link('crypto',{default(v){crypto=v}},0);let Accounts;module.link('meteor/accounts-base',{Accounts(v){Accounts=v}},1);if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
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
var _Meteor_settings_public_packages_facebookoauth, _Meteor_settings_public_packages, _Meteor_settings_public, _Meteor_settings;
Facebook = {};


const API_VERSION = ((_Meteor_settings = Meteor.settings) === null || _Meteor_settings === void 0 ? void 0 : (_Meteor_settings_public = _Meteor_settings.public) === null || _Meteor_settings_public === void 0 ? void 0 : (_Meteor_settings_public_packages = _Meteor_settings_public.packages) === null || _Meteor_settings_public_packages === void 0 ? void 0 : (_Meteor_settings_public_packages_facebookoauth = _Meteor_settings_public_packages['facebook-oauth']) === null || _Meteor_settings_public_packages_facebookoauth === void 0 ? void 0 : _Meteor_settings_public_packages_facebookoauth.apiVersion) || '22.0';
Facebook.handleAuthFromAccessToken = (accessToken, expiresAt)=>_async_to_generator(function*() {
        // include basic fields from facebook
        // https://developers.facebook.com/docs/facebook-login/permissions/
        const whitelisted = [
            'id',
            'email',
            'name',
            'first_name',
            'last_name',
            'middle_name',
            'name_format',
            'picture',
            'short_name'
        ];
        const identity = yield getIdentity(accessToken, whitelisted);
        const fields = {};
        whitelisted.forEach((field)=>fields[field] = identity[field]);
        const serviceData = _object_spread({
            accessToken,
            expiresAt
        }, fields);
        return {
            serviceData,
            options: {
                profile: {
                    name: identity.name
                }
            }
        };
    })();
Accounts.registerLoginHandler((request)=>_async_to_generator(function*() {
        if (request.facebookSignIn !== true) {
            return;
        }
        const facebookData = yield Facebook.handleAuthFromAccessToken(request.accessToken, +new Date + 1000 * request.expirationTime);
        if (!facebookData) return;
        return Accounts.updateOrCreateUserFromExternalService('facebook', facebookData.serviceData, facebookData.options);
    })());
OAuth.registerService('facebook', 2, null, (query)=>_async_to_generator(function*() {
        const response = yield getTokenResponse(query);
        const { accessToken } = response;
        const { expiresIn } = response;
        return Facebook.handleAuthFromAccessToken(accessToken, +new Date + 1000 * expiresIn);
    })());
function getAbsoluteUrlOptions(query) {
    var _Meteor_settings_packages_facebookoauth, _Meteor_settings_packages, _Meteor_settings;
    const overrideRootUrlFromStateRedirectUrl = (_Meteor_settings = Meteor.settings) === null || _Meteor_settings === void 0 ? void 0 : (_Meteor_settings_packages = _Meteor_settings.packages) === null || _Meteor_settings_packages === void 0 ? void 0 : (_Meteor_settings_packages_facebookoauth = _Meteor_settings_packages['facebook-oauth']) === null || _Meteor_settings_packages_facebookoauth === void 0 ? void 0 : _Meteor_settings_packages_facebookoauth.overrideRootUrlFromStateRedirectUrl;
    if (!overrideRootUrlFromStateRedirectUrl) {
        return undefined;
    }
    try {
        const state = OAuth._stateFromQuery(query) || {};
        const redirectUrl = new URL(state.redirectUrl);
        return {
            rootUrl: redirectUrl.origin
        };
    } catch (e) {
        console.error(`Failed to complete OAuth handshake with Facebook because it was not able to obtain the redirect url from the state and you are using overrideRootUrlFromStateRedirectUrl.`, e);
        return undefined;
    }
}
/**
 * @typedef {Object} UserAccessToken
 * @property {string} accessToken - User access Token
 * @property {number} expiresIn - lifetime of token in seconds
 */ /**
 * @async
 * @function getTokenResponse
 * @param {Object} query - An object with the code.
 * @returns {Promise<UserAccessToken>} - Promise with an Object containing the accessToken and expiresIn (lifetime of token in seconds)
 */ const getTokenResponse = (query)=>_async_to_generator(function*() {
        const config = yield ServiceConfiguration.configurations.findOneAsync({
            service: 'facebook'
        });
        if (!config) throw new ServiceConfiguration.ConfigError();
        const absoluteUrlOptions = getAbsoluteUrlOptions(query);
        const redirectUri = OAuth._redirectUri('facebook', config, undefined, absoluteUrlOptions);
        return OAuth._fetch(`https://graph.facebook.com/v${API_VERSION}/oauth/access_token`, 'GET', {
            queryParams: {
                client_id: config.appId,
                redirect_uri: redirectUri,
                client_secret: OAuth.openSecret(config.secret),
                code: query.code
            }
        }).then((res)=>res.json()).then((data)=>{
            const fbAccessToken = data.access_token;
            const fbExpires = data.expires_in;
            if (!fbAccessToken) {
                throw new Error("Failed to complete OAuth handshake with facebook " + `-- can't find access token in HTTP response. ${data}`);
            }
            return {
                accessToken: fbAccessToken,
                expiresIn: fbExpires
            };
        }).catch((err)=>{
            throw Object.assign(new Error(`Failed to complete OAuth handshake with Facebook. ${err.message}`), {
                response: err.response
            });
        });
    })();
const getIdentity = (accessToken, fields)=>_async_to_generator(function*() {
        const config = yield ServiceConfiguration.configurations.findOneAsync({
            service: 'facebook'
        });
        if (!config) throw new ServiceConfiguration.ConfigError();
        // Generate app secret proof that is a sha256 hash of the app access token, with the app secret as the key
        // https://developers.facebook.com/docs/graph-api/securing-requests#appsecret_proof
        const hmac = crypto.createHmac('sha256', OAuth.openSecret(config.secret));
        hmac.update(accessToken);
        return OAuth._fetch(`https://graph.facebook.com/v${API_VERSION}/me`, 'GET', {
            queryParams: {
                access_token: accessToken,
                appsecret_proof: hmac.digest('hex'),
                fields: fields.join(',')
            }
        }).then((res)=>res.json()).catch((err)=>{
            throw Object.assign(new Error(`Failed to fetch identity from Facebook. ${err.message}`), {
                response: err.response
            });
        });
    })();
Facebook.retrieveCredential = (credentialToken, credentialSecret)=>OAuth.retrieveCredential(credentialToken, credentialSecret);
//*/
__reifyAsyncResult__();} catch (_reifyError) { __reifyAsyncResult__(_reifyError); }}, { self: this, async: false });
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
      Facebook: Facebook
    };},
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/facebook-oauth/facebook_server.js"
  ]
}});

//# sourceURL=meteor://💻app/packages/facebook-oauth.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvZmFjZWJvb2stb2F1dGgvZmFjZWJvb2tfc2VydmVyLmpzIl0sIm5hbWVzIjpbIk1ldGVvciIsIkZhY2Vib29rIiwiQVBJX1ZFUlNJT04iLCJzZXR0aW5ncyIsInB1YmxpYyIsInBhY2thZ2VzIiwiYXBpVmVyc2lvbiIsImhhbmRsZUF1dGhGcm9tQWNjZXNzVG9rZW4iLCJhY2Nlc3NUb2tlbiIsImV4cGlyZXNBdCIsIndoaXRlbGlzdGVkIiwiaWRlbnRpdHkiLCJnZXRJZGVudGl0eSIsImZpZWxkcyIsImZvckVhY2giLCJmaWVsZCIsInNlcnZpY2VEYXRhIiwib3B0aW9ucyIsInByb2ZpbGUiLCJuYW1lIiwiQWNjb3VudHMiLCJyZWdpc3RlckxvZ2luSGFuZGxlciIsInJlcXVlc3QiLCJmYWNlYm9va1NpZ25JbiIsImZhY2Vib29rRGF0YSIsIkRhdGUiLCJleHBpcmF0aW9uVGltZSIsInVwZGF0ZU9yQ3JlYXRlVXNlckZyb21FeHRlcm5hbFNlcnZpY2UiLCJPQXV0aCIsInJlZ2lzdGVyU2VydmljZSIsInF1ZXJ5IiwicmVzcG9uc2UiLCJnZXRUb2tlblJlc3BvbnNlIiwiZXhwaXJlc0luIiwiZ2V0QWJzb2x1dGVVcmxPcHRpb25zIiwib3ZlcnJpZGVSb290VXJsRnJvbVN0YXRlUmVkaXJlY3RVcmwiLCJ1bmRlZmluZWQiLCJzdGF0ZSIsIl9zdGF0ZUZyb21RdWVyeSIsInJlZGlyZWN0VXJsIiwiVVJMIiwicm9vdFVybCIsIm9yaWdpbiIsImUiLCJjb25zb2xlIiwiZXJyb3IiLCJjb25maWciLCJTZXJ2aWNlQ29uZmlndXJhdGlvbiIsImNvbmZpZ3VyYXRpb25zIiwiZmluZE9uZUFzeW5jIiwic2VydmljZSIsIkNvbmZpZ0Vycm9yIiwiYWJzb2x1dGVVcmxPcHRpb25zIiwicmVkaXJlY3RVcmkiLCJfcmVkaXJlY3RVcmkiLCJfZmV0Y2giLCJxdWVyeVBhcmFtcyIsImNsaWVudF9pZCIsImFwcElkIiwicmVkaXJlY3RfdXJpIiwiY2xpZW50X3NlY3JldCIsIm9wZW5TZWNyZXQiLCJzZWNyZXQiLCJjb2RlIiwidGhlbiIsInJlcyIsImpzb24iLCJkYXRhIiwiZmJBY2Nlc3NUb2tlbiIsImFjY2Vzc190b2tlbiIsImZiRXhwaXJlcyIsImV4cGlyZXNfaW4iLCJFcnJvciIsImNhdGNoIiwiZXJyIiwiT2JqZWN0IiwiYXNzaWduIiwibWVzc2FnZSIsImhtYWMiLCJjcnlwdG8iLCJjcmVhdGVIbWFjIiwidXBkYXRlIiwiYXBwc2VjcmV0X3Byb29mIiwiZGlnZXN0Iiwiam9pbiIsInJldHJpZXZlQ3JlZGVudGlhbCIsImNyZWRlbnRpYWxUb2tlbiIsImNyZWRlbnRpYWxTZWNyZXQiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7SUFJb0JBO0FBSnBCQyxXQUFXLENBQUM7QUFDZ0I7QUFDb0I7QUFFaEQsTUFBTUMsY0FBY0YsNEJBQU9HLFFBQVEsY0FBZkgsbUZBQWlCSSxNQUFNLGNBQXZCSiwwR0FBeUJLLFFBQVEsY0FBakNMLHlJQUFtQyxDQUFDLGlCQUFpQixjQUFyREEsb0hBQXVETSxVQUFVLEtBQUk7QUFFekZMLFNBQVNNLHlCQUF5QixHQUFHLENBQU9DLGFBQWFDO1FBQ3ZELHFDQUFxQztRQUNyQyxtRUFBbUU7UUFDbkUsTUFBTUMsY0FBYztZQUFDO1lBQU07WUFBUztZQUFRO1lBQWM7WUFDeEQ7WUFBZTtZQUFlO1lBQVc7U0FBYTtRQUV4RCxNQUFNQyxXQUFXLE1BQU1DLFlBQVlKLGFBQWFFO1FBRWhELE1BQU1HLFNBQVMsQ0FBQztRQUNoQkgsWUFBWUksT0FBTyxDQUFDQyxTQUFTRixNQUFNLENBQUNFLE1BQU0sR0FBR0osUUFBUSxDQUFDSSxNQUFNO1FBQzVELE1BQU1DLGNBQWM7WUFDbEJSO1lBQ0FDO1dBQ0dJO1FBR0wsT0FBTztZQUNMRztZQUNBQyxTQUFTO2dCQUFDQyxTQUFTO29CQUFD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LE1BQU1DLHFCQUFxQkMsY0FBYyxDQUFDQyxZQUFZLENBQUM7WUFDcEVDLFNBQVM7UUFDWDtRQUNBLElBQUksQ0FBQ0osUUFBUSxNQUFNLElBQUlDLHFCQUFxQkksV0FBVztRQUV2RCwwR0FBMEc7UUFDMUcsbUZBQW1GO1FBQ25GLE1BQU0yQixPQUFPQyxPQUFPQyxVQUFVLENBQUMsVUFBVXBELE1BQU1pQyxVQUFVLENBQUNmLE9BQU9nQixNQUFNO1FBQ3ZFZ0IsS0FBS0csTUFBTSxDQUFDekU7UUFFWixPQUFPb0IsTUFBTTJCLE1BQU0sQ0FBQyxDQUFDLDRCQUE0QixFQUFFckQsWUFBWSxHQUFHLENBQUMsRUFBRSxPQUFPO1lBQzFFc0QsYUFBYTtnQkFDWGEsY0FBYzdEO2dCQUNkMEUsaUJBQWlCSixLQUFLSyxNQUFNLENBQUM7Z0JBQzdCdEUsUUFBUUEsT0FBT3VFLElBQUksQ0FBQztZQUN0QjtRQUNGLEdBQ0dwQixJQUFJLENBQUMsQ0FBQ0MsTUFBUUEsSUFBSUMsSUFBSSxJQUN0Qk8sS0FBSyxDQUFDLENBQUNDO1lBQ04sTUFBTUMsT0FBT0MsTUFBTSxDQUNqQixJQUFJSixNQUFNLENBQUMsd0NBQXdDLEVBQUVFLElBQUlHLE9BQU8sRUFBRSxHQUNsRTtnQkFBRTlDLFVBQVUyQyxJQUFJM0MsUUFBUTtZQUFDO1FBRTdCO0lBQ0o7QUFFQTlCLFNBQVNvRixrQkFBa0IsR0FBRyxDQUFDQyxpQkFBaUJDLG1CQUM5QzNELE1BQU15RCxrQkFBa0IsQ0FBQ0MsaUJBQWlCQyIsImZpbGUiOiIvcGFja2FnZXMvZmFjZWJvb2stb2F1dGguanMiLCJzb3VyY2VzQ29udGVudCI6WyJGYWNlYm9vayA9IHt9O1xuaW1wb3J0IGNyeXB0byBmcm9tICdjcnlwdG8nO1xuaW1wb3J0IHsgQWNjb3VudHMgfSBmcm9tICdtZXRlb3IvYWNjb3VudHMtYmFzZSc7XG5cbmNvbnN0IEFQSV9WRVJTSU9OID0gTWV0ZW9yLnNldHRpbmdzPy5wdWJsaWM/LnBhY2thZ2VzPy5bJ2ZhY2Vib29rLW9hdXRoJ10/LmFwaVZlcnNpb24gfHwgJzIyLjAnO1xuXG5GYWNlYm9vay5oYW5kbGVBdXRoRnJvbUFjY2Vzc1Rva2VuID0gYXN5bmMgKGFjY2Vzc1Rva2VuLCBleHBpcmVzQXQpID0+IHtcbiAgLy8gaW5jbHVkZSBiYXNpYyBmaWVsZHMgZnJvbSBmYWNlYm9va1xuICAvLyBodHRwczovL2RldmVsb3BlcnMuZmFjZWJvb2suY29tL2RvY3MvZmFjZWJvb2stbG9naW4vcGVybWlzc2lvbnMvXG4gIGNvbnN0IHdoaXRlbGlzdGVkID0gWydpZCcsICdlbWFpbCcsICduYW1lJywgJ2ZpcnN0X25hbWUnLCAnbGFzdF9uYW1lJyxcbiAgICAnbWlkZGxlX25hbWUnLCAnbmFtZV9mb3JtYXQnLCAncGljdHVyZScsICdzaG9ydF9uYW1lJ107XG5cbiAgY29uc3QgaWRlbnRpdHkgPSBhd2FpdCBnZXRJZGVudGl0eShhY2Nlc3NUb2tlbiwgd2hpdGVsaXN0ZWQpO1xuXG4gIGNvbnN0IGZpZWxkcyA9IHt9O1xuICB3aGl0ZWxpc3RlZC5mb3JFYWNoKGZpZWxkID0+IGZpZWxkc1tmaWVsZF0gPSBpZGVudGl0eVtmaWVsZF0pO1xuICBjb25zdCBzZXJ2aWNlRGF0YSA9IHtcbiAgICBhY2Nlc3NUb2tlbixcbiAgICBleHBpcmVzQXQsXG4gICAgLi4uZmllbGRzLFxuICB9O1xuXG4gIHJldHVybiB7XG4gICAgc2VydmljZURhdGEsXG4gICAgb3B0aW9uczoge3Byb2ZpbGU6IHtuYW1lOiBpZGVudGl0eS5uYW1lfX1cbiAgfTtcbn07XG5cbkFjY291bnRzLnJlZ2lzdGVyTG9naW5IYW5kbGVyKGFzeW5jIHJlcXVlc3QgPT4ge1xuICBpZiAocmVxdWVzdC5mYWNlYm9va1NpZ25JbiAhPT0gdHJ1ZSkge1xuICAgIHJldHVybjtcbiAgfVxuICBjb25zdCBmYWNlYm9va0RhdGEgPSBhd2FpdCBGYWNlYm9vay5oYW5kbGVBdXRoRnJvbUFjY2Vzc1Rva2VuKHJlcXVlc3QuYWNjZXNzVG9rZW4sICgrbmV3IERhdGUpICsgKDEwMDAgKiByZXF1ZXN0LmV4cGlyYXRpb25UaW1lKSk7XG4gIGlmICghZmFjZWJvb2tEYXRhKSByZXR1cm47XG4gIHJldHVybiBBY2NvdW50cy51cGRhdGVPckNyZWF0ZVVzZXJGcm9tRXh0ZXJuYWxTZXJ2aWNlKCdmYWNlYm9vaycsIGZhY2Vib29rRGF0YS5zZXJ2aWNlRGF0YSwgZmFjZWJvb2tEYXRhLm9wdGlvbnMpO1xufSk7XG5cbk9BdXRoLnJlZ2lzdGVyU2VydmljZSgnZmFjZWJvb2snLCAyLCBudWxsLCBhc3luYyBxdWVyeSA9PiB7XG4gIGNvbnN0IHJlc3BvbnNlID0gYXdhaXQgZ2V0VG9rZW5SZXNwb25zZShxdWVyeSk7XG4gIGNvbnN0IHsgYWNjZXNzVG9rZW4gfSA9IHJlc3BvbnNlO1xuICBjb25zdCB7IGV4cGlyZXNJbiB9ID0gcmVzcG9uc2U7XG5cbiAgcmV0dXJuIEZhY2Vib29rLmhhbmRsZUF1dGhGcm9tQWNjZXNzVG9rZW4oYWNjZXNzVG9rZW4sICgrbmV3IERhdGUpICsgKDEwMDAgKiBleHBpcmVzSW4pKTtcbn0pO1xuXG5mdW5jdGlvbiBnZXRBYnNvbHV0ZVVybE9wdGlvbnMocXVlcnkpIHtcbiAgY29uc3Qgb3ZlcnJpZGVSb290VXJsRnJvbVN0YXRlUmVkaXJlY3RVcmwgPSBNZXRlb3Iuc2V0dGluZ3M/LnBhY2thZ2VzPy5bJ2ZhY2Vib29rLW9hdXRoJ10/Lm92ZXJyaWRlUm9vdFVybEZyb21TdGF0ZVJlZGlyZWN0VXJsO1xuICBpZiAoIW92ZXJyaWRlUm9vdFVybEZyb21TdGF0ZVJlZGlyZWN0VXJsKSB7XG4gICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgfVxuICB0cnkge1xuICAgIGNvbnN0IHN0YXRlID0gT0F1dGguX3N0YXRlRnJvbVF1ZXJ5KHF1ZXJ5KSB8fCB7fTtcbiAgICBjb25zdCByZWRpcmVjdFVybCA9IG5ldyBVUkwoc3RhdGUucmVkaXJlY3RVcmwpO1xuICAgIHJldHVybiB7XG4gICAgICByb290VXJsOiByZWRpcmVjdFVybC5vcmlnaW4sXG4gICAgfTtcbiAgfSBjYXRjaCAoZSkge1xuICAgIGNvbnNvbGUuZXJyb3IoXG4gICAgICBgRmFpbGVkIHRvIGNvbXBsZXRlIE9BdXRoIGhhbmRzaGFrZSB3aXRoIEZhY2Vib29rIGJlY2F1c2UgaXQgd2FzIG5vdCBhYmxlIHRvIG9idGFpbiB0aGUgcmVkaXJlY3QgdXJsIGZyb20gdGhlIHN0YXRlIGFuZCB5b3UgYXJlIHVzaW5nIG92ZXJyaWRlUm9vdFVybEZyb21TdGF0ZVJlZGlyZWN0VXJsLmAsIGVcbiAgICApO1xuICAgIHJldHVybiB1bmRlZmluZWQ7XG4gIH1cbn1cblxuLyoqXG4gKiBAdHlwZWRlZiB7T2JqZWN0fSBVc2VyQWNjZXNzVG9rZW5cbiAqIEBwcm9wZXJ0eSB7c3RyaW5nfSBhY2Nlc3NUb2tlbiAtIFVzZXIgYWNjZXNzIFRva2VuXG4gKiBAcHJvcGVydHkge251bWJlcn0gZXhwaXJlc0luIC0gbGlmZXRpbWUgb2YgdG9rZW4gaW4gc2Vjb25kc1xuICovXG4vKipcbiAqIEBhc3luY1xuICogQGZ1bmN0aW9uIGdldFRva2VuUmVzcG9uc2VcbiAqIEBwYXJhbSB7T2JqZWN0fSBxdWVyeSAtIEFuIG9iamVjdCB3aXRoIHRoZSBjb2RlLlxuICogQHJldHVybnMge1Byb21pc2U8VXNlckFjY2Vzc1Rva2VuPn0gLSBQcm9taXNlIHdpdGggYW4gT2JqZWN0IGNvbnRhaW5pbmcgdGhlIGFjY2Vzc1Rva2VuIGFuZCBleHBpcmVzSW4gKGxpZmV0aW1lIG9mIHRva2VuIGluIHNlY29uZHMpXG4gKi9cbmNvbnN0IGdldFRva2VuUmVzcG9uc2UgPSBhc3luYyAocXVlcnkpID0+IHtcbiAgY29uc3QgY29uZmlnID0gYXdhaXQgU2VydmljZUNvbmZpZ3VyYXRpb24uY29uZmlndXJhdGlvbnMuZmluZE9uZUFzeW5jKHtcbiAgICBzZXJ2aWNlOiAnZmFjZWJvb2snLFxuICB9KTtcbiAgaWYgKCFjb25maWcpIHRocm93IG5ldyBTZXJ2aWNlQ29uZmlndXJhdGlvbi5Db25maWdFcnJvcigpO1xuXG4gIGNvbnN0IGFic29sdXRlVXJsT3B0aW9ucyA9IGdldEFic29sdXRlVXJsT3B0aW9ucyhxdWVyeSk7XG4gIGNvbnN0IHJlZGlyZWN0VXJpID0gT0F1dGguX3JlZGlyZWN0VXJpKCdmYWNlYm9vaycsIGNvbmZpZywgdW5kZWZpbmVkLCBhYnNvbHV0ZVVybE9wdGlvbnMpO1xuXG4gIHJldHVybiBPQXV0aC5fZmV0Y2goXG4gICAgYGh0dHBzOi8vZ3JhcGguZmFjZWJvb2suY29tL3Yke0FQSV9WRVJTSU9OfS9vYXV0aC9hY2Nlc3NfdG9rZW5gLFxuICAgICdHRVQnLFxuICAgIHtcbiAgICAgIHF1ZXJ5UGFyYW1zOiB7XG4gICAgICAgIGNsaWVudF9pZDogY29uZmlnLmFwcElkLFxuICAgICAgICByZWRpcmVjdF91cmk6IHJlZGlyZWN0VXJpLFxuICAgICAgICBjbGllbnRfc2VjcmV0OiBPQXV0aC5vcGVuU2VjcmV0KGNvbmZpZy5zZWNyZXQpLFxuICAgICAgICBjb2RlOiBxdWVyeS5jb2RlLFxuICAgICAgfSxcbiAgICB9XG4gIClcbiAgICAudGhlbigocmVzKSA9PiByZXMuanNvbigpKVxuICAgIC50aGVuKGRhdGEgPT4ge1xuICAgICAgY29uc3QgZmJBY2Nlc3NUb2tlbiA9IGRhdGEuYWNjZXNzX3Rva2VuO1xuICAgICAgY29uc3QgZmJFeHBpcmVzID0gZGF0YS5leHBpcmVzX2luO1xuICAgICAgaWYgKCFmYkFjY2Vzc1Rva2VuKSB7XG4gICAgICAgIHRocm93IG5ldyBFcnJvcihcIkZhaWxlZCB0byBjb21wbGV0ZSBPQXV0aCBoYW5kc2hha2Ugd2l0aCBmYWNlYm9vayBcIiArXG4gICAgICAgICAgYC0tIGNhbid0IGZpbmQgYWNjZXNzIHRva2VuIGluIEhUVFAgcmVzcG9uc2UuICR7ZGF0YX1gKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB7XG4gICAgICAgIGFjY2Vzc1Rva2VuOiBmYkFjY2Vzc1Rva2VuLFxuICAgICAgICBleHBpcmVzSW46IGZiRXhwaXJlc1xuICAgICAgfTtcbiAgICB9KVxuICAgIC5jYXRjaCgoZXJyKSA9PiB7XG4gICAgICB0aHJvdyBPYmplY3QuYXNzaWduKFxuICAgICAgICBuZXcgRXJyb3IoXG4gICAgICAgICAgYEZhaWxlZCB0byBjb21wbGV0ZSBPQXV0aCBoYW5kc2hha2Ugd2l0aCBGYWNlYm9vay4gJHtlcnIubWVzc2FnZX1gXG4gICAgICAgICksXG4gICAgICAgIHsgcmVzcG9uc2U6IGVyci5yZXNwb25zZSB9XG4gICAgICApO1xuICAgIH0pO1xufTtcblxuY29uc3QgZ2V0SWRlbnRpdHkgPSBhc3luYyAoYWNjZXNzVG9rZW4sIGZpZWxkcykgPT4ge1xuICBjb25zdCBjb25maWcgPSBhd2FpdCBTZXJ2aWNlQ29uZmlndXJhdGlvbi5jb25maWd1cmF0aW9ucy5maW5kT25lQXN5bmMoe1xuICAgIHNlcnZpY2U6ICdmYWNlYm9vaycsXG4gIH0pO1xuICBpZiAoIWNvbmZpZykgdGhyb3cgbmV3IFNlcnZpY2VDb25maWd1cmF0aW9uLkNvbmZpZ0Vycm9yKCk7XG5cbiAgLy8gR2VuZXJhdGUgYXBwIHNlY3JldCBwcm9vZiB0aGF0IGlzIGEgc2hhMjU2IGhhc2ggb2YgdGhlIGFwcCBhY2Nlc3MgdG9rZW4sIHdpdGggdGhlIGFwcCBzZWNyZXQgYXMgdGhlIGtleVxuICAvLyBodHRwczovL2RldmVsb3BlcnMuZmFjZWJvb2suY29tL2RvY3MvZ3JhcGgtYXBpL3NlY3VyaW5nLXJlcXVlc3RzI2FwcHNlY3JldF9wcm9vZlxuICBjb25zdCBobWFjID0gY3J5cHRvLmNyZWF0ZUhtYWMoJ3NoYTI1NicsIE9BdXRoLm9wZW5TZWNyZXQoY29uZmlnLnNlY3JldCkpO1xuICBobWFjLnVwZGF0ZShhY2Nlc3NUb2tlbik7XG5cbiAgcmV0dXJuIE9BdXRoLl9mZXRjaChgaHR0cHM6Ly9ncmFwaC5mYWNlYm9vay5jb20vdiR7QVBJX1ZFUlNJT059L21lYCwgJ0dFVCcsIHtcbiAgICBxdWVyeVBhcmFtczoge1xuICAgICAgYWNjZXNzX3Rva2VuOiBhY2Nlc3NUb2tlbixcbiAgICAgIGFwcHNlY3JldF9wcm9vZjogaG1hYy5kaWdlc3QoJ2hleCcpLFxuICAgICAgZmllbGRzOiBmaWVsZHMuam9pbignLCcpLFxuICAgIH0sXG4gIH0pXG4gICAgLnRoZW4oKHJlcykgPT4gcmVzLmpzb24oKSlcbiAgICAuY2F0Y2goKGVycikgPT4ge1xuICAgICAgdGhyb3cgT2JqZWN0LmFzc2lnbihcbiAgICAgICAgbmV3IEVycm9yKGBGYWlsZWQgdG8gZmV0Y2ggaWRlbnRpdHkgZnJvbSBGYWNlYm9vay4gJHtlcnIubWVzc2FnZX1gKSxcbiAgICAgICAgeyByZXNwb25zZTogZXJyLnJlc3BvbnNlIH1cbiAgICAgICk7XG4gICAgfSk7XG59O1xuXG5GYWNlYm9vay5yZXRyaWV2ZUNyZWRlbnRpYWwgPSAoY3JlZGVudGlhbFRva2VuLCBjcmVkZW50aWFsU2VjcmV0KSA9PlxuICBPQXV0aC5yZXRyaWV2ZUNyZWRlbnRpYWwoY3JlZGVudGlhbFRva2VuLCBjcmVkZW50aWFsU2VjcmV0KTtcbiJdfQ==
