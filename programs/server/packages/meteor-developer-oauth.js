Package["core-runtime"].queue("meteor-developer-oauth",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var OAuth = Package.oauth.OAuth;
var ECMAScript = Package.ecmascript.ECMAScript;
var ServiceConfiguration = Package['service-configuration'].ServiceConfiguration;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

/* Package-scope variables */
var MeteorDeveloperAccounts;

var require = meteorInstall({"node_modules":{"meteor":{"meteor-developer-oauth":{"meteor_developer_common.js":function module(){

/////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                     //
// packages/meteor-developer-oauth/meteor_developer_common.js                                          //
//                                                                                                     //
/////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                       //
MeteorDeveloperAccounts = {};
MeteorDeveloperAccounts._server = "https://www.meteor.com";
// Options are:
//  - developerAccountsServer: defaults to "https://www.meteor.com"
MeteorDeveloperAccounts._config = (options)=>{
    if (options.developerAccountsServer) {
        MeteorDeveloperAccounts._server = options.developerAccountsServer;
    }
};

/////////////////////////////////////////////////////////////////////////////////////////////////////////

},"meteor_developer_server.js":function module(){

/////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                     //
// packages/meteor-developer-oauth/meteor_developer_server.js                                          //
//                                                                                                     //
/////////////////////////////////////////////////////////////////////////////////////////////////////////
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
OAuth.registerService("meteor-developer", 2, null, (query)=>_async_to_generator(function*() {
        const response = yield getTokens(query);
        const { accessToken } = response;
        const identity = yield getIdentity(accessToken);
        const serviceData = {
            accessToken: OAuth.sealSecret(accessToken),
            expiresAt: +new Date + 1000 * response.expiresIn
        };
        Object.assign(serviceData, identity);
        // only set the token in serviceData if it's there. this ensures
        // that we don't lose old ones (since we only get this on the first
        // log in attempt)
        if (response.refreshToken) serviceData.refreshToken = OAuth.sealSecret(response.refreshToken);
        return {
            serviceData,
            options: {
                profile: {
                    name: serviceData.username
                }
            }
        };
    })());
// returns an object containing:
// - accessToken
// - expiresIn: lifetime of token in seconds
// - refreshToken, if this is the first authorization request and we got a
//   refresh token from the server
const getTokens = (query)=>_async_to_generator(function*() {
        const config = yield ServiceConfiguration.configurations.findOneAsync({
            service: 'meteor-developer'
        });
        if (!config) {
            throw new ServiceConfiguration.ConfigError();
        }
        const body = OAuth._addValuesToQueryParams({
            grant_type: 'authorization_code',
            code: query.code,
            client_id: config.clientId,
            client_secret: OAuth.openSecret(config.secret),
            redirect_uri: OAuth._redirectUri('meteor-developer', config)
        }).toString();
        return OAuth._fetch(MeteorDeveloperAccounts._server + '/oauth2/token', 'POST', {
            headers: {
                Accept: 'application/json',
                'Content-type': 'application/x-www-form-urlencoded'
            },
            body
        }).then((data)=>data.json()).then((data)=>{
            if (data.error) {
                throw new Error('Failed to complete OAuth handshake with Meteor developer accounts. ' + (data ? data.error : 'No response data'));
            }
            return {
                accessToken: data.access_token,
                refreshToken: data.refresh_token,
                expiresIn: data.expires_in
            };
        }).catch((err)=>{
            throw Object.assign(new Error(`Failed to complete OAuth handshake with Meteor developer accounts. ${err.message}`), {
                response: err.response
            });
        });
    })();
const getIdentity = (accessToken)=>_async_to_generator(function*() {
        return OAuth._fetch(`${MeteorDeveloperAccounts._server}/api/v1/identity`, 'GET', {
            headers: {
                Authorization: `Bearer ${accessToken}`
            }
        }).then((data)=>data.json()).catch((err)=>{
            throw Object.assign(new Error('Failed to fetch identity from Meteor developer accounts. ' + err.message), {
                response: err.response
            });
        });
    })();
MeteorDeveloperAccounts.retrieveCredential = (credentialToken, credentialSecret)=>OAuth.retrieveCredential(credentialToken, credentialSecret);

/////////////////////////////////////////////////////////////////////////////////////////////////////////

}}}}},{
  "extensions": [
    ".js",
    ".json"
  ]
});


/* Exports */
return {
  export: function () { return {
      MeteorDeveloperAccounts: MeteorDeveloperAccounts
    };},
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/meteor-developer-oauth/meteor_developer_common.js",
    "/node_modules/meteor/meteor-developer-oauth/meteor_developer_server.js"
  ]
}});

//# sourceURL=meteor://💻app/packages/meteor-developer-oauth.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvbWV0ZW9yLWRldmVsb3Blci1vYXV0aC9tZXRlb3JfZGV2ZWxvcGVyX2NvbW1vbi5qcyIsIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvbWV0ZW9yLWRldmVsb3Blci1vYXV0aC9tZXRlb3JfZGV2ZWxvcGVyX3NlcnZlci5qcyJdLCJuYW1lcyI6WyJNZXRlb3JEZXZlbG9wZXJBY2NvdW50cyIsIl9zZXJ2ZXIiLCJfY29uZmlnIiwib3B0aW9ucyIsImRldmVsb3BlckFjY291bnRzU2VydmVyIiwiT0F1dGgiLCJyZWdpc3RlclNlcnZpY2UiLCJxdWVyeSIsInJlc3BvbnNlIiwiZ2V0VG9rZW5zIiwiYWNjZXNzVG9rZW4iLCJpZGVudGl0eSIsImdldElkZW50aXR5Iiwic2VydmljZURhdGEiLCJzZWFsU2VjcmV0IiwiZXhwaXJlc0F0IiwiRGF0ZSIsImV4cGlyZXNJbiIsIk9iamVjdCIsImFzc2lnbiIsInJlZnJlc2hUb2tlbiIsInByb2ZpbGUiLCJuYW1lIiwidXNlcm5hbWUiLCJjb25maWciLCJTZXJ2aWNlQ29uZmlndXJhdGlvbiIsImNvbmZpZ3VyYXRpb25zIiwiZmluZE9uZUFzeW5jIiwic2VydmljZSIsIkNvbmZpZ0Vycm9yIiwiYm9keSIsIl9hZGRWYWx1ZXNUb1F1ZXJ5UGFyYW1zIiwiZ3JhbnRfdHlwZSIsImNvZGUiLCJjbGllbnRfaWQiLCJjbGllbnRJZCIsImNsaWVudF9zZWNyZXQiLCJvcGVuU2VjcmV0Iiwic2VjcmV0IiwicmVkaXJlY3RfdXJpIiwiX3JlZGlyZWN0VXJpIiwidG9TdHJpbmciLCJfZmV0Y2giLCJoZWFkZXJzIiwiQWNjZXB0IiwidGhlbiIsImRhdGEiLCJqc29uIiwiZXJyb3IiLCJFcnJvciIsImFjY2Vzc190b2tlbiIsInJlZnJlc2hfdG9rZW4iLCJleHBpcmVzX2luIiwiY2F0Y2giLCJlcnIiLCJtZXNzYWdlIiwiQXV0aG9yaXphdGlvbiIsInJldHJpZXZlQ3JlZGVudGlhbCIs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Q0FBQyxPQUFPLEVBQUU5QyxhQUFhO1lBQUM7UUFDcEQsR0FFQ21DLElBQUksQ0FBQyxDQUFDQyxPQUFTQSxLQUFLQyxJQUFJLElBQ3hCTSxLQUFLLENBQUMsQ0FBQ0M7WUFDTixNQUFNcEMsT0FBT0MsTUFBTSxDQUNqQixJQUFJOEIsTUFDRiw4REFDRUssSUFBSUMsT0FBTyxHQUVmO2dCQUFFL0MsVUFBVThDLElBQUk5QyxRQUFRO1lBQUM7UUFFN0I7SUFDSjtBQUVBUix3QkFBd0J5RCxrQkFBa0IsR0FDeEMsQ0FBQ0MsaUJBQWlCQyxtQkFDaEJ0RCxNQUFNb0Qsa0JBQWtCLENBQUNDLGlCQUFpQkMiLCJmaWxlIjoiL3BhY2thZ2VzL21ldGVvci1kZXZlbG9wZXItb2F1dGguanMiLCJzb3VyY2VzQ29udGVudCI6WyJNZXRlb3JEZXZlbG9wZXJBY2NvdW50cyA9IHt9O1xuXG5NZXRlb3JEZXZlbG9wZXJBY2NvdW50cy5fc2VydmVyID0gXCJodHRwczovL3d3dy5tZXRlb3IuY29tXCI7XG5cbi8vIE9wdGlvbnMgYXJlOlxuLy8gIC0gZGV2ZWxvcGVyQWNjb3VudHNTZXJ2ZXI6IGRlZmF1bHRzIHRvIFwiaHR0cHM6Ly93d3cubWV0ZW9yLmNvbVwiXG5NZXRlb3JEZXZlbG9wZXJBY2NvdW50cy5fY29uZmlnID0gb3B0aW9ucyA9PiB7XG4gIGlmIChvcHRpb25zLmRldmVsb3BlckFjY291bnRzU2VydmVyKSB7XG4gICAgTWV0ZW9yRGV2ZWxvcGVyQWNjb3VudHMuX3NlcnZlciA9IG9wdGlvbnMuZGV2ZWxvcGVyQWNjb3VudHNTZXJ2ZXI7XG4gIH1cbn07XG4iLCJPQXV0aC5yZWdpc3RlclNlcnZpY2UoXCJtZXRlb3ItZGV2ZWxvcGVyXCIsIDIsIG51bGwsIGFzeW5jIHF1ZXJ5ID0+IHtcbiAgY29uc3QgcmVzcG9uc2UgPSBhd2FpdCBnZXRUb2tlbnMocXVlcnkpO1xuICBjb25zdCB7IGFjY2Vzc1Rva2VuIH0gPSByZXNwb25zZTtcbiAgY29uc3QgaWRlbnRpdHkgPSBhd2FpdCBnZXRJZGVudGl0eShhY2Nlc3NUb2tlbik7XG5cbiAgY29uc3Qgc2VydmljZURhdGEgPSB7XG4gICAgYWNjZXNzVG9rZW46IE9BdXRoLnNlYWxTZWNyZXQoYWNjZXNzVG9rZW4pLFxuICAgIGV4cGlyZXNBdDogKCtuZXcgRGF0ZSkgKyAoMTAwMCAqIHJlc3BvbnNlLmV4cGlyZXNJbilcbiAgfTtcblxuICBPYmplY3QuYXNzaWduKHNlcnZpY2VEYXRhLCBpZGVudGl0eSk7XG5cbiAgLy8gb25seSBzZXQgdGhlIHRva2VuIGluIHNlcnZpY2VEYXRhIGlmIGl0J3MgdGhlcmUuIHRoaXMgZW5zdXJlc1xuICAvLyB0aGF0IHdlIGRvbid0IGxvc2Ugb2xkIG9uZXMgKHNpbmNlIHdlIG9ubHkgZ2V0IHRoaXMgb24gdGhlIGZpcnN0XG4gIC8vIGxvZyBpbiBhdHRlbXB0KVxuICBpZiAocmVzcG9uc2UucmVmcmVzaFRva2VuKVxuICAgIHNlcnZpY2VEYXRhLnJlZnJlc2hUb2tlbiA9IE9BdXRoLnNlYWxTZWNyZXQocmVzcG9uc2UucmVmcmVzaFRva2VuKTtcblxuICByZXR1cm4ge1xuICAgIHNlcnZpY2VEYXRhLFxuICAgIG9wdGlvbnM6IHtwcm9maWxlOiB7bmFtZTogc2VydmljZURhdGEudXNlcm5hbWV9fVxuICAgIC8vIFhYWCB1c2UgdXNlcm5hbWUgZm9yIG5hbWUgdW50aWwgbWV0ZW9yIGFjY291bnRzIGhhcyBhIHByb2ZpbGUgd2l0aCBhIG5hbWVcbiAgfTtcbn0pO1xuXG4vLyByZXR1cm5zIGFuIG9iamVjdCBjb250YWluaW5nOlxuLy8gLSBhY2Nlc3NUb2tlblxuLy8gLSBleHBpcmVzSW46IGxpZmV0aW1lIG9mIHRva2VuIGluIHNlY29uZHNcbi8vIC0gcmVmcmVzaFRva2VuLCBpZiB0aGlzIGlzIHRoZSBmaXJzdCBhdXRob3JpemF0aW9uIHJlcXVlc3QgYW5kIHdlIGdvdCBhXG4vLyAgIHJlZnJlc2ggdG9rZW4gZnJvbSB0aGUgc2VydmVyXG5jb25zdCBnZXRUb2tlbnMgPSBhc3luYyAocXVlcnkpID0+IHtcbiAgY29uc3QgY29uZmlnID0gYXdhaXQgU2VydmljZUNvbmZpZ3VyYXRpb24uY29uZmlndXJhdGlvbnMuZmluZE9uZUFzeW5jKHtcbiAgICBzZXJ2aWNlOiAnbWV0ZW9yLWRldmVsb3BlcicsXG4gIH0pO1xuICBpZiAoIWNvbmZpZykge1xuICAgIHRocm93IG5ldyBTZXJ2aWNlQ29uZmlndXJhdGlvbi5Db25maWdFcnJvcigpO1xuICB9XG5cbiAgY29uc3QgYm9keSA9IE9BdXRoLl9hZGRWYWx1ZXNUb1F1ZXJ5UGFyYW1zKHtcbiAgICBncmFudF90eXBlOiAnYXV0aG9yaXphdGlvbl9jb2RlJyxcbiAgICBjb2RlOiBxdWVyeS5jb2RlLFxuICAgIGNsaWVudF9pZDogY29uZmlnLmNsaWVudElkLFxuICAgIGNsaWVudF9zZWNyZXQ6IE9BdXRoLm9wZW5TZWNyZXQoY29uZmlnLnNlY3JldCksXG4gICAgcmVkaXJlY3RfdXJpOiBPQXV0aC5fcmVkaXJlY3RVcmkoJ21ldGVvci1kZXZlbG9wZXInLCBjb25maWcpLFxuICB9KS50b1N0cmluZygpO1xuXG4gIHJldHVybiBPQXV0aC5fZmV0Y2goXG4gICAgTWV0ZW9yRGV2ZWxvcGVyQWNjb3VudHMuX3NlcnZlciArICcvb2F1dGgyL3Rva2VuJyxcbiAgICAnUE9TVCcsXG4gICAge1xuICAgICAgaGVhZGVyczoge1xuICAgICAgICBBY2NlcHQ6ICdhcHBsaWNhdGlvbi9qc29uJyxcbiAgICAgICAgJ0NvbnRlbnQtdHlwZSc6ICdhcHBsaWNhdGlvbi94LXd3dy1mb3JtLXVybGVuY29kZWQnLFxuICAgICAgfSxcbiAgICAgIGJvZHksXG4gICAgfVxuICApXG4gICAgLnRoZW4oKGRhdGEpID0+IGRhdGEuanNvbigpKVxuICAgIC50aGVuKChkYXRhKSA9PiB7XG4gICAgICBpZiAoZGF0YS5lcnJvcikge1xuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoXG4gICAgICAgICAgJ0ZhaWxlZCB0byBjb21wbGV0ZSBPQXV0aCBoYW5kc2hha2Ugd2l0aCBNZXRlb3IgZGV2ZWxvcGVyIGFjY291bnRzLiAnICtcbiAgICAgICAgICAgIChkYXRhID8gZGF0YS5lcnJvciA6ICdObyByZXNwb25zZSBkYXRhJylcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiB7XG4gICAgICAgIGFjY2Vzc1Rva2VuOiBkYXRhLmFjY2Vzc190b2tlbixcbiAgICAgICAgcmVmcmVzaFRva2VuOiBkYXRhLnJlZnJlc2hfdG9rZW4sXG4gICAgICAgIGV4cGlyZXNJbjogZGF0YS5leHBpcmVzX2luLFxuICAgICAgfTtcbiAgICB9KVxuICAgIC5jYXRjaCgoZXJyKSA9PiB7XG4gICAgICB0aHJvdyBPYmplY3QuYXNzaWduKFxuICAgICAgICBuZXcgRXJyb3IoXG4gICAgICAgICAgYEZhaWxlZCB0byBjb21wbGV0ZSBPQXV0aCBoYW5kc2hha2Ugd2l0aCBNZXRlb3IgZGV2ZWxvcGVyIGFjY291bnRzLiAke2Vyci5tZXNzYWdlfWBcbiAgICAgICAgKSxcbiAgICAgICAgeyByZXNwb25zZTogZXJyLnJlc3BvbnNlIH1cbiAgICAgICk7XG4gICAgfSk7XG59O1xuXG5jb25zdCBnZXRJZGVudGl0eSA9IGFzeW5jIChhY2Nlc3NUb2tlbikgPT4ge1xuICByZXR1cm4gT0F1dGguX2ZldGNoKFxuICAgIGAke01ldGVvckRldmVsb3BlckFjY291bnRzLl9zZXJ2ZXJ9L2FwaS92MS9pZGVudGl0eWAsXG4gICAgJ0dFVCcsXG4gICAge1xuICAgICAgaGVhZGVyczogeyBBdXRob3JpemF0aW9uOiBgQmVhcmVyICR7YWNjZXNzVG9rZW59YCB9LFxuICAgIH1cbiAgKVxuICAgIC50aGVuKChkYXRhKSA9PiBkYXRhLmpzb24oKSlcbiAgICAuY2F0Y2goKGVycikgPT4ge1xuICAgICAgdGhyb3cgT2JqZWN0LmFzc2lnbihcbiAgICAgICAgbmV3IEVycm9yKFxuICAgICAgICAgICdGYWlsZWQgdG8gZmV0Y2ggaWRlbnRpdHkgZnJvbSBNZXRlb3IgZGV2ZWxvcGVyIGFjY291bnRzLiAnICtcbiAgICAgICAgICAgIGVyci5tZXNzYWdlXG4gICAgICAgICksXG4gICAgICAgIHsgcmVzcG9uc2U6IGVyci5yZXNwb25zZSB9XG4gICAgICApO1xuICAgIH0pO1xufTtcblxuTWV0ZW9yRGV2ZWxvcGVyQWNjb3VudHMucmV0cmlldmVDcmVkZW50aWFsID1cbiAgKGNyZWRlbnRpYWxUb2tlbiwgY3JlZGVudGlhbFNlY3JldCkgPT5cbiAgICBPQXV0aC5yZXRyaWV2ZUNyZWRlbnRpYWwoY3JlZGVudGlhbFRva2VuLCBjcmVkZW50aWFsU2VjcmV0KTtcbiJdfQ==
