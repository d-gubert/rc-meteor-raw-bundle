Package["core-runtime"].queue("email",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var ECMAScript = Package.ecmascript.ECMAScript;
var Log = Package.logging.Log;
var Hook = Package['callback-hook'].Hook;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

/* Package-scope variables */
var Email, EmailInternals, EmailTest;

var require = meteorInstall({"node_modules":{"meteor":{"email":{"email.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// packages/email/email.js                                                                                           //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {"use strict"; try {module.export({Email:()=>Email,EmailTest:()=>EmailTest,EmailInternals:()=>EmailInternals},true);let Meteor;module.link('meteor/meteor',{Meteor(v){Meteor=v}},0);let Log;module.link('meteor/logging',{Log(v){Log=v}},1);let Hook;module.link('meteor/callback-hook',{Hook(v){Hook=v}},2);let url;module.link('url',{default(v){url=v}},3);let nodemailer;module.link('nodemailer',{default(v){nodemailer=v}},4);let wellKnow;module.link('nodemailer/lib/well-known',{default(v){wellKnow=v}},5);let openpgpEncrypt;module.link('nodemailer-openpgp',{openpgpEncrypt(v){openpgpEncrypt=v}},6);if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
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







const Email = {};
const EmailTest = {};
const EmailInternals = {
    NpmModules: {
        mailcomposer: {
            version: Npm.require('nodemailer/package.json').version,
            module: Npm.require('nodemailer/lib/mail-composer')
        },
        nodemailer: {
            version: Npm.require('nodemailer/package.json').version,
            module: Npm.require('nodemailer')
        }
    }
};
const MailComposer = EmailInternals.NpmModules.mailcomposer.module;
const makeTransport = function(mailUrlString, options) {
    const mailUrl = new URL(mailUrlString);
    if (mailUrl.protocol !== 'smtp:' && mailUrl.protocol !== 'smtps:') {
        throw new Error('Email protocol in $MAIL_URL (' + mailUrlString + ") must be 'smtp' or 'smtps'");
    }
    if (mailUrl.protocol === 'smtp:' && mailUrl.port === '465') {
        Log.debug("The $MAIL_URL is 'smtp://...:465'.  " + "You probably want 'smtps://' (The 's' enables TLS/SSL) " + "since '465' is typically a secure port.");
    }
    // Allow overriding pool setting, but default to true.
    if (!mailUrl.query) {
        mailUrl.query = {};
    }
    if (!mailUrl.query.pool) {
        mailUrl.query.pool = 'true';
    }
    const transport = nodemailer.createTransport(url.format(mailUrl));
    if ((options === null || options === void 0 ? void 0 : options.encryptionKeys) || (options === null || options === void 0 ? void 0 : options.shouldSign)) {
        transport.use('stream', openpgpEncrypt(options));
    }
    return transport;
};
// More info: https://nodemailer.com/smtp/well-known/
const knownHostsTransport = function(settings = undefined, url = undefined, options) {
    let service, user, password;
    const hasSettings = settings && Object.keys(settings).length;
    if (url && !hasSettings) {
        let host = url.split(':')[0];
        const urlObject = new URL(url);
        if (host === 'http' || host === 'https') {
            // Look to hostname for service
            host = urlObject.hostname;
            user = urlObject.username;
            password = urlObject.password;
        } else if (urlObject.protocol && urlObject.username && urlObject.password) {
            // We have some data from urlObject
            host = urlObject.protocol.split(':')[0];
            user = urlObject.username;
            password = urlObject.password;
        } else {
            var _urlObject_pathname_substring;
            // We need to disect the URL ourselves to get the data
            // First get rid of the leading '//' and split to username and the rest
            const temp = (_urlObject_pathname_substring = urlObject.pathname.substring(2)) === null || _urlObject_pathname_substring === void 0 ? void 0 : _urlObject_pathname_substring.split(':');
            user = temp[0];
            // Now we split by '@' to get password and hostname
            const temp2 = temp[1].split('@');
            password = temp2[0];
            host = temp2[1];
        }
        service = host;
    }
    if (!wellKnow((settings === null || settings === void 0 ? void 0 : settings.service) || service)) {
        throw new Error('Could not recognize e-mail service. See list at https://nodemailer.com/smtp/well-known/ for services that we can configure for you.');
    }
    const transport = nodemailer.createTransport({
        service: (settings === null || settings === void 0 ? void 0 : settings.service) || service,
        auth: {
            user: (settings === null || settings === void 0 ? void 0 : settings.user) || user,
            pass: (settings === null || settings === void 0 ? void 0 : settings.password) || password
        }
    });
    if ((options === null || options === void 0 ? void 0 : options.encryptionKeys) || (options === null || options === void 0 ? void 0 : options.shouldSign)) {
        transport.use('stream', openpgpEncrypt(options));
    }
    return transport;
};
EmailTest.knowHostsTransport = knownHostsTransport;
const getTransport = function(options) {
    var _Meteor_settings_packages;
    const packageSettings = ((_Meteor_settings_packages = Meteor.settings.packages) === null || _Meteor_settings_packages === void 0 ? void 0 : _Meteor_settings_packages.email) || {};
    // We delay this check until the first call to Email.send, in case someone
    // set process.env.MAIL_URL in startup code. Then we store in a cache until
    // process.env.MAIL_URL changes.
    const url = process.env.MAIL_URL;
    if (globalThis.cacheKey === undefined || globalThis.cacheKey !== url || globalThis.cacheKey !== packageSettings.service || globalThis.cacheKey !== 'settings') {
        if (packageSettings.service && wellKnow(packageSettings.service) || url && wellKnow(new URL(url).hostname) || wellKnow((url === null || url === void 0 ? void 0 : url.split(':')[0]) || '')) {
            globalThis.cacheKey = packageSettings.service || 'settings';
            globalThis.cache = knownHostsTransport(packageSettings, url, options);
        } else {
            globalThis.cacheKey = url;
            globalThis.cache = url ? makeTransport(url, options) : null;
        }
    }
    return globalThis.cache;
};
let nextDevModeMailId = 0;
EmailTest._getAndIncNextDevModeMailId = function() {
    return nextDevModeMailId++;
};
// Testing hooks
EmailTest.resetNextDevModeMailId = function() {
    nextDevModeMailId = 0;
};
const devModeSendAsync = function(mail, options) {
    const stream = (options === null || options === void 0 ? void 0 : options.stream) || process.stdout;
    return new Promise((resolve, reject)=>{
        let devModeMailId = EmailTest._getAndIncNextDevModeMailId();
        // This approach does not prevent other writers to stdout from interleaving.
        const output = [
            '====== BEGIN MAIL #' + devModeMailId + ' ======\n'
        ];
        output.push('(Mail not sent; to enable sending, set the MAIL_URL ' + 'environment variable.)\n');
        const readStream = new MailComposer(mail).compile().createReadStream();
        readStream.on('data', (buffer)=>{
            output.push(buffer.toString());
        });
        readStream.on('end', function() {
            output.push('====== END MAIL #' + devModeMailId + ' ======\n');
            stream.write(output.join(''), ()=>resolve());
        });
        readStream.on('error', (err)=>reject(err));
    });
};
const sendHooks = new Hook();
/**
 * @summary Hook that runs before email is sent.
 * @locus Server
 *
 * @param f {function} receives the arguments to Email.send and should return true to go
 * ahead and send the email (or at least, try subsequent hooks), or
 * false to skip sending.
 * @returns {{ stop: function, callback: function }}
 */ Email.hookSend = function(f) {
    return sendHooks.register(f);
};
/**
 * @summary Overrides sending function with your own.
 * @locus Server
 * @since 2.2
 * @param f {function} function that will receive options from the send function and under `packageSettings` will
 * include the package settings from Meteor.settings.packages.email for your custom transport to access.
 */ Email.customTransport = undefined;
/**
 * @summary Send an email with asyncronous method. Capture  Throws an `Error` on failure to contact mail server
 * or if mail server returns an error. All fields should match
 * [RFC5322](http://tools.ietf.org/html/rfc5322) specification.
 *
 * If the `MAIL_URL` environment variable is set, actually sends the email.
 * Otherwise, prints the contents of the email to standard out.
 *
 * Note that this package is based on **nodemailer**, so make sure to refer to
 * [the documentation](http://nodemailer.com/)
 * when using the `attachments` or `mailComposer` options.
 *
 * @locus Server
 * @return {Promise}
 * @param {Object} options
 * @param {String} options.from "From:" address (required)
 * @param {String|String[]} options.to,cc,bcc,replyTo
 *   "To:", "Cc:", "Bcc:", and "Reply-To:" addresses
 * @param {String} [options.inReplyTo] Message-ID this message is replying to
 * @param {String|String[]} [options.references] Array (or space-separated string) of Message-IDs to refer to
 * @param {String} [options.messageId] Message-ID for this message; otherwise, will be set to a random value
 * @param {String} [options.subject]  "Subject:" line
 * @param {String} [options.text|html] Mail body (in plain text and/or HTML)
 * @param {String} [options.watchHtml] Mail body in HTML specific for Apple Watch
 * @param {String} [options.icalEvent] iCalendar event attachment
 * @param {Object} [options.headers] Dictionary of custom headers - e.g. `{ "header name": "header value" }`. To set an object under a header name, use `JSON.stringify` - e.g. `{ "header name": JSON.stringify({ tracking: { level: 'full' } }) }`.
 * @param {Object[]} [options.attachments] Array of attachment objects, as
 * described in the [nodemailer documentation](https://nodemailer.com/message/attachments/).
 * @param {MailComposer} [options.mailComposer] A [MailComposer](https://nodemailer.com/extras/mailcomposer/#e-mail-message-fields)
 * object representing the message to be sent.  Overrides all other options.
 * You can create a `MailComposer` object via
 * `new EmailInternals.NpmModules.mailcomposer.module`.
 */ Email.sendAsync = function(options) {
    return _async_to_generator(function*() {
        var _Meteor_settings_packages;
        const email = options.mailComposer ? options.mailComposer.mail : options;
        let send = true;
        yield sendHooks.forEachAsync((sendHook)=>_async_to_generator(function*() {
                send = yield sendHook(email);
                return send;
            })());
        if (!send) {
            return;
        }
        if (Email.customTransport) {
            var _Meteor_settings_packages1;
            const packageSettings = ((_Meteor_settings_packages1 = Meteor.settings.packages) === null || _Meteor_settings_packages1 === void 0 ? void 0 : _Meteor_settings_packages1.email) || {};
            return Email.customTransport(_object_spread({
                packageSettings
            }, email));
        }
        const mailUrlEnv = process.env.MAIL_URL;
        const mailUrlSettings = (_Meteor_settings_packages = Meteor.settings.packages) === null || _Meteor_settings_packages === void 0 ? void 0 : _Meteor_settings_packages.email;
        if (Meteor.isProduction && !mailUrlEnv && !mailUrlSettings) {
            // This check is mostly necessary when using the flag --production when running locally.
            // And it works as a reminder to properly set the mail URL when running locally.
            throw new Error('You have not provided a mail URL. You can provide it by using the environment variable MAIL_URL or your settings. You can read more about it here: https://docs.meteor.com/api/email.html.');
        }
        if (mailUrlEnv || mailUrlSettings) {
            return getTransport().sendMail(email);
        }
        return devModeSendAsync(email, options);
    })();
};
/**
 * @deprecated
 * @summary Send an email with asyncronous method. Capture  Throws an `Error` on failure to contact mail server
 * or if mail server returns an error. All fields should match
 * [RFC5322](http://tools.ietf.org/html/rfc5322) specification.
 *
 * If the `MAIL_URL` environment variable is set, actually sends the email.
 * Otherwise, prints the contents of the email to standard out.
 *
 * Note that this package is based on **nodemailer**, so make sure to refer to
 * [the documentation](http://nodemailer.com/)
 * when using the `attachments` or `mailComposer` options.
 *
 * @locus Server
 * @return {Promise}
 * @param {Object} options
 * @param {String} options.from "From:" address (required)
 * @param {String|String[]} options.to,cc,bcc,replyTo
 *   "To:", "Cc:", "Bcc:", and "Reply-To:" addresses
 * @param {String} [options.inReplyTo] Message-ID this message is replying to
 * @param {String|String[]} [options.references] Array (or space-separated string) of Message-IDs to refer to
 * @param {String} [options.messageId] Message-ID for this message; otherwise, will be set to a random value
 * @param {String} [options.subject]  "Subject:" line
 * @param {String} [options.text|html] Mail body (in plain text and/or HTML)
 * @param {String} [options.watchHtml] Mail body in HTML specific for Apple Watch
 * @param {String} [options.icalEvent] iCalendar event attachment
 * @param {Object} [options.headers] Dictionary of custom headers - e.g. `{ "header name": "header value" }`. To set an object under a header name, use `JSON.stringify` - e.g. `{ "header name": JSON.stringify({ tracking: { level: 'full' } }) }`.
 * @param {Object[]} [options.attachments] Array of attachment objects, as
 * described in the [nodemailer documentation](https://nodemailer.com/message/attachments/).
 * @param {MailComposer} [options.mailComposer] A [MailComposer](https://nodemailer.com/extras/mailcomposer/#e-mail-message-fields)
 * object representing the message to be sent.  Overrides all other options.
 * You can create a `MailComposer` object via
 * `new EmailInternals.NpmModules.mailcomposer.module`.
 * @param {String} [options.encryptionKeys] An array that holds the public keys used to encrypt.
 * @param {String} [options.shouldSign] Enables you to allow or disallow email signing.
*/ Email.send = function(options) {
    Email.sendAsync(options).then(()=>console.warn(`Email.send is no longer recommended, you should use Email.sendAsync`)).catch((e)=>console.error(`Email.send is no longer recommended and an error happened`, e));
};
//*/
__reifyAsyncResult__();} catch (_reifyError) { __reifyAsyncResult__(_reifyError); }}, { self: this, async: false });
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"node_modules":{"nodemailer":{"package.json":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// node_modules/meteor/email/node_modules/nodemailer/package.json                                                    //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
module.exports = {
  "name": "nodemailer",
  "version": "6.9.10",
  "main": "lib/nodemailer.js"
};

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"lib":{"nodemailer.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// node_modules/meteor/email/node_modules/nodemailer/lib/nodemailer.js                                               //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
module.useNode();
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"well-known":{"index.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// node_modules/meteor/email/node_modules/nodemailer/lib/well-known/index.js                                         //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
module.useNode();
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}}}},"nodemailer-openpgp":{"package.json":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// node_modules/meteor/email/node_modules/nodemailer-openpgp/package.json                                            //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
module.exports = {
  "name": "nodemailer-openpgp",
  "version": "2.2.1",
  "main": "lib/nodemailer-openpgp"
};

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"lib":{"nodemailer-openpgp.js":function module(require,exports,module){

///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                   //
// node_modules/meteor/email/node_modules/nodemailer-openpgp/lib/nodemailer-openpgp.js                               //
//                                                                                                                   //
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                     //
module.useNode();
///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}}}}}}}},{
  "extensions": [
    ".js",
    ".json"
  ]
});


/* Exports */
return {
  export: function () { return {
      Email: Email,
      EmailInternals: EmailInternals,
      EmailTest: EmailTest
    };},
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/email/email.js"
  ],
  mainModulePath: "/node_modules/meteor/email/email.js"
}});

//# sourceURL=meteor://💻app/packages/email.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvZW1haWwvZW1haWwuanMiXSwibmFtZXMiOlsiRW1haWwiLCJFbWFpbFRlc3QiLCJFbWFpbEludGVybmFscyIsIk5wbU1vZHVsZXMiLCJtYWlsY29tcG9zZXIiLCJ2ZXJzaW9uIiwiTnBtIiwicmVxdWlyZSIsIm1vZHVsZSIsIm5vZGVtYWlsZXIiLCJNYWlsQ29tcG9zZXIiLCJtYWtlVHJhbnNwb3J0IiwibWFpbFVybFN0cmluZyIsIm9wdGlvbnMiLCJtYWlsVXJsIiwiVVJMIiwicHJvdG9jb2wiLCJFcnJvciIsInBvcnQiLCJMb2ciLCJkZWJ1ZyIsInF1ZXJ5IiwicG9vbCIsInRyYW5zcG9ydCIsImNyZWF0ZVRyYW5zcG9ydCIsInVybCIsImZvcm1hdCIsImVuY3J5cHRpb25LZXlzIiwic2hvdWxkU2lnbiIsInVzZSIsIm9wZW5wZ3BFbmNyeXB0Iiwia25vd25Ib3N0c1RyYW5zcG9ydCIsInNldHRpbmdzIiwidW5kZWZpbmVkIiwic2VydmljZSIsInVzZXIiLCJwYXNzd29yZCIsImhhc1NldHRpbmdzIiwiT2JqZWN0Iiwia2V5cyIsImxlbmd0aCIsImhvc3QiLCJzcGxpdCIsInVybE9iamVjdCIsImhvc3RuYW1lIiwidXNlcm5hbWUiLCJ0ZW1wIiwicGF0aG5hbWUiLCJzdWJzdHJpbmciLCJ0ZW1wMiIsIndlbGxLbm93IiwiYXV0aCIsInBhc3MiLCJrbm93SG9zdHNUcmFuc3BvcnQiLCJnZXRUcmFuc3BvcnQiLCJNZXRlb3IiLCJwYWNrYWdlU2V0dGluZ3MiLCJwYWNrYWdlcyIsImVtYWlsIiwicHJvY2VzcyIsImVudiIsIk1BSUxfVVJMIiwiZ2xvYmFsVGhpcyIsImNhY2hlS2V5IiwiY2FjaGUiLCJuZXh0RGV2TW9kZU1haWxJZCIsIl9nZXRBbmRJbmNOZXh0RGV2TW9kZU1haWxJZCIsInJlc2V0TmV4dERldk1vZGVNYWlsSWQiLCJkZXZNb2RlU2VuZEFzeW5jIiwibWFpbCIsInN0cmVhbSIsInN0ZG91dCIsIlByb21pc2UiLCJyZXNvbHZlIiwicmVqZWN0IiwiZGV2TW9kZU1haWxJZCIsIm91dHB1dCIsInB1c2giLCJyZWFkU3RyZWFtIiwiY29tcGlsZSIsImNyZWF0ZVJlYWRTdHJlYW0iLCJvbiIsImJ1ZmZlciIsInRvU3RyaW5nIiwid3JpdGUiLCJqb2luIiwiZXJyIiwic2VuZEhvb2tzIiwiSG9vayIsImhvb2tTZW5kIiwiZiIsInJlZ2lzdGVyIiwiY3VzdG9tVHJhbnNwb3J0Iiwic2VuZEFzeW5jIiwibWFpbENvbXBvc2VyIiwic2VuZCIsImZvckVhY2hBc3luYyIsInNlbmRIb29rIiwibWFpbFVybEVudiIsIm1haWxVcmxTZXR0aW5ncyIsImlzUHJvZHVjdGlvbiIsInNlbmRNYWlsIiwidGhlbiIsImNvbnNvbGUiLCJ3YXJuIiwiY2F0Y2giLCJlIiwiZXJyb3IiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBdUM7QUFDRjtBQUNPO0FBRXRCO0FBQ2M7QUFDYTtBQUNHO0FBRXBELE9BQU8sTUFBTUEsSUFBVztBQUN4QixPQUFPLE1BQU1DLFFBQWU7QUFFNUIsT0FBTyxNQUFNQyxXQUFpQjtJQUM1QkMsWUFBWTtRQUNWQyxjQUFjO1lBQ1pDLFNBQVNDLElBQUlDLE9BQU8sQ0FBQywyQkFBMkJGLE9BQU87WUFDdkRHLFFBQVFGLElBQUlDLE9BQU8sQ0FBQztRQUN0QjtRQUNBRSxZQUFZO1lBQ1ZKLFNBQVNDLElBQUlDLE9BQU8sQ0FBQywyQkFBMkJGLE9BQU87WUFDdkRHLFFBQVFGLElBQUlDLE9BQU8sQ0FBQztRQUN0QjtJQUNGO0FBQ0YsRUFBRTtBQUVGLE1BQU1HLGVBQWVSLGVBQWVDLFVBQVUsQ0FBQ0MsWUFBWSxDQUFDSSxNQUFNO0FBRWxFLE1BQU1HLGdCQUFnQixTQUFVQyxhQUFhLEVBQUVDLE9BQU87SUFDcEQsTUFBTUMsVUFBVSxJQUFJQyxJQUFJSDtJQUV4QixJQUFJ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QUFLLEtBQUksQ0FBQztZQUM1RCxPQUFPMUQsTUFBTTRGLGVBQWUsQ0FBQztnQkFBRXBDO2VBQW9CRTtRQUNyRDtRQUVBLE1BQU13QyxhQUFhdkMsUUFBUUMsR0FBRyxDQUFDQyxRQUFRO1FBQ3ZDLE1BQU1zQyxtQkFBa0I1QyxtQ0FBT3ZCLFFBQVEsQ0FBQ3lCLFFBQVEsY0FBeEJGLDBFQUEwQkcsS0FBSztRQUV2RCxJQUFJSCxPQUFPNkMsWUFBWSxJQUFJLENBQUNGLGNBQWMsQ0FBQ0MsaUJBQWlCO1lBQzFELHdGQUF3RjtZQUN4RixnRkFBZ0Y7WUFDaEYsTUFBTSxJQUFJbEYsTUFDUjtRQUVKO1FBRUEsSUFBSWlGLGNBQWNDLGlCQUFpQjtZQUNqQyxPQUFPN0MsZUFBZStDLFFBQVEsQ0FBQzNDO1FBQ2pDO1FBRUEsT0FBT1UsaUJBQWlCVixPQUFPN0M7SUFDakM7O0FBRUE7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBbUNBLEdBQ0FiLE1BQU0rRixJQUFJLEdBQUcsU0FBU2xGLE9BQU87SUFDM0JiLE1BQU02RixTQUFTLENBQUNoRixTQUNieUYsSUFBSSxDQUFDLElBQ0pDLFFBQVFDLElBQUksQ0FDVixDQUFDLG1FQUFtRSxDQUFDLEdBR3hFQyxLQUFLLENBQUNDLEtBQ0xILFFBQVFJLEtBQUssQ0FDWCxDQUFDLHlEQUF5RCxDQUFDLEVBQzNERDtBQUdSIiwiZmlsZSI6Ii9wYWNrYWdlcy9lbWFpbC5qcyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IE1ldGVvciB9IGZyb20gJ21ldGVvci9tZXRlb3InO1xuaW1wb3J0IHsgTG9nIH0gZnJvbSAnbWV0ZW9yL2xvZ2dpbmcnO1xuaW1wb3J0IHsgSG9vayB9IGZyb20gJ21ldGVvci9jYWxsYmFjay1ob29rJztcblxuaW1wb3J0IHVybCBmcm9tICd1cmwnO1xuaW1wb3J0IG5vZGVtYWlsZXIgZnJvbSAnbm9kZW1haWxlcic7XG5pbXBvcnQgd2VsbEtub3cgZnJvbSAnbm9kZW1haWxlci9saWIvd2VsbC1rbm93bic7XG5pbXBvcnQgeyBvcGVucGdwRW5jcnlwdCB9IGZyb20gJ25vZGVtYWlsZXItb3BlbnBncCc7XG5cbmV4cG9ydCBjb25zdCBFbWFpbCA9IHt9O1xuZXhwb3J0IGNvbnN0IEVtYWlsVGVzdCA9IHt9O1xuXG5leHBvcnQgY29uc3QgRW1haWxJbnRlcm5hbHMgPSB7XG4gIE5wbU1vZHVsZXM6IHtcbiAgICBtYWlsY29tcG9zZXI6IHtcbiAgICAgIHZlcnNpb246IE5wbS5yZXF1aXJlKCdub2RlbWFpbGVyL3BhY2thZ2UuanNvbicpLnZlcnNpb24sXG4gICAgICBtb2R1bGU6IE5wbS5yZXF1aXJlKCdub2RlbWFpbGVyL2xpYi9tYWlsLWNvbXBvc2VyJyksXG4gICAgfSxcbiAgICBub2RlbWFpbGVyOiB7XG4gICAgICB2ZXJzaW9uOiBOcG0ucmVxdWlyZSgnbm9kZW1haWxlci9wYWNrYWdlLmpzb24nKS52ZXJzaW9uLFxuICAgICAgbW9kdWxlOiBOcG0ucmVxdWlyZSgnbm9kZW1haWxlcicpLFxuICAgIH0sXG4gIH0sXG59O1xuXG5jb25zdCBNYWlsQ29tcG9zZXIgPSBFbWFpbEludGVybmFscy5OcG1Nb2R1bGVzLm1haWxjb21wb3Nlci5tb2R1bGU7XG5cbmNvbnN0IG1ha2VUcmFuc3BvcnQgPSBmdW5jdGlvbiAobWFpbFVybFN0cmluZywgb3B0aW9ucykge1xuICBjb25zdCBtYWlsVXJsID0gbmV3IFVSTChtYWlsVXJsU3RyaW5nKTtcblxuICBpZiAobWFpbFVybC5wcm90b2NvbCAhPT0gJ3NtdHA6JyAmJiBtYWlsVXJsLnByb3RvY29sICE9PSAnc210cHM6Jykge1xuICAgIHRocm93IG5ldyBFcnJvcihcbiAgICAgICdFbWFpbCBwcm90b2NvbCBpbiAkTUFJTF9VUkwgKCcgK1xuICAgICAgICBtYWlsVXJsU3RyaW5nICtcbiAgICAgICAgXCIpIG11c3QgYmUgJ3NtdHAnIG9yICdzbXRwcydcIlxuICAgICk7XG4gIH1cblxuICBpZiAobWFpbFVybC5wcm90b2NvbCA9PT0gJ3NtdHA6JyAmJiBtYWlsVXJsLnBvcnQgPT09ICc0NjUnKSB7XG4gICAgTG9nLmRlYnVnKFxuICAgICAgXCJUaGUgJE1BSUxfVVJMIGlzICdzbXRwOi8vLi4uOjQ2NScuICBcIiArXG4gICAgICAgIFwiWW91IHByb2JhYmx5IHdhbnQgJ3NtdHBzOi8vJyAoVGhlICdzJyBlbmFibGVzIFRMUy9TU0wpIFwiICtcbiAgICAgICAgXCJzaW5jZSAnNDY1JyBpcyB0eXBpY2FsbHkgYSBzZWN1cmUgcG9ydC5cIlxuICAgICk7XG4gIH1cblxuICAvLyBBbGxvdyBvdmVycmlkaW5nIHBvb2wgc2V0dGluZywgYnV0IGRlZmF1bHQgdG8gdHJ1ZS5cbiAgaWYgKCFtYWlsVXJsLnF1ZXJ5KSB7XG4gICAgbWFpbFVybC5xdWVyeSA9IHt9O1xuICB9XG5cbiAgaWYgKCFtYWlsVXJsLnF1ZXJ5LnBvb2wpIHtcbiAgICBtYWlsVXJsLnF1ZXJ5LnBvb2wgPSAndHJ1ZSc7XG4gIH1cblxuICBjb25zdCB0cmFuc3BvcnQgPSBub2RlbWFpbGVyLmNyZWF0ZVRyYW5zcG9ydCh1cmwuZm9ybWF0KG1haWxVcmwpKTtcbiAgaWYgKG9wdGlvbnM/LmVuY3J5cHRpb25LZXlzIHx8IG9wdGlvbnM/LnNob3VsZFNpZ24pIHtcbiAgICB0cmFuc3BvcnQudXNlKCdzdHJlYW0nLCBvcGVucGdwRW5jcnlwdChvcHRpb25zKSk7XG4gIH1cbiAgcmV0dXJuIHRyYW5zcG9ydDtcbn07XG5cbi8vIE1vcmUgaW5mbzogaHR0cHM6Ly9ub2RlbWFpbGVyLmNvbS9zbXRwL3dlbGwta25vd24vXG5jb25zdCBrbm93bkhvc3RzVHJhbnNwb3J0ID0gZnVuY3Rpb24gKHNldHRpbmdzID0gdW5kZWZpbmVkLCB1cmwgPSB1bmRlZmluZWQsIG9wdGlvbnMpIHtcbiAgbGV0IHNlcnZpY2UsIHVzZXIsIHBhc3N3b3JkO1xuXG4gIGNvbnN0IGhhc1NldHRpbmdzID0gc2V0dGluZ3MgJiYgT2JqZWN0LmtleXMoc2V0dGluZ3MpLmxlbmd0aDtcblxuICBpZiAodXJsICYmICFoYXNTZXR0aW5ncykge1xuICAgIGxldCBob3N0ID0gdXJsLnNwbGl0KCc6JylbMF07XG4gICAgY29uc3QgdXJsT2JqZWN0ID0gbmV3IFVSTCh1cmwpO1xuICAgIGlmIChob3N0ID09PSAnaHR0cCcgfHwgaG9zdCA9PT0gJ2h0dHBzJykge1xuICAgICAgLy8gTG9vayB0byBob3N0bmFtZSBmb3Igc2VydmljZVxuICAgICAgaG9zdCA9IHVybE9iamVjdC5ob3N0bmFtZTtcbiAgICAgIHVzZXIgPSB1cmxPYmplY3QudXNlcm5hbWU7XG4gICAgICBwYXNzd29yZCA9IHVybE9iamVjdC5wYXNzd29yZDtcbiAgICB9IGVsc2UgaWYgKHVybE9iamVjdC5wcm90b2NvbCAmJiB1cmxPYmplY3QudXNlcm5hbWUgJiYgdXJsT2JqZWN0LnBhc3N3b3JkKSB7XG4gICAgICAvLyBXZSBoYXZlIHNvbWUgZGF0YSBmcm9tIHVybE9iamVjdFxuICAgICAgaG9zdCA9IHVybE9iamVjdC5wcm90b2NvbC5zcGxpdCgnOicpWzBdO1xuICAgICAgdXNlciA9IHVybE9iamVjdC51c2VybmFtZTtcbiAgICAgIHBhc3N3b3JkID0gdXJsT2JqZWN0LnBhc3N3b3JkO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBXZSBuZWVkIHRvIGRpc2VjdCB0aGUgVVJMIG91cnNlbHZlcyB0byBnZXQgdGhlIGRhdGFcbiAgICAgIC8vIEZpcnN0IGdldCByaWQgb2YgdGhlIGxlYWRpbmcgJy8vJyBhbmQgc3BsaXQgdG8gdXNlcm5hbWUgYW5kIHRoZSByZXN0XG4gICAgICBjb25zdCB0ZW1wID0gdXJsT2JqZWN0LnBhdGhuYW1lLnN1YnN0cmluZygyKT8uc3BsaXQoJzonKTtcbiAgICAgIHVzZXIgPSB0ZW1wWzBdO1xuICAgICAgLy8gTm93IHdlIHNwbGl0IGJ5ICdAJyB0byBnZXQgcGFzc3dvcmQgYW5kIGhvc3RuYW1lXG4gICAgICBjb25zdCB0ZW1wMiA9IHRlbXBbMV0uc3BsaXQoJ0AnKTtcbiAgICAgIHBhc3N3b3JkID0gdGVtcDJbMF07XG4gICAgICBob3N0ID0gdGVtcDJbMV07XG4gICAgfVxuICAgIHNlcnZpY2UgPSBob3N0O1xuICB9XG5cbiAgaWYgKCF3ZWxsS25vdyhzZXR0aW5ncz8uc2VydmljZSB8fCBzZXJ2aWNlKSkge1xuICAgIHRocm93IG5ldyBFcnJvcihcbiAgICAgICdDb3VsZCBub3QgcmVjb2duaXplIGUtbWFpbCBzZXJ2aWNlLiBTZWUgbGlzdCBhdCBodHRwczovL25vZGVtYWlsZXIuY29tL3NtdHAvd2VsbC1rbm93bi8gZm9yIHNlcnZpY2VzIHRoYXQgd2UgY2FuIGNvbmZpZ3VyZSBmb3IgeW91LidcbiAgICApO1xuICB9XG5cbiAgY29uc3QgdHJhbnNwb3J0ID0gbm9kZW1haWxlci5jcmVhdGVUcmFuc3BvcnQoe1xuICAgIHNlcnZpY2U6IHNldHRpbmdzPy5zZXJ2aWNlIHx8IHNlcnZpY2UsXG4gICAgYXV0aDoge1xuICAgICAgdXNlcjogc2V0dGluZ3M/LnVzZXIgfHwgdXNlcixcbiAgICAgIHBhc3M6IHNldHRpbmdzPy5wYXNzd29yZCB8fCBwYXNzd29yZCxcbiAgICB9LFxuICB9KTtcblxuICBpZiAob3B0aW9ucz8uZW5jcnlwdGlvbktleXMgfHwgb3B0aW9ucz8uc2hvdWxkU2lnbikge1xuICAgIHRyYW5zcG9ydC51c2UoJ3N0cmVhbScsIG9wZW5wZ3BFbmNyeXB0KG9wdGlvbnMpKTtcbiAgfVxuICByZXR1cm4gdHJhbnNwb3J0O1xufTtcbkVtYWlsVGVzdC5rbm93SG9zdHNUcmFuc3BvcnQgPSBrbm93bkhvc3RzVHJhbnNwb3J0O1xuXG5jb25zdCBnZXRUcmFuc3BvcnQgPSBmdW5jdGlvbiAob3B0aW9ucykge1xuICBjb25zdCBwYWNrYWdlU2V0dGluZ3MgPSBNZXRlb3Iuc2V0dGluZ3MucGFja2FnZXM/LmVtYWlsIHx8IHt9O1xuICAvLyBXZSBkZWxheSB0aGlzIGNoZWNrIHVudGlsIHRoZSBmaXJzdCBjYWxsIHRvIEVtYWlsLnNlbmQsIGluIGNhc2Ugc29tZW9uZVxuICAvLyBzZXQgcHJvY2Vzcy5lbnYuTUFJTF9VUkwgaW4gc3RhcnR1cCBjb2RlLiBUaGVuIHdlIHN0b3JlIGluIGEgY2FjaGUgdW50aWxcbiAgLy8gcHJvY2Vzcy5lbnYuTUFJTF9VUkwgY2hhbmdlcy5cbiAgY29uc3QgdXJsID0gcHJvY2Vzcy5lbnYuTUFJTF9VUkw7XG4gIGlmIChcbiAgICBnbG9iYWxUaGlzLmNhY2hlS2V5ID09PSB1bmRlZmluZWQgfHxcbiAgICBnbG9iYWxUaGlzLmNhY2hlS2V5ICE9PSB1cmwgfHxcbiAgICBnbG9iYWxUaGlzLmNhY2hlS2V5ICE9PSBwYWNrYWdlU2V0dGluZ3Muc2VydmljZSB8fFxuICAgIGdsb2JhbFRoaXMuY2FjaGVLZXkgIT09ICdzZXR0aW5ncydcbiAgKSB7XG4gICAgaWYgKFxuICAgICAgKHBhY2thZ2VTZXR0aW5ncy5zZXJ2aWNlICYmIHdlbGxLbm93KHBhY2thZ2VTZXR0aW5ncy5zZXJ2aWNlKSkgfHxcbiAgICAgICh1cmwgJiYgd2VsbEtub3cobmV3IFVSTCh1cmwpLmhvc3RuYW1lKSkgfHxcbiAgICAgIHdlbGxLbm93KHVybD8uc3BsaXQoJzonKVswXSB8fCAnJylcbiAgICApIHtcbiAgICAgIGdsb2JhbFRoaXMuY2FjaGVLZXkgPSBwYWNrYWdlU2V0dGluZ3Muc2VydmljZSB8fCAnc2V0dGluZ3MnO1xuICAgICAgZ2xvYmFsVGhpcy5jYWNoZSA9IGtub3duSG9zdHNUcmFuc3BvcnQocGFja2FnZVNldHRpbmdzLCB1cmwsIG9wdGlvbnMpO1xuICAgIH0gZWxzZSB7XG4gICAgICBnbG9iYWxUaGlzLmNhY2hlS2V5ID0gdXJsO1xuICAgICAgZ2xvYmFsVGhpcy5jYWNoZSA9IHVybCA/IG1ha2VUcmFuc3BvcnQodXJsLCBvcHRpb25zKSA6IG51bGw7XG4gICAgfVxuICB9XG4gIHJldHVybiBnbG9iYWxUaGlzLmNhY2hlO1xufTtcblxubGV0IG5leHREZXZNb2RlTWFpbElkID0gMDtcblxuRW1haWxUZXN0Ll9nZXRBbmRJbmNOZXh0RGV2TW9kZU1haWxJZCA9IGZ1bmN0aW9uICgpIHtcbiAgcmV0dXJuIG5leHREZXZNb2RlTWFpbElkKys7XG59O1xuXG4vLyBUZXN0aW5nIGhvb2tzXG5FbWFpbFRlc3QucmVzZXROZXh0RGV2TW9kZU1haWxJZCA9IGZ1bmN0aW9uICgpIHtcbiAgbmV4dERldk1vZGVNYWlsSWQgPSAwO1xufTtcblxuY29uc3QgZGV2TW9kZVNlbmRBc3luYyA9IGZ1bmN0aW9uIChtYWlsLCBvcHRpb25zKSB7XG4gIGNvbnN0IHN0cmVhbSA9IG9wdGlvbnM/LnN0cmVhbSB8fCBwcm9jZXNzLnN0ZG91dDtcbiAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgZGV2TW9kZU1haWxJZCA9IEVtYWlsVGVzdC5fZ2V0QW5kSW5jTmV4dERldk1vZGVNYWlsSWQoKTtcblxuICAgIC8vIFRoaXMgYXBwcm9hY2ggZG9lcyBub3QgcHJldmVudCBvdGhlciB3cml0ZXJzIHRvIHN0ZG91dCBmcm9tIGludGVybGVhdmluZy5cbiAgICBjb25zdCBvdXRwdXQgPSBbJz09PT09PSBCRUdJTiBNQUlMICMnICsgZGV2TW9kZU1haWxJZCArICcgPT09PT09XFxuJ107XG4gICAgb3V0cHV0LnB1c2goXG4gICAgICAnKE1haWwgbm90IHNlbnQ7IHRvIGVuYWJsZSBzZW5kaW5nLCBzZXQgdGhlIE1BSUxfVVJMICcgK1xuICAgICAgJ2Vudmlyb25tZW50IHZhcmlhYmxlLilcXG4nXG4gICAgKTtcbiAgICBjb25zdCByZWFkU3RyZWFtID0gbmV3IE1haWxDb21wb3NlcihtYWlsKS5jb21waWxlKCkuY3JlYXRlUmVhZFN0cmVhbSgpO1xuICAgIHJlYWRTdHJlYW0ub24oJ2RhdGEnLCBidWZmZXIgPT4ge1xuICAgICAgb3V0cHV0LnB1c2goYnVmZmVyLnRvU3RyaW5nKCkpO1xuICAgIH0pO1xuICAgIHJlYWRTdHJlYW0ub24oJ2VuZCcsIGZ1bmN0aW9uICgpIHtcbiAgICAgIG91dHB1dC5wdXNoKCc9PT09PT0gRU5EIE1BSUwgIycgKyBkZXZNb2RlTWFpbElkICsgJyA9PT09PT1cXG4nKTtcbiAgICAgIHN0cmVhbS53cml0ZShvdXRwdXQuam9pbignJyksICgpID0+IHJlc29sdmUoKSk7XG4gICAgfSk7XG4gICAgcmVhZFN0cmVhbS5vbignZXJyb3InLCAoZXJyKSA9PiByZWplY3QoZXJyKSk7XG4gIH0pO1xufTtcblxuY29uc3Qgc2VuZEhvb2tzID0gbmV3IEhvb2soKTtcblxuLyoqXG4gKiBAc3VtbWFyeSBIb29rIHRoYXQgcnVucyBiZWZvcmUgZW1haWwgaXMgc2VudC5cbiAqIEBsb2N1cyBTZXJ2ZXJcbiAqXG4gKiBAcGFyYW0gZiB7ZnVuY3Rpb259IHJlY2VpdmVzIHRoZSBhcmd1bWVudHMgdG8gRW1haWwuc2VuZCBhbmQgc2hvdWxkIHJldHVybiB0cnVlIHRvIGdvXG4gKiBhaGVhZCBhbmQgc2VuZCB0aGUgZW1haWwgKG9yIGF0IGxlYXN0LCB0cnkgc3Vic2VxdWVudCBob29rcyksIG9yXG4gKiBmYWxzZSB0byBza2lwIHNlbmRpbmcuXG4gKiBAcmV0dXJucyB7eyBzdG9wOiBmdW5jdGlvbiwgY2FsbGJhY2s6IGZ1bmN0aW9uIH19XG4gKi9cbkVtYWlsLmhvb2tTZW5kID0gZnVuY3Rpb24gKGYpIHtcbiAgcmV0dXJuIHNlbmRIb29rcy5yZWdpc3RlcihmKTtcbn07XG5cbi8qKlxuICogQHN1bW1hcnkgT3ZlcnJpZGVzIHNlbmRpbmcgZnVuY3Rpb24gd2l0aCB5b3VyIG93bi5cbiAqIEBsb2N1cyBTZXJ2ZXJcbiAqIEBzaW5jZSAyLjJcbiAqIEBwYXJhbSBmIHtmdW5jdGlvbn0gZnVuY3Rpb24gdGhhdCB3aWxsIHJlY2VpdmUgb3B0aW9ucyBmcm9tIHRoZSBzZW5kIGZ1bmN0aW9uIGFuZCB1bmRlciBgcGFja2FnZVNldHRpbmdzYCB3aWxsXG4gKiBpbmNsdWRlIHRoZSBwYWNrYWdlIHNldHRpbmdzIGZyb20gTWV0ZW9yLnNldHRpbmdzLnBhY2thZ2VzLmVtYWlsIGZvciB5b3VyIGN1c3RvbSB0cmFuc3BvcnQgdG8gYWNjZXNzLlxuICovXG5FbWFpbC5jdXN0b21UcmFuc3BvcnQgPSB1bmRlZmluZWQ7XG5cbi8qKlxuICogQHN1bW1hcnkgU2VuZCBhbiBlbWFpbCB3aXRoIGFzeW5jcm9ub3VzIG1ldGhvZC4gQ2FwdHVyZSAgVGhyb3dzIGFuIGBFcnJvcmAgb24gZmFpbHVyZSB0byBjb250YWN0IG1haWwgc2VydmVyXG4gKiBvciBpZiBtYWlsIHNlcnZlciByZXR1cm5zIGFuIGVycm9yLiBBbGwgZmllbGRzIHNob3VsZCBtYXRjaFxuICogW1JGQzUzMjJdKGh0dHA6Ly90b29scy5pZXRmLm9yZy9odG1sL3JmYzUzMjIpIHNwZWNpZmljYXRpb24uXG4gKlxuICogSWYgdGhlIGBNQUlMX1VSTGAgZW52aXJvbm1lbnQgdmFyaWFibGUgaXMgc2V0LCBhY3R1YWxseSBzZW5kcyB0aGUgZW1haWwuXG4gKiBPdGhlcndpc2UsIHByaW50cyB0aGUgY29udGVudHMgb2YgdGhlIGVtYWlsIHRvIHN0YW5kYXJkIG91dC5cbiAqXG4gKiBOb3RlIHRoYXQgdGhpcyBwYWNrYWdlIGlzIGJhc2VkIG9uICoqbm9kZW1haWxlcioqLCBzbyBtYWtlIHN1cmUgdG8gcmVmZXIgdG9cbiAqIFt0aGUgZG9jdW1lbnRhdGlvbl0oaHR0cDovL25vZGVtYWlsZXIuY29tLylcbiAqIHdoZW4gdXNpbmcgdGhlIGBhdHRhY2htZW50c2Agb3IgYG1haWxDb21wb3NlcmAgb3B0aW9ucy5cbiAqXG4gKiBAbG9jdXMgU2VydmVyXG4gKiBAcmV0dXJuIHtQcm9taXNlfVxuICogQHBhcmFtIHtPYmplY3R9IG9wdGlvbnNcbiAqIEBwYXJhbSB7U3RyaW5nfSBvcHRpb25zLmZyb20gXCJGcm9tOlwiIGFkZHJlc3MgKHJlcXVpcmVkKVxuICogQHBhcmFtIHtTdHJpbmd8U3RyaW5nW119IG9wdGlvbnMudG8sY2MsYmNjLHJlcGx5VG9cbiAqICAgXCJUbzpcIiwgXCJDYzpcIiwgXCJCY2M6XCIsIGFuZCBcIlJlcGx5LVRvOlwiIGFkZHJlc3Nlc1xuICogQHBhcmFtIHtTdHJpbmd9IFtvcHRpb25zLmluUmVwbHlUb10gTWVzc2FnZS1JRCB0aGlzIG1lc3NhZ2UgaXMgcmVwbHlpbmcgdG9cbiAqIEBwYXJhbSB7U3RyaW5nfFN0cmluZ1tdfSBbb3B0aW9ucy5yZWZlcmVuY2VzXSBBcnJheSAob3Igc3BhY2Utc2VwYXJhdGVkIHN0cmluZykgb2YgTWVzc2FnZS1JRHMgdG8gcmVmZXIgdG9cbiAqIEBwYXJhbSB7U3RyaW5nfSBbb3B0aW9ucy5tZXNzYWdlSWRdIE1lc3NhZ2UtSUQgZm9yIHRoaXMgbWVzc2FnZTsgb3RoZXJ3aXNlLCB3aWxsIGJlIHNldCB0byBhIHJhbmRvbSB2YWx1ZVxuICogQHBhcmFtIHtTdHJpbmd9IFtvcHRpb25zLnN1YmplY3RdICBcIlN1YmplY3Q6XCIgbGluZVxuICogQHBhcmFtIHtTdHJpbmd9IFtvcHRpb25zLnRleHR8aHRtbF0gTWFpbCBib2R5IChpbiBwbGFpbiB0ZXh0IGFuZC9vciBIVE1MKVxuICogQHBhcmFtIHtTdHJpbmd9IFtvcHRpb25zLndhdGNoSHRtbF0gTWFpbCBib2R5IGluIEhUTUwgc3BlY2lmaWMgZm9yIEFwcGxlIFdhdGNoXG4gKiBAcGFyYW0ge1N0cmluZ30gW29wdGlvbnMuaWNhbEV2ZW50XSBpQ2FsZW5kYXIgZXZlbnQgYXR0YWNobWVudFxuICogQHBhcmFtIHtPYmplY3R9IFtvcHRpb25zLmhlYWRlcnNdIERpY3Rpb25hcnkgb2YgY3VzdG9tIGhlYWRlcnMgLSBlLmcuIGB7IFwiaGVhZGVyIG5hbWVcIjogXCJoZWFkZXIgdmFsdWVcIiB9YC4gVG8gc2V0IGFuIG9iamVjdCB1bmRlciBhIGhlYWRlciBuYW1lLCB1c2UgYEpTT04uc3RyaW5naWZ5YCAtIGUuZy4gYHsgXCJoZWFkZXIgbmFtZVwiOiBKU09OLnN0cmluZ2lmeSh7IHRyYWNraW5nOiB7IGxldmVsOiAnZnVsbCcgfSB9KSB9YC5cbiAqIEBwYXJhbSB7T2JqZWN0W119IFtvcHRpb25zLmF0dGFjaG1lbnRzXSBBcnJheSBvZiBhdHRhY2htZW50IG9iamVjdHMsIGFzXG4gKiBkZXNjcmliZWQgaW4gdGhlIFtub2RlbWFpbGVyIGRvY3VtZW50YXRpb25dKGh0dHBzOi8vbm9kZW1haWxlci5jb20vbWVzc2FnZS9hdHRhY2htZW50cy8pLlxuICogQHBhcmFtIHtNYWlsQ29tcG9zZXJ9IFtvcHRpb25zLm1haWxDb21wb3Nlcl0gQSBbTWFpbENvbXBvc2VyXShodHRwczovL25vZGVtYWlsZXIuY29tL2V4dHJhcy9tYWlsY29tcG9zZXIvI2UtbWFpbC1tZXNzYWdlLWZpZWxkcylcbiAqIG9iamVjdCByZXByZXNlbnRpbmcgdGhlIG1lc3NhZ2UgdG8gYmUgc2VudC4gIE92ZXJyaWRlcyBhbGwgb3RoZXIgb3B0aW9ucy5cbiAqIFlvdSBjYW4gY3JlYXRlIGEgYE1haWxDb21wb3NlcmAgb2JqZWN0IHZpYVxuICogYG5ldyBFbWFpbEludGVybmFscy5OcG1Nb2R1bGVzLm1haWxjb21wb3Nlci5tb2R1bGVgLlxuICovXG5FbWFpbC5zZW5kQXN5bmMgPSBhc3luYyBmdW5jdGlvbiAob3B0aW9ucykge1xuICBjb25zdCBlbWFpbCA9IG9wdGlvbnMubWFpbENvbXBvc2VyID8gb3B0aW9ucy5tYWlsQ29tcG9zZXIubWFpbCA6IG9wdGlvbnM7XG5cbiAgbGV0IHNlbmQgPSB0cnVlO1xuICBhd2FpdCBzZW5kSG9va3MuZm9yRWFjaEFzeW5jKGFzeW5jIChzZW5kSG9vaykgPT4ge1xuICAgIHNlbmQgPSBhd2FpdCBzZW5kSG9vayhlbWFpbCk7XG4gICAgcmV0dXJuIHNlbmQ7XG4gIH0pO1xuICBpZiAoIXNlbmQpIHtcbiAgICByZXR1cm47XG4gIH1cblxuICBpZiAoRW1haWwuY3VzdG9tVHJhbnNwb3J0KSB7XG4gICAgY29uc3QgcGFja2FnZVNldHRpbmdzID0gTWV0ZW9yLnNldHRpbmdzLnBhY2thZ2VzPy5lbWFpbCB8fCB7fTtcbiAgICByZXR1cm4gRW1haWwuY3VzdG9tVHJhbnNwb3J0KHsgcGFja2FnZVNldHRpbmdzLCAuLi5lbWFpbCB9KTtcbiAgfVxuXG4gIGNvbnN0IG1haWxVcmxFbnYgPSBwcm9jZXNzLmVudi5NQUlMX1VSTDtcbiAgY29uc3QgbWFpbFVybFNldHRpbmdzID0gTWV0ZW9yLnNldHRpbmdzLnBhY2thZ2VzPy5lbWFpbDtcblxuICBpZiAoTWV0ZW9yLmlzUHJvZHVjdGlvbiAmJiAhbWFpbFVybEVudiAmJiAhbWFpbFVybFNldHRpbmdzKSB7XG4gICAgLy8gVGhpcyBjaGVjayBpcyBtb3N0bHkgbmVjZXNzYXJ5IHdoZW4gdXNpbmcgdGhlIGZsYWcgLS1wcm9kdWN0aW9uIHdoZW4gcnVubmluZyBsb2NhbGx5LlxuICAgIC8vIEFuZCBpdCB3b3JrcyBhcyBhIHJlbWluZGVyIHRvIHByb3Blcmx5IHNldCB0aGUgbWFpbCBVUkwgd2hlbiBydW5uaW5nIGxvY2FsbHkuXG4gICAgdGhyb3cgbmV3IEVycm9yKFxuICAgICAgJ1lvdSBoYXZlIG5vdCBwcm92aWRlZCBhIG1haWwgVVJMLiBZb3UgY2FuIHByb3ZpZGUgaXQgYnkgdXNpbmcgdGhlIGVudmlyb25tZW50IHZhcmlhYmxlIE1BSUxfVVJMIG9yIHlvdXIgc2V0dGluZ3MuIFlvdSBjYW4gcmVhZCBtb3JlIGFib3V0IGl0IGhlcmU6IGh0dHBzOi8vZG9jcy5tZXRlb3IuY29tL2FwaS9lbWFpbC5odG1sLidcbiAgICApO1xuICB9XG5cbiAgaWYgKG1haWxVcmxFbnYgfHwgbWFpbFVybFNldHRpbmdzKSB7XG4gICAgcmV0dXJuIGdldFRyYW5zcG9ydCgpLnNlbmRNYWlsKGVtYWlsKTtcbiAgfVxuXG4gIHJldHVybiBkZXZNb2RlU2VuZEFzeW5jKGVtYWlsLCBvcHRpb25zKTtcbn07XG5cbi8qKlxuICogQGRlcHJlY2F0ZWRcbiAqIEBzdW1tYXJ5IFNlbmQgYW4gZW1haWwgd2l0aCBhc3luY3Jvbm91cyBtZXRob2QuIENhcHR1cmUgIFRocm93cyBhbiBgRXJyb3JgIG9uIGZhaWx1cmUgdG8gY29udGFjdCBtYWlsIHNlcnZlclxuICogb3IgaWYgbWFpbCBzZXJ2ZXIgcmV0dXJucyBhbiBlcnJvci4gQWxsIGZpZWxkcyBzaG91bGQgbWF0Y2hcbiAqIFtSRkM1MzIyXShodHRwOi8vdG9vbHMuaWV0Zi5vcmcvaHRtbC9yZmM1MzIyKSBzcGVjaWZpY2F0aW9uLlxuICpcbiAqIElmIHRoZSBgTUFJTF9VUkxgIGVudmlyb25tZW50IHZhcmlhYmxlIGlzIHNldCwgYWN0dWFsbHkgc2VuZHMgdGhlIGVtYWlsLlxuICogT3RoZXJ3aXNlLCBwcmludHMgdGhlIGNvbnRlbnRzIG9mIHRoZSBlbWFpbCB0byBzdGFuZGFyZCBvdXQuXG4gKlxuICogTm90ZSB0aGF0IHRoaXMgcGFja2FnZSBpcyBiYXNlZCBvbiAqKm5vZGVtYWlsZXIqKiwgc28gbWFrZSBzdXJlIHRvIHJlZmVyIHRvXG4gKiBbdGhlIGRvY3VtZW50YXRpb25dKGh0dHA6Ly9ub2RlbWFpbGVyLmNvbS8pXG4gKiB3aGVuIHVzaW5nIHRoZSBgYXR0YWNobWVudHNgIG9yIGBtYWlsQ29tcG9zZXJgIG9wdGlvbnMuXG4gKlxuICogQGxvY3VzIFNlcnZlclxuICogQHJldHVybiB7UHJvbWlzZX1cbiAqIEBwYXJhbSB7T2JqZWN0fSBvcHRpb25zXG4gKiBAcGFyYW0ge1N0cmluZ30gb3B0aW9ucy5mcm9tIFwiRnJvbTpcIiBhZGRyZXNzIChyZXF1aXJlZClcbiAqIEBwYXJhbSB7U3RyaW5nfFN0cmluZ1tdfSBvcHRpb25zLnRvLGNjLGJjYyxyZXBseVRvXG4gKiAgIFwiVG86XCIsIFwiQ2M6XCIsIFwiQmNjOlwiLCBhbmQgXCJSZXBseS1UbzpcIiBhZGRyZXNzZXNcbiAqIEBwYXJhbSB7U3RyaW5nfSBbb3B0aW9ucy5pblJlcGx5VG9dIE1lc3NhZ2UtSUQgdGhpcyBtZXNzYWdlIGlzIHJlcGx5aW5nIHRvXG4gKiBAcGFyYW0ge1N0cmluZ3xTdHJpbmdbXX0gW29wdGlvbnMucmVmZXJlbmNlc10gQXJyYXkgKG9yIHNwYWNlLXNlcGFyYXRlZCBzdHJpbmcpIG9mIE1lc3NhZ2UtSURzIHRvIHJlZmVyIHRvXG4gKiBAcGFyYW0ge1N0cmluZ30gW29wdGlvbnMubWVzc2FnZUlkXSBNZXNzYWdlLUlEIGZvciB0aGlzIG1lc3NhZ2U7IG90aGVyd2lzZSwgd2lsbCBiZSBzZXQgdG8gYSByYW5kb20gdmFsdWVcbiAqIEBwYXJhbSB7U3RyaW5nfSBbb3B0aW9ucy5zdWJqZWN0XSAgXCJTdWJqZWN0OlwiIGxpbmVcbiAqIEBwYXJhbSB7U3RyaW5nfSBbb3B0aW9ucy50ZXh0fGh0bWxdIE1haWwgYm9keSAoaW4gcGxhaW4gdGV4dCBhbmQvb3IgSFRNTClcbiAqIEBwYXJhbSB7U3RyaW5nfSBbb3B0aW9ucy53YXRjaEh0bWxdIE1haWwgYm9keSBpbiBIVE1MIHNwZWNpZmljIGZvciBBcHBsZSBXYXRjaFxuICogQHBhcmFtIHtTdHJpbmd9IFtvcHRpb25zLmljYWxFdmVudF0gaUNhbGVuZGFyIGV2ZW50IGF0dGFjaG1lbnRcbiAqIEBwYXJhbSB7T2JqZWN0fSBbb3B0aW9ucy5oZWFkZXJzXSBEaWN0aW9uYXJ5IG9mIGN1c3RvbSBoZWFkZXJzIC0gZS5nLiBgeyBcImhlYWRlciBuYW1lXCI6IFwiaGVhZGVyIHZhbHVlXCIgfWAuIFRvIHNldCBhbiBvYmplY3QgdW5kZXIgYSBoZWFkZXIgbmFtZSwgdXNlIGBKU09OLnN0cmluZ2lmeWAgLSBlLmcuIGB7IFwiaGVhZGVyIG5hbWVcIjogSlNPTi5zdHJpbmdpZnkoeyB0cmFja2luZzogeyBsZXZlbDogJ2Z1bGwnIH0gfSkgfWAuXG4gKiBAcGFyYW0ge09iamVjdFtdfSBbb3B0aW9ucy5hdHRhY2htZW50c10gQXJyYXkgb2YgYXR0YWNobWVudCBvYmplY3RzLCBhc1xuICogZGVzY3JpYmVkIGluIHRoZSBbbm9kZW1haWxlciBkb2N1bWVudGF0aW9uXShodHRwczovL25vZGVtYWlsZXIuY29tL21lc3NhZ2UvYXR0YWNobWVudHMvKS5cbiAqIEBwYXJhbSB7TWFpbENvbXBvc2VyfSBbb3B0aW9ucy5tYWlsQ29tcG9zZXJdIEEgW01haWxDb21wb3Nlcl0oaHR0cHM6Ly9ub2RlbWFpbGVyLmNvbS9leHRyYXMvbWFpbGNvbXBvc2VyLyNlLW1haWwtbWVzc2FnZS1maWVsZHMpXG4gKiBvYmplY3QgcmVwcmVzZW50aW5nIHRoZSBtZXNzYWdlIHRvIGJlIHNlbnQuICBPdmVycmlkZXMgYWxsIG90aGVyIG9wdGlvbnMuXG4gKiBZb3UgY2FuIGNyZWF0ZSBhIGBNYWlsQ29tcG9zZXJgIG9iamVjdCB2aWFcbiAqIGBuZXcgRW1haWxJbnRlcm5hbHMuTnBtTW9kdWxlcy5tYWlsY29tcG9zZXIubW9kdWxlYC5cbiAqIEBwYXJhbSB7U3RyaW5nfSBbb3B0aW9ucy5lbmNyeXB0aW9uS2V5c10gQW4gYXJyYXkgdGhhdCBob2xkcyB0aGUgcHVibGljIGtleXMgdXNlZCB0byBlbmNyeXB0LlxuICogQHBhcmFtIHtTdHJpbmd9IFtvcHRpb25zLnNob3VsZFNpZ25dIEVuYWJsZXMgeW91IHRvIGFsbG93IG9yIGRpc2FsbG93IGVtYWlsIHNpZ25pbmcuXG4qL1xuRW1haWwuc2VuZCA9IGZ1bmN0aW9uKG9wdGlvbnMpIHtcbiAgRW1haWwuc2VuZEFzeW5jKG9wdGlvbnMpXG4gICAgLnRoZW4oKCkgPT5cbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgYEVtYWlsLnNlbmQgaXMgbm8gbG9uZ2VyIHJlY29tbWVuZGVkLCB5b3Ugc2hvdWxkIHVzZSBFbWFpbC5zZW5kQXN5bmNgXG4gICAgICApXG4gICAgKVxuICAgIC5jYXRjaChlID0+XG4gICAgICBjb25zb2xlLmVycm9yKFxuICAgICAgICBgRW1haWwuc2VuZCBpcyBubyBsb25nZXIgcmVjb21tZW5kZWQgYW5kIGFuIGVycm9yIGhhcHBlbmVkYCxcbiAgICAgICAgZVxuICAgICAgKVxuICAgICk7XG59O1xuIl19
