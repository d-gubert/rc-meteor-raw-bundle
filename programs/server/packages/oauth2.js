Package["core-runtime"].queue("oauth2",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var Random = Package.random.Random;
var OAuth = Package.oauth.OAuth;
var ServiceConfiguration = Package['service-configuration'].ServiceConfiguration;
var ECMAScript = Package.ecmascript.ECMAScript;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

var require = meteorInstall({"node_modules":{"meteor":{"oauth2":{"oauth2_server.js":function module(){

//////////////////////////////////////////////////////////////////////////////////////////
//                                                                                      //
// packages/oauth2/oauth2_server.js                                                     //
//                                                                                      //
//////////////////////////////////////////////////////////////////////////////////////////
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
// connect middleware
OAuth._requestHandlers['2'] = (service, query, res)=>_async_to_generator(function*() {
        let credentialSecret;
        // check if user authorized access
        if (!query.error) {
            // Prepare the login results before returning.
            // Run service-specific handler.
            const oauthResult = yield service.handleOauthRequest(query);
            credentialSecret = Random.secret();
            const credentialToken = OAuth._credentialTokenFromQuery(query);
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
    })();

//////////////////////////////////////////////////////////////////////////////////////////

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
    "/node_modules/meteor/oauth2/oauth2_server.js"
  ]
}});

//# sourceURL=meteor://💻app/packages/oauth2.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvb2F1dGgyL29hdXRoMl9zZXJ2ZXIuanMiXSwibmFtZXMiOlsiT0F1dGgiLCJfcmVxdWVzdEhhbmRsZXJzIiwic2VydmljZSIsInF1ZXJ5IiwicmVzIiwiY3JlZGVudGlhbFNlY3JldCIsImVycm9yIiwib2F1dGhSZXN1bHQiLCJoYW5kbGVPYXV0aFJlcXVlc3QiLCJSYW5kb20iLCJzZWNyZXQiLCJjcmVkZW50aWFsVG9rZW4iLCJfY3JlZGVudGlhbFRva2VuRnJvbVF1ZXJ5IiwiX3N0b3JlUGVuZGluZ0NyZWRlbnRpYWwiLCJzZXJ2aWNlTmFtZSIsInNlcnZpY2VEYXRhIiwib3B0aW9ucyIsIl9yZW5kZXJPYXV0aFJlc3VsdHMiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSxxQkFBcUI7QUFDckJBLE1BQU1DLGdCQUFnQixDQUFDLElBQUksR0FBRyxDQUFPQyxTQUFTQyxPQUFPQztRQUNuRCxJQUFJQztRQUVKLGtDQUFrQztRQUNsQyxJQUFJLENBQUNGLE1BQU1HLEtBQUssRUFBRTtZQUNoQiw4Q0FBOEM7WUFFOUMsZ0NBQWdDO1lBQ2hDLE1BQU1DLGNBQWMsTUFBTUwsUUFBUU0sa0JBQWtCLENBQUNMO1lBQ3JERSxtQkFBbUJJLE9BQU9DLE1BQU07WUFFaEMsTUFBTUMsa0JBQWtCWCxNQUFNWSx5QkFBeUIsQ0FBQ1Q7WUFFeEQsMkRBQTJEO1lBQzNELG9DQUFvQztZQUNwQyxNQUFNSCxNQUFNYSx1QkFBdUIsQ0FBQ0YsaUJBQWlCO2dCQUNuREcsYUFBYVosUUFBUVksV0FBVztnQkFDaENDLGFBQWFSLFlBQVlRLFdBQVc7Z0JBQ3BDQyxTQUFTVCxZQUFZUyxPQUFPO1lBQzlCLEdBQUdYO1FBQ0w7UUFFQSx1REFBdUQ7UUFDdkQsb0JBQW9CO1FBQ3BCLE1BQU1MLE1BQU1pQixtQkFBbUIsQ0FBQ2IsS0FBS0QsT0FBT0U7SUFDOUMiLCJmaWxlIjoiL3BhY2thZ2VzL29hdXRoMi5qcyIsInNvdXJjZXNDb250ZW50IjpbIi8vIGNvbm5lY3QgbWlkZGxld2FyZVxuT0F1dGguX3JlcXVlc3RIYW5kbGVyc1snMiddID0gYXN5bmMgKHNlcnZpY2UsIHF1ZXJ5LCByZXMpID0+IHtcbiAgbGV0IGNyZWRlbnRpYWxTZWNyZXQ7XG5cbiAgLy8gY2hlY2sgaWYgdXNlciBhdXRob3JpemVkIGFjY2Vzc1xuICBpZiAoIXF1ZXJ5LmVycm9yKSB7XG4gICAgLy8gUHJlcGFyZSB0aGUgbG9naW4gcmVzdWx0cyBiZWZvcmUgcmV0dXJuaW5nLlxuXG4gICAgLy8gUnVuIHNlcnZpY2Utc3BlY2lmaWMgaGFuZGxlci5cbiAgICBjb25zdCBvYXV0aFJlc3VsdCA9IGF3YWl0IHNlcnZpY2UuaGFuZGxlT2F1dGhSZXF1ZXN0KHF1ZXJ5KTtcbiAgICBjcmVkZW50aWFsU2VjcmV0ID0gUmFuZG9tLnNlY3JldCgpO1xuXG4gICAgY29uc3QgY3JlZGVudGlhbFRva2VuID0gT0F1dGguX2NyZWRlbnRpYWxUb2tlbkZyb21RdWVyeShxdWVyeSk7XG5cbiAgICAvLyBTdG9yZSB0aGUgbG9naW4gcmVzdWx0IHNvIGl0IGNhbiBiZSByZXRyaWV2ZWQgaW4gYW5vdGhlclxuICAgIC8vIGJyb3dzZXIgdGFiIGJ5IHRoZSByZXN1bHQgaGFuZGxlclxuICAgIGF3YWl0IE9BdXRoLl9zdG9yZVBlbmRpbmdDcmVkZW50aWFsKGNyZWRlbnRpYWxUb2tlbiwge1xuICAgICAgc2VydmljZU5hbWU6IHNlcnZpY2Uuc2VydmljZU5hbWUsXG4gICAgICBzZXJ2aWNlRGF0YTogb2F1dGhSZXN1bHQuc2VydmljZURhdGEsXG4gICAgICBvcHRpb25zOiBvYXV0aFJlc3VsdC5vcHRpb25zXG4gICAgfSwgY3JlZGVudGlhbFNlY3JldCk7XG4gIH1cblxuICAvLyBFaXRoZXIgY2xvc2UgdGhlIHdpbmRvdywgcmVkaXJlY3QsIG9yIHJlbmRlciBub3RoaW5nXG4gIC8vIGlmIGFsbCBlbHNlIGZhaWxzXG4gIGF3YWl0IE9BdXRoLl9yZW5kZXJPYXV0aFJlc3VsdHMocmVzLCBxdWVyeSwgY3JlZGVudGlhbFNlY3JldCk7XG59O1xuIl19
