Package["core-runtime"].queue("rocketchat:mongo-config",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var ECMAScript = Package.ecmascript.ECMAScript;
var MongoInternals = Package.mongo.MongoInternals;
var Mongo = Package.mongo.Mongo;
var CollectionExtensions = Package.mongo.CollectionExtensions;
var Email = Package.email.Email;
var EmailInternals = Package.email.EmailInternals;
var HTTP = Package.http.HTTP;
var HTTPInternals = Package.http.HTTPInternals;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

var require = meteorInstall({"node_modules":{"meteor":{"rocketchat:mongo-config":{"server":{"index.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// packages/rocketchat_mongo-config/server/index.js                                                                  //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {"use strict"; try {let tls;module.link('tls',{default(v){tls=v}},0);let PassThrough;module.link('stream',{PassThrough(v){PassThrough=v}},1);let Email;module.link('meteor/email',{Email(v){Email=v}},2);let Mongo;module.link('meteor/mongo',{Mongo(v){Mongo=v}},3);if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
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




// we always want Meteor to disable oplog tailing
Package['disable-oplog'] = {};
// FIX For TLS error see more here https://github.com/RocketChat/Rocket.Chat/issues/9316
// TODO: Remove after NodeJS fix it, more information
// https://github.com/nodejs/node/issues/16196
// https://github.com/nodejs/node/pull/16853
// This is fixed in Node 10, but this supports LTS versions
tls.DEFAULT_ECDH_CURVE = 'auto';
const mongoConnectionOptions = _object_spread_props(_object_spread({}, !process.env.MONGO_URL.includes('retryWrites') && {
    retryWrites: false
}), {
    ignoreUndefined: false,
    // TODO ideally we should call isTracingEnabled(), but since this is a Meteor package we can't :/
    monitorCommands: [
        'yes',
        'true'
    ].includes(String(process.env.TRACING_ENABLED).toLowerCase())
});
const mongoOptionStr = process.env.MONGO_OPTIONS;
if (typeof mongoOptionStr !== 'undefined') {
    try {
        const mongoOptions = JSON.parse(mongoOptionStr);
        Object.assign(mongoConnectionOptions, mongoOptions);
    } catch (error) {
        throw new Error('Invalid MONGO_OPTIONS environment variable: must be valid JSON.', {
            cause: error
        });
    }
}
if (Object.keys(mongoConnectionOptions).length > 0) {
    Mongo.setConnectionOptions(mongoConnectionOptions);
}
process.env.HTTP_FORWARDED_COUNT = process.env.HTTP_FORWARDED_COUNT || '1';
// Just print to logs if in TEST_MODE due to a bug in Meteor 2.5: TypeError: Cannot read property '_syncSendMail' of null
if (process.env.TEST_MODE === 'true' || process.env.TEST_MODE === 'api') {
    Email.sendAsync = function _sendAsync(options) {
        return _async_to_generator(function*() {
            console.log('Email.sendAsync', options);
        })();
    };
} else if (process.env.NODE_ENV !== 'development') {
    // Send emails to a "fake" stream instead of print them in console in case MAIL_URL or SMTP is not configured
    const stream = new PassThrough();
    stream.on('data', ()=>{});
    stream.on('end', ()=>{});
    const { sendAsync } = Email;
    Email.sendAsync = function _sendAsync(options) {
        return sendAsync.call(this, _object_spread({
            stream
        }, options));
    };
}
//*/
__reifyAsyncResult__();} catch (_reifyError) { __reifyAsyncResult__(_reifyError); }}, { self: this, async: false });
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}}}}}},{
  "extensions": [
    ".js",
    ".json"
  ]
});


/* Exports */
return {
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/rocketchat:mongo-config/server/index.js"
  ],
  mainModulePath: "/node_modules/meteor/rocketchat:mongo-config/server/index.js"
}});

//# sourceURL=meteor://💻app/packages/rocketchat_mongo-config.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvcm9ja2V0Y2hhdDptb25nby1jb25maWcvc2VydmVyL2luZGV4LmpzIl0sIm5hbWVzIjpbIlBhY2thZ2UiLCJ0bHMiLCJERUZBVUxUX0VDREhfQ1VSVkUiLCJtb25nb0Nvbm5lY3Rpb25PcHRpb25zIiwicHJvY2VzcyIsImVudiIsIk1PTkdPX1VSTCIsImluY2x1ZGVzIiwicmV0cnlXcml0ZXMiLCJpZ25vcmVVbmRlZmluZWQiLCJtb25pdG9yQ29tbWFuZHMiLCJTdHJpbmciLCJUUkFDSU5HX0VOQUJMRUQiLCJ0b0xvd2VyQ2FzZSIsIm1vbmdvT3B0aW9uU3RyIiwiTU9OR09fT1BUSU9OUyIsIm1vbmdvT3B0aW9ucyIsIkpTT04iLCJwYXJzZSIsIk9iamVjdCIsImFzc2lnbiIsImVycm9yIiwiRXJyb3IiLCJjYXVzZSIsImtleXMiLCJsZW5ndGgiLCJNb25nbyIsInNldENvbm5lY3Rpb25PcHRpb25zIiwiSFRUUF9GT1JXQVJERURfQ09VTlQiLCJURVNUX01PREUiLCJFbWFpbCIsInNlbmRBc3luYyIsIl9zZW5kQXN5bmMiLCJvcHRpb25zIiwiY29uc29sZSIsImxvZyIsIk5PREVfRU5WIiwic3RyZWFtIiwiUGFzc1Rocm91Z2giLCJvbiIsImNhbGwiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFzQjtBQUNlO0FBRUE7QUFDQTtBQUVyQyxpREFBaUQ7QUFDakRBLE9BQU8sQ0FBQyxnQkFBZ0IsR0FBRyxDQUFDO0FBRTVCLHdGQUF3RjtBQUN4RixxREFBcUQ7QUFDckQsOENBQThDO0FBQzlDLDRDQUE0QztBQUM1QywyREFBMkQ7QUFDM0RDLElBQUlDLGtCQUFrQixHQUFHO0FBRXpCLE1BQU1DLHlCQUF5Qix3Q0FFMUIsQ0FBQ0MsUUFBUUMsR0FBRyxDQUFDQyxTQUFTLENBQUNDLFFBQVEsQ0FBQyxrQkFBa0I7SUFBRUMsYUFBYTtBQUFNO0lBQzNFQyxpQkFBaUI7SUFFakIsaUdBQWlHO0lBQ2pHQyxpQkFBaUI7UUFBQztRQUFPO0tBQU8sQ0FBQ0gsUUFBUSxDQUFDSSxPQUFPUCxRQUFRQyxHQUFHLENBQUNPLGVBQWUsRUFBRUMsV0FBVzs7QUFHMUYsTUFBTUMsaUJBQWlCVixRQUFRQyxHQUFHLENBQUNVLGFBQWE7QUFDaEQsSUFBSSxPQUFPRCxtQkFBbUIsYUFBYTtJQUMxQyxJQUFJO1FBQ0gsTUFBTUUsZUFBZUMsS0FBS0MsS0FBSyxDQUFDSjtRQUNoQ0ssT0FBT0MsTUFBTSxDQUFDakIsd0JBQXdCYTtJQUN2QyxFQUFFLE9BQU9LLE9BQU87UUFDZixNQUFNLElBQUlDLE1BQU0sbUVBQW1FO1lBQUVDLE9BQU9GO1FBQU07SUFDbkc7QUFDRDtBQUVBLElBQUlGLE9BQU9LLElBQUksQ0FBQ3JCLHdCQUF3QnNCLE1BQU0sR0FBRyxHQUFHO0lBQ25EQyxNQUFNQyxvQkFBb0IsQ0FBQ3hCO0FBQzVCO0FBRUFDLFFBQVFDLEdBQUcsQ0FBQ3VCLG9CQUFvQixHQUFHeEIsUUFBUUMsR0FBRyxDQUFDdUIsb0JBQW9CLElBQUk7QUFFdkUseUhBQXlIO0FBQ3pILElBQUt4QixRQUFRQyxHQUFHLENBQUN3QixTQUFTLEtBQUssVUFBVXpCLFFBQVFDLEdBQUcsQ0FBQ3dCLFNBQVMsS0FBSyxPQUFRO0lBQzFFQyxNQUFNQyxTQUFTLEdBQUcsU0FBZUMsV0FBV0MsT0FBTzs7WUFDbERDLFFBQVFDLEdBQUcsQ0FBQyxtQkFBbUJGO1FBQ2hDOztBQUNELE9BQU8sSUFBSTdCLFFBQVFDLEdBQUcsQ0FBQytCLFFBQVEsS0FBSyxlQUFlO0lBQ2xELDZHQUE2RztJQUM3RyxNQUFNQyxTQUFTLElBQUlDO0lBQ25CRCxPQUFPRSxFQUFFLENBQUMsUUFBUSxLQUFPO0lBQ3pCRixPQUFPRSxFQUFFLENBQUMsT0FBTyxLQUFPO0lBRXhCLE1BQU0sRUFBRVIsU0FBUyxFQUFFLEdBQUdEO0lBQ3RCQSxNQUFNQyxTQUFTLEdBQUcsU0FBU0MsV0FBV0MsT0FBTztRQUM1QyxPQUFPRixVQUFVUyxJQUFJLENBQUMsSUFBSSxFQUFFO1lBQUVIO1dBQVdKO0lBQzFDO0FBQ0QiLCJmaWxlIjoiL3BhY2thZ2VzL3JvY2tldGNoYXRfbW9uZ28tY29uZmlnLmpzIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHRscyBmcm9tICd0bHMnO1xuaW1wb3J0IHsgUGFzc1Rocm91Z2ggfSBmcm9tICdzdHJlYW0nO1xuXG5pbXBvcnQgeyBFbWFpbCB9IGZyb20gJ21ldGVvci9lbWFpbCc7XG5pbXBvcnQgeyBNb25nbyB9IGZyb20gJ21ldGVvci9tb25nbyc7XG5cbi8vIHdlIGFsd2F5cyB3YW50IE1ldGVvciB0byBkaXNhYmxlIG9wbG9nIHRhaWxpbmdcblBhY2thZ2VbJ2Rpc2FibGUtb3Bsb2cnXSA9IHt9O1xuXG4vLyBGSVggRm9yIFRMUyBlcnJvciBzZWUgbW9yZSBoZXJlIGh0dHBzOi8vZ2l0aHViLmNvbS9Sb2NrZXRDaGF0L1JvY2tldC5DaGF0L2lzc3Vlcy85MzE2XG4vLyBUT0RPOiBSZW1vdmUgYWZ0ZXIgTm9kZUpTIGZpeCBpdCwgbW9yZSBpbmZvcm1hdGlvblxuLy8gaHR0cHM6Ly9naXRodWIuY29tL25vZGVqcy9ub2RlL2lzc3Vlcy8xNjE5NlxuLy8gaHR0cHM6Ly9naXRodWIuY29tL25vZGVqcy9ub2RlL3B1bGwvMTY4NTNcbi8vIFRoaXMgaXMgZml4ZWQgaW4gTm9kZSAxMCwgYnV0IHRoaXMgc3VwcG9ydHMgTFRTIHZlcnNpb25zXG50bHMuREVGQVVMVF9FQ0RIX0NVUlZFID0gJ2F1dG8nO1xuXG5jb25zdCBtb25nb0Nvbm5lY3Rpb25PcHRpb25zID0ge1xuXHQvLyBhZGQgcmV0cnlXcml0ZXM9ZmFsc2UgaWYgbm90IHByZXNlbnQgaW4gTU9OR09fVVJMXG5cdC4uLighcHJvY2Vzcy5lbnYuTU9OR09fVVJMLmluY2x1ZGVzKCdyZXRyeVdyaXRlcycpICYmIHsgcmV0cnlXcml0ZXM6IGZhbHNlIH0pLFxuXHRpZ25vcmVVbmRlZmluZWQ6IGZhbHNlLFxuXG5cdC8vIFRPRE8gaWRlYWxseSB3ZSBzaG91bGQgY2FsbCBpc1RyYWNpbmdFbmFibGVkKCksIGJ1dCBzaW5jZSB0aGlzIGlzIGEgTWV0ZW9yIHBhY2thZ2Ugd2UgY2FuJ3QgOi9cblx0bW9uaXRvckNvbW1hbmRzOiBbJ3llcycsICd0cnVlJ10uaW5jbHVkZXMoU3RyaW5nKHByb2Nlc3MuZW52LlRSQUNJTkdfRU5BQkxFRCkudG9Mb3dlckNhc2UoKSksXG59O1xuXG5jb25zdCBtb25nb09wdGlvblN0ciA9IHByb2Nlc3MuZW52Lk1PTkdPX09QVElPTlM7XG5pZiAodHlwZW9mIG1vbmdvT3B0aW9uU3RyICE9PSAndW5kZWZpbmVkJykge1xuXHR0cnkge1xuXHRcdGNvbnN0IG1vbmdvT3B0aW9ucyA9IEpTT04ucGFyc2UobW9uZ29PcHRpb25TdHIpO1xuXHRcdE9iamVjdC5hc3NpZ24obW9uZ29Db25uZWN0aW9uT3B0aW9ucywgbW9uZ29PcHRpb25zKTtcblx0fSBjYXRjaCAoZXJyb3IpIHtcblx0XHR0aHJvdyBuZXcgRXJyb3IoJ0ludmFsaWQgTU9OR09fT1BUSU9OUyBlbnZpcm9ubWVudCB2YXJpYWJsZTogbXVzdCBiZSB2YWxpZCBKU09OLicsIHsgY2F1c2U6IGVycm9yIH0pO1xuXHR9XG59XG5cbmlmIChPYmplY3Qua2V5cyhtb25nb0Nvbm5lY3Rpb25PcHRpb25zKS5sZW5ndGggPiAwKSB7XG5cdE1vbmdvLnNldENvbm5lY3Rpb25PcHRpb25zKG1vbmdvQ29ubmVjdGlvbk9wdGlvbnMpO1xufVxuXG5wcm9jZXNzLmVudi5IVFRQX0ZPUldBUkRFRF9DT1VOVCA9IHByb2Nlc3MuZW52LkhUVFBfRk9SV0FSREVEX0NPVU5UIHx8ICcxJztcblxuLy8gSnVzdCBwcmludCB0byBsb2dzIGlmIGluIFRFU1RfTU9ERSBkdWUgdG8gYSBidWcgaW4gTWV0ZW9yIDIuNTogVHlwZUVycm9yOiBDYW5ub3QgcmVhZCBwcm9wZXJ0eSAnX3N5bmNTZW5kTWFpbCcgb2YgbnVsbFxuaWYgKChwcm9jZXNzLmVudi5URVNUX01PREUgPT09ICd0cnVlJyB8fCBwcm9jZXNzLmVudi5URVNUX01PREUgPT09ICdhcGknKSkge1xuXHRFbWFpbC5zZW5kQXN5bmMgPSBhc3luYyBmdW5jdGlvbiBfc2VuZEFzeW5jKG9wdGlvbnMpIHtcblx0XHRjb25zb2xlLmxvZygnRW1haWwuc2VuZEFzeW5jJywgb3B0aW9ucyk7XG5cdH07XG59IGVsc2UgaWYgKHByb2Nlc3MuZW52Lk5PREVfRU5WICE9PSAnZGV2ZWxvcG1lbnQnKSB7XG5cdC8vIFNlbmQgZW1haWxzIHRvIGEgXCJmYWtlXCIgc3RyZWFtIGluc3RlYWQgb2YgcHJpbnQgdGhlbSBpbiBjb25zb2xlIGluIGNhc2UgTUFJTF9VUkwgb3IgU01UUCBpcyBub3QgY29uZmlndXJlZFxuXHRjb25zdCBzdHJlYW0gPSBuZXcgUGFzc1Rocm91Z2goKTtcblx0c3RyZWFtLm9uKCdkYXRhJywgKCkgPT4ge30pO1xuXHRzdHJlYW0ub24oJ2VuZCcsICgpID0+IHt9KTtcblxuXHRjb25zdCB7IHNlbmRBc3luYyB9ID0gRW1haWw7XG5cdEVtYWlsLnNlbmRBc3luYyA9IGZ1bmN0aW9uIF9zZW5kQXN5bmMob3B0aW9ucykge1xuXHRcdHJldHVybiBzZW5kQXN5bmMuY2FsbCh0aGlzLCB7IHN0cmVhbSwgLi4ub3B0aW9ucyB9KTtcblx0fTtcbn1cbiJdfQ==
