Package["core-runtime"].queue("accounts-password",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var Accounts = Package['accounts-base'].Accounts;
var SHA256 = Package.sha.SHA256;
var EJSON = Package.ejson.EJSON;
var DDP = Package['ddp-client'].DDP;
var DDPServer = Package['ddp-server'].DDPServer;
var Email = Package.email.Email;
var EmailInternals = Package.email.EmailInternals;
var Random = Package.random.Random;
var check = Package.check.check;
var Match = Package.check.Match;
var ECMAScript = Package.ecmascript.ECMAScript;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

var require = meteorInstall({"node_modules":{"meteor":{"accounts-password":{"email_templates.js":function module(){

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                    //
// packages/accounts-password/email_templates.js                                                                      //
//                                                                                                                    //
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                      //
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
const greet = (welcomeMsg)=>(user, url)=>{
        const greeting = user.profile && user.profile.name ? `Hello ${user.profile.name},` : 'Hello,';
        return `${greeting}

${welcomeMsg}, simply click the link below.

${url}

Thank you.
`;
    };
/**
 * @summary Options to customize emails sent from the Accounts system.
 * @locus Server
 * @importFromPackage accounts-base
 */ Accounts.emailTemplates = _object_spread_props(_object_spread({}, Accounts.emailTemplates || {}), {
    from: 'Accounts Example <no-reply@example.com>',
    siteName: Meteor.absoluteUrl().replace(/^https?:\/\//, '').replace(/\/$/, ''),
    resetPassword: {
        subject: ()=>`How to reset your password on ${Accounts.emailTemplates.siteName}`,
        text: greet('To reset your password')
    },
    verifyEmail: {
        subject: ()=>`How to verify email address on ${Accounts.emailTemplates.siteName}`,
        text: greet('To verify your account email')
    },
    enrollAccount: {
        subject: ()=>`An account has been created for you on ${Accounts.emailTemplates.siteName}`,
        text: greet('To start using the service')
    }
});

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"password_server.js":function module(require,exports,module){

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                    //
// packages/accounts-password/password_server.js                                                                      //
//                                                                                                                    //
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                      //
!module.wrapAsync(async function (module, __reifyWaitForDeps__, __reifyAsyncResult__) {"use strict"; try {let argon2;module.link("argon2",{default(v){argon2=v}},0);let Accounts;module.link("meteor/accounts-base",{Accounts(v){Accounts=v}},1);let check,Match;module.link('meteor/check',{check(v){check=v},Match(v){Match=v}},2);let bcryptHash,bcryptCompare;module.link('bcrypt',{hash(v){bcryptHash=v},compare(v){bcryptCompare=v}},3);if (__reifyWaitForDeps__()) (await __reifyWaitForDeps__())();function asyncGeneratorStep(gen, resolve, reject, _next, _throw, key, arg) {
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




// Utility for grabbing user
const getUserById = (id, options)=>_async_to_generator(function*() {
        return yield Meteor.users.findOneAsync(id, Accounts._addDefaultFieldSelector(options));
    })();
// User records have two fields that are used for password-based login:
// - 'services.password.bcrypt', which stores the bcrypt password, which will be deprecated
// - 'services.password.argon2', which stores the argon2 password
//
// When the client sends a password to the server, it can either be a
// string (the plaintext password) or an object with keys 'digest' and
// 'algorithm' (must be "sha-256" for now). The Meteor client always sends
// password objects { digest: *, algorithm: "sha-256" }, but DDP clients
// that don't have access to SHA can just send plaintext passwords as
// strings.
//
// When the server receives a plaintext password as a string, it always
// hashes it with SHA256 before passing it into bcrypt / argon2. When the server
// receives a password as an object, it asserts that the algorithm is
// "sha-256" and then passes the digest to bcrypt / argon2.
Accounts._bcryptRounds = ()=>Accounts._options.bcryptRounds || 10;
Accounts._argon2Enabled = ()=>Accounts._options.argon2Enabled || false;
const ARGON2_TYPES = {
    argon2i: argon2.argon2i,
    argon2d: argon2.argon2d,
    argon2id: argon2.argon2id
};
Accounts._argon2Type = ()=>ARGON2_TYPES[Accounts._options.argon2Type] || argon2.argon2id;
Accounts._argon2TimeCost = ()=>Accounts._options.argon2TimeCost || 2;
Accounts._argon2MemoryCost = ()=>Accounts._options.argon2MemoryCost || 19456;
Accounts._argon2Parallelism = ()=>Accounts._options.argon2Parallelism || 1;
/**
 * Extracts the string to be encrypted using bcrypt or Argon2 from the given `password`.
 *
 * @param {string|Object} password - The password provided by the client. It can be:
 *  - A plaintext string password.
 *  - An object with the following properties:
 *      @property {string} digest - The hashed password.
 *      @property {string} algorithm - The hashing algorithm used. Must be "sha-256".
 *
 * @returns {string} - The resulting password string to encrypt.
 *
 * @throws {Error} - If the `algorithm` in the password object is not "sha-256".
 */ const getPasswordString = (password)=>{
    if (typeof password === "string") {
        password = SHA256(password);
    } else {
        if (password.algorithm !== "sha-256") {
            throw new Error("Invalid password hash algorithm. " + "Only 'sha-256' is allowed.");
        }
        password = password.digest;
    }
    return password;
};
/**
 * Encrypt the given `password` using either bcrypt or Argon2.
 * @param password can be a string (in which case it will be run through SHA256 before encryption) or an object with properties `digest` and `algorithm` (in which case we bcrypt or Argon2 `password.digest`).
 * @returns {Promise<string>} The encrypted password.
 */ const hashPassword = (password)=>_async_to_generator(function*() {
        password = getPasswordString(password);
        if (Accounts._argon2Enabled() === true) {
            return yield argon2.hash(password, {
                type: Accounts._argon2Type(),
                timeCost: Accounts._argon2TimeCost(),
                memoryCost: Accounts._argon2MemoryCost(),
                parallelism: Accounts._argon2Parallelism()
            });
        } else {
            return yield bcryptHash(password, Accounts._bcryptRounds());
        }
    })();
// Extract the number of rounds used in the specified bcrypt hash.
const getRoundsFromBcryptHash = (hash)=>{
    let rounds;
    if (hash) {
        const hashSegments = hash.split("$");
        if (hashSegments.length > 2) {
            rounds = parseInt(hashSegments[2], 10);
        }
    }
    return rounds;
};
Accounts._getRoundsFromBcryptHash = getRoundsFromBcryptHash;
/**
 * Extract readable parameters from an Argon2 hash string.
 * @param {string} hash - The Argon2 hash string.
 * @returns {object} An object containing the parsed parameters.
 * @throws {Error} If the hash format is invalid.
 */ function getArgon2Params(hash) {
    const regex = /^\$(argon2(?:i|d|id))\$v=\d+\$m=(\d+),t=(\d+),p=(\d+)/;
    const match = hash.match(regex);
    if (!match) {
        throw new Error("Invalid Argon2 hash format.");
    }
    const [, type, memoryCost, timeCost, parallelism] = match;
    return {
        type: ARGON2_TYPES[type],
        timeCost: parseInt(timeCost, 10),
        memoryCost: parseInt(memoryCost, 10),
        parallelism: parseInt(parallelism, 10)
    };
}
Accounts._getArgon2Params = getArgon2Params;
const getUserPasswordHash = (user)=>{
    var _user_services_password, _user_services, _user_services_password1, _user_services1;
    return ((_user_services = user.services) === null || _user_services === void 0 ? void 0 : (_user_services_password = _user_services.password) === null || _user_services_password === void 0 ? void 0 : _user_services_password.argon2) || ((_user_services1 = user.services) === null || _user_services1 === void 0 ? void 0 : (_user_services_password1 = _user_services1.password) === null || _user_services_password1 === void 0 ? void 0 : _user_services_password1.bcrypt);
};
Accounts._checkPasswordUserFields = {
    _id: 1,
    services: 1
};
const isBcrypt = (hash)=>{
    // bcrypt hashes start with $2a$ or $2b$
    return hash.startsWith("$2");
};
const isArgon = (hash)=>{
    // argon2 hashes start with $argon2i$, $argon2d$ or $argon2id$
    return hash.startsWith("$argon2");
};
const updateUserPasswordDefered = (user, formattedPassword)=>{
    Meteor.defer(()=>_async_to_generator(function*() {
            yield updateUserPassword(user, formattedPassword);
        })());
};
/**
 * Hashes the provided password and returns an object that can be used to update the user's password.
 * @param formattedPassword
 * @returns {Promise<{$set: {"services.password.bcrypt": string}}|{$unset: {"services.password.bcrypt": number}, $set: {"services.password.argon2": string}}>}
 */ const getUpdatorForUserPassword = (formattedPassword)=>_async_to_generator(function*() {
        const encryptedPassword = yield hashPassword(formattedPassword);
        if (Accounts._argon2Enabled() === false) {
            return {
                $set: {
                    "services.password.bcrypt": encryptedPassword
                },
                $unset: {
                    "services.password.argon2": 1
                }
            };
        } else if (Accounts._argon2Enabled() === true) {
            return {
                $set: {
                    "services.password.argon2": encryptedPassword
                },
                $unset: {
                    "services.password.bcrypt": 1
                }
            };
        }
    })();
const updateUserPassword = (user, formattedPassword)=>_async_to_generator(function*() {
        const updator = yield getUpdatorForUserPassword(formattedPassword);
        yield Meteor.users.updateAsync({
            _id: user._id
        }, updator);
    })();
/**
 * Checks whether the provided password matches the hashed password stored in the user's database record.
 *
 * @param {Object} user - The user object containing at least:
 *   @property {string} _id - The user's unique identifier.
 *   @property {Object} services - The user's services data.
 *   @property {Object} services.password - The user's password object.
 *   @property {string} [services.password.argon2] - The Argon2 hashed password.
 *   @property {string} [services.password.bcrypt] - The bcrypt hashed password, deprecated
 *
 * @param {string|Object} password - The password provided by the client. It can be:
 *   - A plaintext string password.
 *   - An object with the following properties:
 *       @property {string} digest - The hashed password.
 *       @property {string} algorithm - The hashing algorithm used. Must be "sha-256".
 *
 * @returns {Promise<Object>} - A result object with the following properties:
 *   @property {string} userId - The user's unique identifier.
 *   @property {Object} [error] - An error object if the password does not match or an error occurs.
 *
 * @throws {Error} - If an unexpected error occurs during the process.
 */ const checkPasswordAsync = (user, password)=>_async_to_generator(function*() {
        const result = {
            userId: user._id
        };
        const formattedPassword = getPasswordString(password);
        const hash = getUserPasswordHash(user);
        const argon2Enabled = Accounts._argon2Enabled();
        if (argon2Enabled === false) {
            if (isArgon(hash)) {
                // this is a rollback feature, enabling to switch back from argon2 to bcrypt if needed
                // TODO : deprecate this
                console.warn("User has an argon2 password and argon2 is not enabled, rolling back to bcrypt encryption");
                const match = yield argon2.verify(hash, formattedPassword);
                if (!match) {
                    result.error = Accounts._handleError("Incorrect password", false);
                } else {
                    // The password checks out, but the user's stored password needs to be updated to argon2
                    updateUserPasswordDefered(user, {
                        digest: formattedPassword,
                        algorithm: "sha-256"
                    });
                }
            } else {
                const hashRounds = getRoundsFromBcryptHash(hash);
                const match = yield bcryptCompare(formattedPassword, hash);
                if (!match) {
                    result.error = Accounts._handleError("Incorrect password", false);
                } else if (hash) {
                    const paramsChanged = hashRounds !== Accounts._bcryptRounds();
                    // The password checks out, but the user's bcrypt hash needs to be updated
                    // to match current bcrypt settings
                    if (paramsChanged === true) {
                        updateUserPasswordDefered(user, {
                            digest: formattedPassword,
                            algorithm: "sha-256"
                        });
                    }
                }
            }
        } else if (argon2Enabled === true) {
            if (isBcrypt(hash)) {
                // migration code from bcrypt to argon2
                const match = yield bcryptCompare(formattedPassword, hash);
                if (!match) {
                    result.error = Accounts._handleError("Incorrect password", false);
                } else {
                    // The password checks out, but the user's stored password needs to be updated to argon2
                    updateUserPasswordDefered(user, {
                        digest: formattedPassword,
                        algorithm: "sha-256"
                    });
                }
            } else {
                // argon2 password
                const argon2Params = getArgon2Params(hash);
                const match = yield argon2.verify(hash, formattedPassword);
                if (!match) {
                    result.error = Accounts._handleError("Incorrect password", false);
                } else if (hash) {
                    const paramsChanged = argon2Params.memoryCost !== Accounts._argon2MemoryCost() || argon2Params.timeCost !== Accounts._argon2TimeCost() || argon2Params.parallelism !== Accounts._argon2Parallelism() || argon2Params.type !== Accounts._argon2Type();
                    if (paramsChanged === true) {
                        // The password checks out, but the user's argon2 hash needs to be updated with the right params
                        updateUserPasswordDefered(user, {
                            digest: formattedPassword,
                            algorithm: "sha-256"
                        });
                    }
                }
            }
        }
        return result;
    })();
Accounts._checkPasswordAsync = checkPasswordAsync;
///
/// LOGIN
///
const passwordValidator = Match.OneOf(Match.Where((str)=>{
    var _Meteor_settings_packages_accounts, _Meteor_settings_packages, _Meteor_settings;
    return Match.test(str, String) && str.length <= (((_Meteor_settings = Meteor.settings) === null || _Meteor_settings === void 0 ? void 0 : (_Meteor_settings_packages = _Meteor_settings.packages) === null || _Meteor_settings_packages === void 0 ? void 0 : (_Meteor_settings_packages_accounts = _Meteor_settings_packages.accounts) === null || _Meteor_settings_packages_accounts === void 0 ? void 0 : _Meteor_settings_packages_accounts.passwordMaxLength) || 256);
}), {
    digest: Match.Where((str)=>Match.test(str, String) && str.length === 64),
    algorithm: Match.OneOf('sha-256')
});
// Handler to login with a password.
//
// The Meteor client sets options.password to an object with keys
// 'digest' (set to SHA256(password)) and 'algorithm' ("sha-256").
//
// For other DDP clients which don't have access to SHA, the handler
// also accepts the plaintext password in options.password as a string.
//
// (It might be nice if servers could turn the plaintext password
// option off. Or maybe it should be opt-in, not opt-out?
// Accounts.config option?)
//
// Note that neither password option is secure without SSL.
//
Accounts.registerLoginHandler("password", (options)=>_async_to_generator(function*() {
        var _Accounts__check2faEnabled;
        if (!options.password) return undefined; // don't handle
        check(options, {
            user: Accounts._userQueryValidator,
            password: passwordValidator,
            code: Match.Optional(Match.NonEmptyString)
        });
        const user = yield Accounts._findUserByQuery(options.user, {
            fields: _object_spread({
                services: 1
            }, Accounts._checkPasswordUserFields)
        });
        if (!user) {
            Accounts._handleError("User not found");
        }
        if (!getUserPasswordHash(user)) {
            Accounts._handleError("User has no password set");
        }
        const result = yield checkPasswordAsync(user, options.password);
        // This method is added by the package accounts-2fa
        // First the login is validated, then the code situation is checked
        if (!result.error && ((_Accounts__check2faEnabled = Accounts._check2faEnabled) === null || _Accounts__check2faEnabled === void 0 ? void 0 : _Accounts__check2faEnabled.call(Accounts, user))) {
            if (!options.code) {
                Accounts._handleError('2FA code must be informed', true, 'no-2fa-code');
            }
            if (!Accounts._isTokenValid(user.services.twoFactorAuthentication.secret, options.code)) {
                Accounts._handleError('Invalid 2FA code', true, 'invalid-2fa-code');
            }
        }
        return result;
    })());
///
/// CHANGING
///
/**
 * @summary Change a user's username asynchronously. Use this instead of updating the
 * database directly. The operation will fail if there is an existing user
 * with a username only differing in case.
 * @locus Server
 * @param {String} userId The ID of the user to update.
 * @param {String} newUsername A new username for the user.
 * @importFromPackage accounts-base
 */ Accounts.setUsername = (userId, newUsername)=>_async_to_generator(function*() {
        check(userId, Match.NonEmptyString);
        check(newUsername, Match.NonEmptyString);
        const user = yield getUserById(userId, {
            fields: {
                username: 1
            }
        });
        if (!user) {
            Accounts._handleError("User not found");
        }
        const oldUsername = user.username;
        // Perform a case insensitive check for duplicates before update
        yield Accounts._checkForCaseInsensitiveDuplicates('username', 'Username', newUsername, user._id);
        yield Meteor.users.updateAsync({
            _id: user._id
        }, {
            $set: {
                username: newUsername
            }
        });
        // Perform another check after update, in case a matching user has been
        // inserted in the meantime
        try {
            yield Accounts._checkForCaseInsensitiveDuplicates('username', 'Username', newUsername, user._id);
        } catch (ex) {
            // Undo update if the check fails
            yield Meteor.users.updateAsync({
                _id: user._id
            }, {
                $set: {
                    username: oldUsername
                }
            });
            throw ex;
        }
    })();
// Let the user change their own password if they know the old
// password. `oldPassword` and `newPassword` should be objects with keys
// `digest` and `algorithm` (representing the SHA256 of the password).
Meteor.methods({
    changePassword: function(oldPassword, newPassword) {
        return _async_to_generator(function*() {
            check(oldPassword, passwordValidator);
            check(newPassword, passwordValidator);
            if (!this.userId) {
                throw new Meteor.Error(401, "Must be logged in");
            }
            const user = yield getUserById(this.userId, {
                fields: _object_spread({
                    services: 1
                }, Accounts._checkPasswordUserFields)
            });
            if (!user) {
                Accounts._handleError("User not found");
            }
            if (!getUserPasswordHash(user)) {
                Accounts._handleError("User has no password set");
            }
            const result = yield checkPasswordAsync(user, oldPassword);
            if (result.error) {
                throw result.error;
            }
            // It would be better if this removed ALL existing tokens and replaced
            // the token for the current connection with a new one, but that would
            // be tricky, so we'll settle for just replacing all tokens other than
            // the one for the current connection.
            const currentToken = Accounts._getLoginToken(this.connection.id);
            const updator = yield getUpdatorForUserPassword(newPassword);
            yield Meteor.users.updateAsync({
                _id: this.userId
            }, {
                $set: updator.$set,
                $pull: {
                    "services.resume.loginTokens": {
                        hashedToken: {
                            $ne: currentToken
                        }
                    }
                },
                $unset: _object_spread({
                    "services.password.reset": 1
                }, updator.$unset)
            });
            return {
                passwordChanged: true
            };
        }).call(this);
    }
});
// Force change the users password.
/**
 * @summary Forcibly change the password for a user.
 * @locus Server
 * @param {String} userId The id of the user to update.
 * @param {String} newPlaintextPassword A new password for the user.
 * @param {Object} [options]
 * @param {Object} options.logout Logout all current connections with this userId (default: true)
 * @importFromPackage accounts-base
 */ Accounts.setPasswordAsync = (userId, newPlaintextPassword, options)=>_async_to_generator(function*() {
        check(userId, String);
        check(newPlaintextPassword, Match.Where((str)=>{
            var _Meteor_settings_packages_accounts, _Meteor_settings_packages, _Meteor_settings;
            return Match.test(str, String) && str.length <= (((_Meteor_settings = Meteor.settings) === null || _Meteor_settings === void 0 ? void 0 : (_Meteor_settings_packages = _Meteor_settings.packages) === null || _Meteor_settings_packages === void 0 ? void 0 : (_Meteor_settings_packages_accounts = _Meteor_settings_packages.accounts) === null || _Meteor_settings_packages_accounts === void 0 ? void 0 : _Meteor_settings_packages_accounts.passwordMaxLength) || 256);
        }));
        check(options, Match.Maybe({
            logout: Boolean
        }));
        options = _object_spread({
            logout: true
        }, options);
        const user = yield getUserById(userId, {
            fields: {
                _id: 1
            }
        });
        if (!user) {
            throw new Meteor.Error(403, "User not found");
        }
        let updator = yield getUpdatorForUserPassword(newPlaintextPassword);
        updator.$unset = updator.$unset || {};
        updator.$unset["services.password.reset"] = 1;
        if (options.logout) {
            updator.$unset["services.resume.loginTokens"] = 1;
        }
        yield Meteor.users.updateAsync({
            _id: user._id
        }, updator);
    })();
///
/// RESETTING VIA EMAIL
///
// Utility for plucking addresses from emails
const pluckAddresses = (emails = [])=>emails.map((email)=>email.address);
// Method called by a user to request a password reset email. This is
// the start of the reset process.
Meteor.methods({
    forgotPassword: (options)=>_async_to_generator(function*() {
            check(options, {
                email: String
            });
            const user = yield Accounts.findUserByEmail(options.email, {
                fields: {
                    emails: 1
                }
            });
            if (!user) {
                if (Accounts._options.ambiguousErrorMessages) return;
                Accounts._handleError("User not found");
            }
            const emails = pluckAddresses(user.emails);
            const caseSensitiveEmail = emails.find((email)=>email.toLowerCase() === options.email.toLowerCase());
            yield Accounts.sendResetPasswordEmail(user._id, caseSensitiveEmail);
        })()
});
/**
 * @summary Asynchronously generates a reset token and saves it into the database.
 * @locus Server
 * @param {String} userId The id of the user to generate the reset token for.
 * @param {String} email Which address of the user to generate the reset token for. This address must be in the user's `emails` list. If `null`, defaults to the first email in the list.
 * @param {String} reason `resetPassword` or `enrollAccount`.
 * @param {Object} [extraTokenData] Optional additional data to be added into the token record.
 * @returns {Promise<Object>} Promise of an object with {email, user, token} values.
 * @importFromPackage accounts-base
 */ Accounts.generateResetToken = (userId, email, reason, extraTokenData)=>_async_to_generator(function*() {
        // Make sure the user exists, and email is one of their addresses.
        // Don't limit the fields in the user object since the user is returned
        // by the function and some other fields might be used elsewhere.
        const user = yield getUserById(userId);
        if (!user) {
            Accounts._handleError("Can't find user");
        }
        // pick the first email if we weren't passed an email.
        if (!email && user.emails && user.emails[0]) {
            email = user.emails[0].address;
        }
        // make sure we have a valid email
        if (!email || !pluckAddresses(user.emails).includes(email)) {
            Accounts._handleError("No such email for user.");
        }
        const token = Random.secret();
        const tokenRecord = {
            token,
            email,
            when: new Date()
        };
        if (reason === 'resetPassword') {
            tokenRecord.reason = 'reset';
        } else if (reason === 'enrollAccount') {
            tokenRecord.reason = 'enroll';
        } else if (reason) {
            // fallback so that this function can be used for unknown reasons as well
            tokenRecord.reason = reason;
        }
        if (extraTokenData) {
            Object.assign(tokenRecord, extraTokenData);
        }
        // if this method is called from the enroll account work-flow then
        // store the token record in 'services.password.enroll' db field
        // else store the token record in in 'services.password.reset' db field
        if (reason === "enrollAccount") {
            yield Meteor.users.updateAsync({
                _id: user._id
            }, {
                $set: {
                    "services.password.enroll": tokenRecord
                }
            });
            // before passing to template, update user object with new token
            Meteor._ensure(user, "services", "password").enroll = tokenRecord;
        } else {
            yield Meteor.users.updateAsync({
                _id: user._id
            }, {
                $set: {
                    "services.password.reset": tokenRecord
                }
            });
            // before passing to template, update user object with new token
            Meteor._ensure(user, "services", "password").reset = tokenRecord;
        }
        return {
            email,
            user,
            token
        };
    })();
/**
 * @summary Generates asynchronously an e-mail verification token and saves it into the database.
 * @locus Server
 * @param {String} userId The id of the user to generate the  e-mail verification token for.
 * @param {String} email Which address of the user to generate the e-mail verification token for. This address must be in the user's `emails` list. If `null`, defaults to the first unverified email in the list.
 * @param {Object} [extraTokenData] Optional additional data to be added into the token record.
 * @returns {Promise<Object>} Promise of an object with {email, user, token} values.
 * @importFromPackage accounts-base
 */ Accounts.generateVerificationToken = (userId, email, extraTokenData)=>_async_to_generator(function*() {
        // Make sure the user exists, and email is one of their addresses.
        // Don't limit the fields in the user object since the user is returned
        // by the function and some other fields might be used elsewhere.
        const user = yield getUserById(userId);
        if (!user) {
            Accounts._handleError("Can't find user");
        }
        // pick the first unverified email if we weren't passed an email.
        if (!email) {
            const emailRecord = (user.emails || []).find((e)=>!e.verified);
            email = (emailRecord || {}).address;
            if (!email) {
                Accounts._handleError("That user has no unverified email addresses.");
            }
        }
        // make sure we have a valid email
        if (!email || !pluckAddresses(user.emails).includes(email)) {
            Accounts._handleError("No such email for user.");
        }
        const token = Random.secret();
        const tokenRecord = {
            token,
            // TODO: This should probably be renamed to "email" to match reset token record.
            address: email,
            when: new Date()
        };
        if (extraTokenData) {
            Object.assign(tokenRecord, extraTokenData);
        }
        yield Meteor.users.updateAsync({
            _id: user._id
        }, {
            $push: {
                'services.email.verificationTokens': tokenRecord
            }
        });
        // before passing to template, update user object with new token
        Meteor._ensure(user, 'services', 'email');
        if (!user.services.email.verificationTokens) {
            user.services.email.verificationTokens = [];
        }
        user.services.email.verificationTokens.push(tokenRecord);
        return {
            email,
            user,
            token
        };
    })();
// send the user an email with a link that when opened allows the user
// to set a new password, without the old password.
/**
 * @summary Send an email asynchronously with a link the user can use to reset their password.
 * @locus Server
 * @param {String} userId The id of the user to send email to.
 * @param {String} [email] Optional. Which address of the user's to send the email to. This address must be in the user's `emails` list. Defaults to the first email in the list.
 * @param {Object} [extraTokenData] Optional additional data to be added into the token record.
 * @param {Object} [extraParams] Optional additional params to be added to the reset url.
 * @returns {Promise<Object>} Promise of an object with {email, user, token, url, options} values.
 * @importFromPackage accounts-base
 */ Accounts.sendResetPasswordEmail = (userId, email, extraTokenData, extraParams)=>_async_to_generator(function*() {
        const { email: realEmail, user, token } = yield Accounts.generateResetToken(userId, email, 'resetPassword', extraTokenData);
        const url = yield Accounts._resolvePromise(Accounts.urls.resetPassword(token, extraParams));
        const options = yield Accounts.generateOptionsForEmail(realEmail, user, url, 'resetPassword');
        yield Email.sendAsync(options);
        if (Meteor.isDevelopment && !Meteor.isPackageTest) {
            console.log(`\nReset password URL: ${url}`);
        }
        return {
            email: realEmail,
            user,
            token,
            url,
            options
        };
    })();
// send the user an email informing them that their account was created, with
// a link that when opened both marks their email as verified and forces them
// to choose their password. The email must be one of the addresses in the
// user's emails field, or undefined to pick the first email automatically.
//
// This is not called automatically. It must be called manually if you
// want to use enrollment emails.
/**
 * @summary Send an email asynchronously with a link the user can use to set their initial password.
 * @locus Server
 * @param {String} userId The id of the user to send email to.
 * @param {String} [email] Optional. Which address of the user's to send the email to. This address must be in the user's `emails` list. Defaults to the first email in the list.
 * @param {Object} [extraTokenData] Optional additional data to be added into the token record.
 * @param {Object} [extraParams] Optional additional params to be added to the enrollment url.
 * @returns {Promise<Object>} Promise of an object {email, user, token, url, options} values.
 * @importFromPackage accounts-base
 */ Accounts.sendEnrollmentEmail = (userId, email, extraTokenData, extraParams)=>_async_to_generator(function*() {
        const { email: realEmail, user, token } = yield Accounts.generateResetToken(userId, email, 'enrollAccount', extraTokenData);
        const url = yield Accounts._resolvePromise(Accounts.urls.enrollAccount(token, extraParams));
        const options = yield Accounts.generateOptionsForEmail(realEmail, user, url, 'enrollAccount');
        yield Email.sendAsync(options);
        if (Meteor.isDevelopment && !Meteor.isPackageTest) {
            console.log(`\nEnrollment email URL: ${url}`);
        }
        return {
            email: realEmail,
            user,
            token,
            url,
            options
        };
    })();
// Take token from sendResetPasswordEmail or sendEnrollmentEmail, change
// the users password, and log them in.
Meteor.methods({
    resetPassword: function(...args) {
        return _async_to_generator(function*() {
            const token = args[0];
            const newPassword = args[1];
            return yield Accounts._loginMethod(this, "resetPassword", args, "password", ()=>_async_to_generator(function*() {
                    var _Accounts__check2faEnabled;
                    check(token, String);
                    check(newPassword, passwordValidator);
                    let user = yield Meteor.users.findOneAsync({
                        "services.password.reset.token": token
                    }, {
                        fields: {
                            services: 1,
                            emails: 1
                        }
                    });
                    let isEnroll = false;
                    // if token is in services.password.reset db field implies
                    // this method is was not called from enroll account workflow
                    // else this method is called from enroll account workflow
                    if (!user) {
                        user = yield Meteor.users.findOneAsync({
                            "services.password.enroll.token": token
                        }, {
                            fields: {
                                services: 1,
                                emails: 1
                            }
                        });
                        isEnroll = true;
                    }
                    if (!user) {
                        throw new Meteor.Error(403, "Token expired");
                    }
                    let tokenRecord = {};
                    if (isEnroll) {
                        tokenRecord = user.services.password.enroll;
                    } else {
                        tokenRecord = user.services.password.reset;
                    }
                    const { when, email } = tokenRecord;
                    let tokenLifetimeMs = Accounts._getPasswordResetTokenLifetimeMs();
                    if (isEnroll) {
                        tokenLifetimeMs = Accounts._getPasswordEnrollTokenLifetimeMs();
                    }
                    const currentTimeMs = Date.now();
                    if (currentTimeMs - when > tokenLifetimeMs) throw new Meteor.Error(403, "Token expired");
                    if (!pluckAddresses(user.emails).includes(email)) return {
                        userId: user._id,
                        error: new Meteor.Error(403, "Token has invalid email address")
                    };
                    // NOTE: We're about to invalidate tokens on the user, who we might be
                    // logged in as. Make sure to avoid logging ourselves out if this
                    // happens. But also make sure not to leave the connection in a state
                    // of having a bad token set if things fail.
                    const oldToken = Accounts._getLoginToken(this.connection.id);
                    Accounts._setLoginToken(user._id, this.connection, null);
                    const resetToOldToken = ()=>Accounts._setLoginToken(user._id, this.connection, oldToken);
                    const updator = yield getUpdatorForUserPassword(newPassword);
                    try {
                        // Update the user record by:
                        // - Changing the password to the new one
                        // - Forgetting about the reset token or enroll token that was just used
                        // - Verifying their email, since they got the password reset via email.
                        let affectedRecords = {};
                        // if reason is enroll then check services.password.enroll.token field for affected records
                        if (isEnroll) {
                            affectedRecords = yield Meteor.users.updateAsync({
                                _id: user._id,
                                "emails.address": email,
                                "services.password.enroll.token": token
                            }, {
                                $set: _object_spread({
                                    "emails.$.verified": true
                                }, updator.$set),
                                $unset: _object_spread({
                                    "services.password.enroll": 1
                                }, updator.$unset)
                            });
                        } else {
                            affectedRecords = yield Meteor.users.updateAsync({
                                _id: user._id,
                                "emails.address": email,
                                "services.password.reset.token": token
                            }, {
                                $set: _object_spread({
                                    "emails.$.verified": true
                                }, updator.$set),
                                $unset: _object_spread({
                                    "services.password.reset": 1
                                }, updator.$unset)
                            });
                        }
                        if (affectedRecords !== 1) return {
                            userId: user._id,
                            error: new Meteor.Error(403, "Invalid email")
                        };
                    } catch (err) {
                        resetToOldToken();
                        throw err;
                    }
                    // Replace all valid login tokens with new ones (changing
                    // password should invalidate existing sessions).
                    yield Accounts._clearAllLoginTokens(user._id);
                    if ((_Accounts__check2faEnabled = Accounts._check2faEnabled) === null || _Accounts__check2faEnabled === void 0 ? void 0 : _Accounts__check2faEnabled.call(Accounts, user)) {
                        return {
                            userId: user._id,
                            error: Accounts._handleError('Changed password, but user not logged in because 2FA is enabled', false, '2fa-enabled')
                        };
                    }
                    return {
                        userId: user._id
                    };
                }).call(this));
        }).call(this);
    }
});
///
/// EMAIL VERIFICATION
///
// send the user an email with a link that when opened marks that
// address as verified
/**
 * @summary Send an email asynchronously with a link the user can use verify their email address.
 * @locus Server
 * @param {String} userId The id of the user to send email to.
 * @param {String} [email] Optional. Which address of the user's to send the email to. This address must be in the user's `emails` list. Defaults to the first unverified email in the list.
 * @param {Object} [extraTokenData] Optional additional data to be added into the token record.
 * @param {Object} [extraParams] Optional additional params to be added to the verification url.
 * @returns {Promise<Object>} Promise of an object with {email, user, token, url, options} values.
 * @importFromPackage accounts-base
 */ Accounts.sendVerificationEmail = (userId, email, extraTokenData, extraParams)=>_async_to_generator(function*() {
        // XXX Also generate a link using which someone can delete this
        // account if they own said address but weren't those who created
        // this account.
        const { email: realEmail, user, token } = yield Accounts.generateVerificationToken(userId, email, extraTokenData);
        const url = yield Accounts._resolvePromise(Accounts.urls.verifyEmail(token, extraParams));
        const options = yield Accounts.generateOptionsForEmail(realEmail, user, url, 'verifyEmail');
        yield Email.sendAsync(options);
        if (Meteor.isDevelopment && !Meteor.isPackageTest) {
            console.log(`\nVerification email URL: ${url}`);
        }
        return {
            email: realEmail,
            user,
            token,
            url,
            options
        };
    })();
// Take token from sendVerificationEmail, mark the email as verified,
// and log them in.
Meteor.methods({
    verifyEmail: function(...args) {
        return _async_to_generator(function*() {
            const token = args[0];
            return yield Accounts._loginMethod(this, "verifyEmail", args, "password", ()=>_async_to_generator(function*() {
                    var _Accounts__check2faEnabled;
                    check(token, String);
                    const user = yield Meteor.users.findOneAsync({
                        'services.email.verificationTokens.token': token
                    }, {
                        fields: {
                            services: 1,
                            emails: 1
                        }
                    });
                    if (!user) throw new Meteor.Error(403, "Verify email link expired");
                    const tokenRecord = yield user.services.email.verificationTokens.find((t)=>t.token == token);
                    if (!tokenRecord) return {
                        userId: user._id,
                        error: new Meteor.Error(403, "Verify email link expired")
                    };
                    const emailsRecord = user.emails.find((e)=>e.address == tokenRecord.address);
                    if (!emailsRecord) return {
                        userId: user._id,
                        error: new Meteor.Error(403, "Verify email link is for unknown address")
                    };
                    // By including the address in the query, we can use 'emails.$' in the
                    // modifier to get a reference to the specific object in the emails
                    // array. See
                    // http://www.mongodb.org/display/DOCS/Updating/#Updating-The%24positionaloperator)
                    // http://www.mongodb.org/display/DOCS/Updating#Updating-%24pull
                    yield Meteor.users.updateAsync({
                        _id: user._id,
                        'emails.address': tokenRecord.address
                    }, {
                        $set: {
                            'emails.$.verified': true
                        },
                        $pull: {
                            'services.email.verificationTokens': {
                                address: tokenRecord.address
                            }
                        }
                    });
                    if ((_Accounts__check2faEnabled = Accounts._check2faEnabled) === null || _Accounts__check2faEnabled === void 0 ? void 0 : _Accounts__check2faEnabled.call(Accounts, user)) {
                        return {
                            userId: user._id,
                            error: Accounts._handleError('Email verified, but user not logged in because 2FA is enabled', false, '2fa-enabled')
                        };
                    }
                    return {
                        userId: user._id
                    };
                })());
        }).call(this);
    }
});
/**
 * @summary Asynchronously replace an email address for a user. Use this instead of directly
 * updating the database. The operation will fail if there is a different user
 * with an email only differing in case. If the specified user has an existing
 * email only differing in case however, we replace it.
 * @locus Server
 * @param {String} userId The ID of the user to update.
 * @param {String} oldEmail The email address to replace.
 * @param {String} newEmail The new email address to use.
 * @param {Boolean} [verified] Optional - whether the new email address should
 * be marked as verified. Defaults to false.
 * @importFromPackage accounts-base
 */ Accounts.replaceEmailAsync = (userId, oldEmail, newEmail, verified)=>_async_to_generator(function*() {
        check(userId, Match.NonEmptyString);
        check(oldEmail, Match.NonEmptyString);
        check(newEmail, Match.NonEmptyString);
        check(verified, Match.Optional(Boolean));
        if (verified === void 0) {
            verified = false;
        }
        const user = yield getUserById(userId, {
            fields: {
                _id: 1
            }
        });
        if (!user) throw new Meteor.Error(403, "User not found");
        // Ensure no user already has this new email
        yield Accounts._checkForCaseInsensitiveDuplicates("emails.address", "Email", newEmail, user._id);
        const result = yield Meteor.users.updateAsync({
            _id: user._id,
            'emails.address': oldEmail
        }, {
            $set: {
                'emails.$.address': newEmail,
                'emails.$.verified': verified
            }
        });
        if (result.modifiedCount === 0) {
            throw new Meteor.Error(404, "No user could be found with old email");
        }
    })();
/**
 * @summary Asynchronously add an email address for a user. Use this instead of directly
 * updating the database. The operation will fail if there is a different user
 * with an email only differing in case. If the specified user has an existing
 * email only differing in case however, we replace it.
 * @locus Server
 * @param {String} userId The ID of the user to update.
 * @param {String} newEmail A new email address for the user.
 * @param {Boolean} [verified] Optional - whether the new email address should
 * be marked as verified. Defaults to false.
 * @importFromPackage accounts-base
 */ Accounts.addEmailAsync = (userId, newEmail, verified)=>_async_to_generator(function*() {
        check(userId, Match.NonEmptyString);
        check(newEmail, Match.NonEmptyString);
        check(verified, Match.Optional(Boolean));
        if (verified === void 0) {
            verified = false;
        }
        const user = yield getUserById(userId, {
            fields: {
                emails: 1
            }
        });
        if (!user) throw new Meteor.Error(403, "User not found");
        // Allow users to change their own email to a version with a different case
        // We don't have to call checkForCaseInsensitiveDuplicates to do a case
        // insensitive check across all emails in the database here because: (1) if
        // there is no case-insensitive duplicate between this user and other users,
        // then we are OK and (2) if this would create a conflict with other users
        // then there would already be a case-insensitive duplicate and we can't fix
        // that in this code anyway.
        const caseInsensitiveRegExp = new RegExp(`^${Meteor._escapeRegExp(newEmail)}$`, "i");
        // TODO: This is a linear search. If we have a lot of emails.
        //  we should consider using a different data structure.
        const updatedEmail = (emails = [], _id)=>_async_to_generator(function*() {
                let updated = false;
                for (const email of emails){
                    if (caseInsensitiveRegExp.test(email.address)) {
                        yield Meteor.users.updateAsync({
                            _id: _id,
                            "emails.address": email.address
                        }, {
                            $set: {
                                "emails.$.address": newEmail,
                                "emails.$.verified": verified
                            }
                        });
                        updated = true;
                    }
                }
                return updated;
            })();
        const didUpdateOwnEmail = yield updatedEmail(user.emails, user._id);
        // In the other updates below, we have to do another call to
        // checkForCaseInsensitiveDuplicates to make sure that no conflicting values
        // were added to the database in the meantime. We don't have to do this for
        // the case where the user is updating their email address to one that is the
        // same as before, but only different because of capitalization. Read the
        // big comment above to understand why.
        if (didUpdateOwnEmail) {
            return;
        }
        // Perform a case insensitive check for duplicates before update
        yield Accounts._checkForCaseInsensitiveDuplicates("emails.address", "Email", newEmail, user._id);
        yield Meteor.users.updateAsync({
            _id: user._id
        }, {
            $addToSet: {
                emails: {
                    address: newEmail,
                    verified: verified
                }
            }
        });
        // Perform another check after update, in case a matching user has been
        // inserted in the meantime
        try {
            yield Accounts._checkForCaseInsensitiveDuplicates("emails.address", "Email", newEmail, user._id);
        } catch (ex) {
            // Undo update if the check fails
            yield Meteor.users.updateAsync({
                _id: user._id
            }, {
                $pull: {
                    emails: {
                        address: newEmail
                    }
                }
            });
            throw ex;
        }
    })();
/**
 * @summary Remove an email address asynchronously for a user. Use this instead of updating
 * the database directly.
 * @locus Server
 * @param {String} userId The ID of the user to update.
 * @param {String} email The email address to remove.
 * @importFromPackage accounts-base
 */ Accounts.removeEmail = (userId, email)=>_async_to_generator(function*() {
        check(userId, Match.NonEmptyString);
        check(email, Match.NonEmptyString);
        const user = yield getUserById(userId, {
            fields: {
                _id: 1
            }
        });
        if (!user) throw new Meteor.Error(403, "User not found");
        yield Meteor.users.updateAsync({
            _id: user._id
        }, {
            $pull: {
                emails: {
                    address: email
                }
            }
        });
    })();
///
/// CREATING USERS
///
// Shared createUser function called from the createUser method, both
// if originates in client or server code. Calls user provided hooks,
// does the actual user insertion.
//
// returns the user id
const createUser = (options)=>_async_to_generator(function*() {
        // Unknown keys allowed, because a onCreateUserHook can take arbitrary
        // options.
        check(options, Match.ObjectIncluding({
            username: Match.Optional(String),
            email: Match.Optional(String),
            password: Match.Optional(passwordValidator)
        }));
        const { username, email, password } = options;
        if (!username && !email) throw new Meteor.Error(400, "Need to set a username or email");
        const user = {
            services: {}
        };
        if (password) {
            const hashed = yield hashPassword(password);
            const argon2Enabled = Accounts._argon2Enabled();
            if (argon2Enabled === false) {
                user.services.password = {
                    bcrypt: hashed
                };
            } else {
                user.services.password = {
                    argon2: hashed
                };
            }
        }
        return yield Accounts._createUserCheckingDuplicates({
            user,
            email,
            username,
            options
        });
    })();
// method for create user. Requests come from the client.
Meteor.methods({
    createUser: function(...args) {
        return _async_to_generator(function*() {
            const options = args[0];
            return yield Accounts._loginMethod(this, "createUser", args, "password", ()=>_async_to_generator(function*() {
                    // createUser() above does more checking.
                    check(options, Object);
                    if (Accounts._options.forbidClientAccountCreation) return {
                        error: new Meteor.Error(403, "Signups forbidden")
                    };
                    const userId = yield Accounts.createUserVerifyingEmail(options);
                    // client gets logged in as the new user afterwards.
                    return {
                        userId: userId
                    };
                })());
        }).call(this);
    }
});
/**
 * @summary Creates an user asynchronously and sends an email if `options.email` is informed.
 * Then if the `sendVerificationEmail` option from the `Accounts` package is
 * enabled, you'll send a verification email if `options.password` is informed,
 * otherwise you'll send an enrollment email.
 * @locus Server
 * @param {Object} options The options object to be passed down when creating
 * the user
 * @param {String} options.username A unique name for this user.
 * @param {String} options.email The user's email address.
 * @param {String} options.password The user's password. This is __not__ sent in plain text over the wire.
 * @param {Object} options.profile The user's profile, typically including the `name` field.
 * @importFromPackage accounts-base
 * */ Accounts.createUserVerifyingEmail = (options)=>_async_to_generator(function*() {
        options = _object_spread({}, options);
        // Create user. result contains id and token.
        const userId = yield createUser(options);
        // safety belt. createUser is supposed to throw on error. send 500 error
        // instead of sending a verification email with empty userid.
        if (!userId) throw new Error("createUser failed to insert new user");
        // If `Accounts._options.sendVerificationEmail` is set, register
        // a token to verify the user's primary email, and send it to
        // that address.
        if (options.email && Accounts._options.sendVerificationEmail) {
            if (options.password) {
                yield Accounts.sendVerificationEmail(userId, options.email);
            } else {
                yield Accounts.sendEnrollmentEmail(userId, options.email);
            }
        }
        return userId;
    })();
// Create user directly on the server.
//
// Unlike the client version, this does not log you in as this user
// after creation.
//
// returns Promise<userId> or throws an error if it can't create
//
// XXX add another argument ("server options") that gets sent to onCreateUser,
// which is always empty when called from the createUser method? eg, "admin:
// true", which we want to prevent the client from setting, but which a custom
// method calling Accounts.createUser could set?
//
Accounts.createUserAsync = createUser;
// Create user directly on the server.
//
// Unlike the client version, this does not log you in as this user
// after creation.
//
// returns userId or throws an error if it can't create
//
// XXX add another argument ("server options") that gets sent to onCreateUser,
// which is always empty when called from the createUser method? eg, "admin:
// true", which we want to prevent the client from setting, but which a custom
// method calling Accounts.createUser could set?
//
Accounts.createUser = Accounts.createUserAsync;
///
/// PASSWORD-SPECIFIC INDEXES ON USERS
///
await Meteor.users.createIndexAsync('services.email.verificationTokens.token', {
    unique: true,
    sparse: true
});
await Meteor.users.createIndexAsync('services.password.reset.token', {
    unique: true,
    sparse: true
});
await Meteor.users.createIndexAsync('services.password.enroll.token', {
    unique: true,
    sparse: true
});
//*/
__reifyAsyncResult__();} catch (_reifyError) { __reifyAsyncResult__(_reifyError); }}, { self: this, async: true });
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"node_modules":{"argon2":{"package.json":function module(require,exports,module){

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                    //
// node_modules/meteor/accounts-password/node_modules/argon2/package.json                                             //
//                                                                                                                    //
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                      //
module.exports = {
  "name": "argon2",
  "version": "0.41.1",
  "main": "argon2.cjs"
};

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"argon2.cjs":function module(require,exports,module){

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                    //
// node_modules/meteor/accounts-password/node_modules/argon2/argon2.cjs                                               //
//                                                                                                                    //
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                      //
module.useNode();
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}},"bcrypt":{"package.json":function module(require,exports,module){

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                    //
// node_modules/meteor/accounts-password/node_modules/bcrypt/package.json                                             //
//                                                                                                                    //
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                      //
module.exports = {
  "name": "bcrypt",
  "version": "5.0.1",
  "main": "./bcrypt"
};

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"bcrypt.js":function module(require,exports,module){

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                    //
// node_modules/meteor/accounts-password/node_modules/bcrypt/bcrypt.js                                                //
//                                                                                                                    //
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                      //
module.useNode();
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}}}}}}},{
  "extensions": [
    ".js",
    ".json"
  ]
});


/* Exports */
return {
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/accounts-password/email_templates.js",
    "/node_modules/meteor/accounts-password/password_server.js"
  ]
}});

//# sourceURL=meteor://💻app/packages/accounts-password.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvYWNjb3VudHMtcGFzc3dvcmQvZW1haWxfdGVtcGxhdGVzLmpzIiwibWV0ZW9yOi8v8J+Su2FwcC9wYWNrYWdlcy9hY2NvdW50cy1wYXNzd29yZC9wYXNzd29yZF9zZXJ2ZXIuanMiXSwibmFtZXMiOlsiZ3JlZXQiLCJ3ZWxjb21lTXNnIiwidXNlciIsInVybCIsImdyZWV0aW5nIiwicHJvZmlsZSIsIm5hbWUiLCJBY2NvdW50cyIsImVtYWlsVGVtcGxhdGVzIiwiZnJvbSIsInNpdGVOYW1lIiwiTWV0ZW9yIiwiYWJzb2x1dGVVcmwiLCJyZXBsYWNlIiwicmVzZXRQYXNzd29yZCIsInN1YmplY3QiLCJ0ZXh0IiwidmVyaWZ5RW1haWwiLCJlbnJvbGxBY2NvdW50IiwiZ2V0VXNlckJ5SWQiLCJpZCIsIm9wdGlvbnMiLCJ1c2VycyIsImZpbmRPbmVBc3luYyIsIl9hZGREZWZhdWx0RmllbGRTZWxlY3RvciIsIl9iY3J5cHRSb3VuZHMiLCJfb3B0aW9ucyIsImJjcnlwdFJvdW5kcyIsIl9hcmdvbjJFbmFibGVkIiwiYXJnb24yRW5hYmxlZCIsIkFSR09OMl9UWVBFUyIsImFyZ29uMmkiLCJhcmdvbjIiLCJhcmdvbjJkIiwiYXJnb24yaWQiLCJfYXJnb24yVHlwZSIsImFyZ29uMlR5cGUiLCJfYXJnb24yVGltZUNvc3QiLCJhcmdvbjJUaW1lQ29zdCIsIl9hcmdvbjJNZW1vcnlDb3N0IiwiYXJnb24yTWVtb3J5Q29zdCIsIl9hcmdvbjJQYXJhbGxlbGlzbSIsImFyZ29uMlBhcmFsbGVsaXNtIiwiZ2V0UGFzc3dvcmRTdHJpbmciLCJwYXNzd29yZCIsIlNIQTI1NiIsImFsZ29yaXRobSIsIkVycm9yIiwiZGlnZXN0IiwiaGFzaFBhc3N3b3JkIiwiaGFzaCIsInR5cGUiLCJ0aW1lQ29zdCIsIm1lbW9yeUNvc3QiLCJwYXJhbGxlbGlzbSIsImJjcnlwdEhhc2giLCJnZXRSb3VuZHNGcm9tQmNyeXB0SGFzaCIsInJvdW5kcyIsImhhc2hTZWdtZW50cyIsInNwbGl0IiwibGVuZ3RoIiwicGFyc2VJbnQiLCJfZ2V0Um91bmRzRnJvbUJjcnlwdEhhc2giLCJnZXRBcmdvbjJQYXJhbXMiLCJyZWdleCIsIm1hdGNoIiwiX2dldEFyZ29uMlBhcmFtcyIsImdldFVzZXJQYXNzd29yZEhhc2giLCJzZXJ2aWNlcyIsImJjcnlwdCIsIl9jaGVja1Bhc3N3b3JkVXNlckZpZWxkcyIsIl9pZCIsImlzQmNyeXB0Iiwic3RhcnRzV2l0aCIsImlzQXJnb24iLCJ1cGRhdGVVc2VyUGFzc3dvcmREZWZlcmVkIiwiZm9ybWF0dGVkUGFzc3dvcmQiLCJkZWZlciIsInVwZGF0ZVVzZXJQYXNzd29yZCIsImdldFVwZGF0b3JGb3JVc2VyUGFzc3dvcmQiLCJlbmNyeXB0ZWRQYXNzd29yZCIsIiRzZXQiLCIkdW5zZXQiLCJ1cGRhdG9yIiwidXBkYXRlQXN5bmMiLCJjaGVja1Bhc3N3b3JkQXN5bmMiLCJyZXN1bHQiLCJ1c2VySWQiLCJjb25zb2xlIiwid2FybiIsInZlcmlmeSIsImVycm9yIiwiX2hhbmRsZUVycm9yIiwiaGFzaFJvdW5kcyIsImJjcnlwdENvbXBhcmUiLCJwYXJhbXNDaGFuZ2VkIiwiYXJnb24yUGFyYW1zIiwiX2NoZWNrUGFzc3dvcmRBc3luYyIsInBhc3N3b3JkVmFsaWRhdG9yIiwiTWF0Y2giLCJPbmVPZiIsIldoZXJlIiwic3RyIiwidGVzdCIsIlN0cmluZyIsInNldHRpbmdzIiwicGFja2FnZXMiLCJhY2NvdW50cyIsInBhc3N3b3JkTWF4TGVuZ3RoIiwicmVnaXN0ZXJMb2dpbkhhbmRsZXIiLCJ1bmRlZmluZWQiLCJjaGVjayIsIl91c2VyUXVlcnlWYWxpZGF0b3IiLCJjb2RlIiwiT3B0aW9uYWwiLCJOb25FbXB0eVN0cmluZyIsIl9maW5kVXNlckJ5UXVlcnkiLCJmaWVsZHMiLCJfY2hlY2syZmFFbmFibGVkIiwiX2lzVG9rZW5WYWxpZCIsInR3b0ZhY3RvckF1dGhlbnRpY2F0aW9uIiwic2VjcmV0Iiwic2V0VXNlcm5hbWUiLCJuZXdVc2VybmFtZSIsInVzZXJuYW1lIiwib2xkVXNlcm5hbWUiLCJfY2hlY2tGb3JDYXNlSW5zZW5zaXRpdmVEdXBsaWNhdGVzIiwiZXgiLCJtZXRob2RzIiwiY2hhbmdlUGFzc3dvcmQiLCJvbGRQYXNzd29yZCIsIm5ld1Bhc3N3b3JkIiwiY3VycmVudFRva2VuIiwiX2dldExvZ2luVG9rZW4iLCJjb25uZWN0aW9uIiwiJHB1bGwiLCJoYXNoZWRUb2tlbiIsIiRuZSIsInBhc3N3b3JkQ2hhbmdlZCIsInNldFBhc3N3b3JkQXN5bmMiLCJuZXdQbGFpbnRleHRQYXNzd29yZCIsIk1heWJlIiwibG9nb3V0IiwiQm9vbGVhbiIsInBsdWNrQWRkcmVzc2VzIiwiZW1haWxzIiwibWFwIiwiZW1haWwiLCJhZGRyZXNzIiwiZm9yZ290UGFzc3dvcmQiLCJmaW5kVXNlckJ5RW1haWwiLCJhbWJpZ3VvdXNFcnJvck1lc3NhZ2VzIiwiY2FzZVNlbnNpdGl2ZUVtYWlsIiwiZmluZCIsInRvTG93ZXJDYXNlIiwic2VuZFJlc2V0UGFzc3dvcmRFbWFpbCIsImdlbmVyYXRlUmVzZXRUb2tlbiIsInJlYXNvbiIsImV4dHJhVG9rZW5EYXRhIiwiaW5jbHVkZXMiLCJ0b2tlbiIsIlJhbmRvbSIsInRva2VuUmVjb3JkIiwid2hlbiIsIkRhdGUiLCJPYmplY3QiLCJhc3NpZ24iLCJfZW5zdXJlIiwiZW5yb2xsIiwicmVzZXQiLCJnZW5lcmF0ZVZlcmlmaWNhdGlvblRva2VuIiwiZW1haWxSZWNvcmQiLCJlIiwidmVyaWZpZWQiLCIkcHVzaCIsInZlcmlmaWNhdGlvblRva2VucyIsInB1c2giLCJleHRyYVBhcmFtcyIsInJlYWxFbWFpbCIsIl9yZXNvbHZlUHJvbWlzZSIsInVybHMiLCJnZW5lcmF0ZU9wdGlvbnNGb3JFbWFpbCIsIkVtYWlsIiwic2VuZEFzeW5jIiwiaXNEZXZlbG9wbWVudCIsImlzUGFja2FnZVRlc3QiLCJsb2ciLCJzZW5kRW5yb2xsbWVudEVtYWlsIiwiYXJncyIsIl9sb2dpbk1ldGhvZCIsImlzRW5yb2xsIiwidG9rZW5MaWZldGltZU1zIiwiX2dldFBhc3N3b3JkUmVzZXRUb2tlbkxpZmV0aW1lTXMiLCJfZ2V0UGFzc3dvcmRFbnJvbGxUb2tlbkxpZmV0aW1lTXMiLCJjdXJyZW50VGltZU1zIiwibm93Iiwib2xkVG9rZW4iLCJfc2V0TG9naW5Ub2tlbiIsInJlc2V0VG9PbGRUb2tlbiIsImFmZmVjdGVkUmVjb3JkcyIsImVyciIsIl9jbGVhckFsbExvZ2luVG9rZW5zIiwic2VuZFZlcmlmaWNhdGlvbkVtYWlsIiwidCIsImVtYWlsc1JlY29yZCIsInJlcGxhY2VFbWFpbEFzeW5jIiwib2xkRW1haWwiLCJuZXdFbWFpbCIsIm1vZGlmaWVkQ291bnQiLCJhZGRFbWFpbEFzeW5jIiwiY2FzZUluc2Vuc2l0aXZlUmVnRXhwIiwiUmVnRXhwIiwiX2VzY2FwZVJlZ0V4cCIsInVwZGF0ZWRFbWFpbCIsInVwZGF0ZWQiLCJkaWRVcGRhdGVPd25FbWFpbCIsIiRhZGRUb1NldCIsInJlbW92ZUVtYWlsIiwiY3JlYXRlVXNlciIsIk9iamVjdEluY2x1ZGluZyIsImhhc2hlZCIsIl9jcmVhdGVVc2VyQ2hlY2tpbmdEdXBsaWNhdGVzIiwiZm9yYmlkQ2xpZW50QWNjb3VudENyZWF0aW9uIiwiY3JlYXRlVXNlclZlcmlmeWluZ0VtYWlsIiwiY3JlYXRlVXNlckFzeW5jIiwiY3JlYXRlSW5kZXhBc3luYyIsInVuaXF1ZSIsInNwYXJzZSJdLCJtYXBwaW5ncyI6Ijs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLE1BQU1BLFFBQVFDLGNBQWMsQ0FBQ0MsTUFBTUM7UUFDakMsTUFBTUMsV0FDSkYsS0FBS0csT0FBTyxJQUFJSCxLQUFLRyxPQUFPLENBQUNDLElBQUksR0FDN0IsQ0FBQyxNQUFNLEVBQUVKLEtBQUtHLE9BQU8sQ0FBQ0MsSUFBSSxDQUFDLENBQUMsQ0FBQyxHQUM3QjtRQUNOLE9BQU8sR0FBR0YsU0FBUzs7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LE1BQU1yQyxTQUFTbU0scUJBQXFCLENBQUNuSCxRQUFRbEUsUUFBUThILEtBQUs7WUFDNUQsT0FBTztnQkFDTCxNQUFNNUksU0FBU29MLG1CQUFtQixDQUFDcEcsUUFBUWxFLFFBQVE4SCxLQUFLO1lBQzFEO1FBQ0Y7UUFFQSxPQUFPNUQ7SUFDVDtBQUVGLHNDQUFzQztBQUN0QyxFQUFFO0FBQ0YsbUVBQW1FO0FBQ25FLGtCQUFrQjtBQUNsQixFQUFFO0FBQ0YsZ0VBQWdFO0FBQ2hFLEVBQUU7QUFDRiw4RUFBOEU7QUFDOUUsNEVBQTRFO0FBQzVFLDhFQUE4RTtBQUM5RSxnREFBZ0Q7QUFDaEQsRUFBRTtBQUVGaEYsU0FBU3lOLGVBQWUsR0FBR047QUFFM0Isc0NBQXNDO0FBQ3RDLEVBQUU7QUFDRixtRUFBbUU7QUFDbkUsa0JBQWtCO0FBQ2xCLEVBQUU7QUFDRix1REFBdUQ7QUFDdkQsRUFBRTtBQUNGLDhFQUE4RTtBQUM5RSw0RUFBNEU7QUFDNUUsOEVBQThFO0FBQzlFLGdEQUFnRDtBQUNoRCxFQUFFO0FBRUZuTixTQUFTbU4sVUFBVSxHQUFHbk4sU0FBU3lOLGVBQWU7QUFFOUMsR0FBRztBQUNILHNDQUFzQztBQUN0QyxHQUFHO0FBQ0gsTUFBTXJOLE9BQU9XLEtBQUssQ0FBQzJNLGdCQUFnQixDQUFDLDJDQUNsQztJQUFFQyxRQUFRO0lBQU1DLFFBQVE7QUFBSztBQUMvQixNQUFNeE4sT0FBT1csS0FBSyxDQUFDMk0sZ0JBQWdCLENBQUMsaUNBQ2xDO0lBQUVDLFFBQVE7SUFBTUMsUUFBUTtBQUFLO0FBQy9CLE1BQU14TixPQUFPVyxLQUFLLENBQUMyTSxnQkFBZ0IsQ0FBQyxrQ0FDbEM7SUFBRUMsUUFBUTtJQUFNQyxRQUFRO0FBQUsiLCJmaWxlIjoiL3BhY2thZ2VzL2FjY291bnRzLXBhc3N3b3JkLmpzIiwic291cmNlc0NvbnRlbnQiOlsiY29uc3QgZ3JlZXQgPSB3ZWxjb21lTXNnID0+ICh1c2VyLCB1cmwpID0+IHtcbiAgY29uc3QgZ3JlZXRpbmcgPVxuICAgIHVzZXIucHJvZmlsZSAmJiB1c2VyLnByb2ZpbGUubmFtZVxuICAgICAgPyBgSGVsbG8gJHt1c2VyLnByb2ZpbGUubmFtZX0sYFxuICAgICAgOiAnSGVsbG8sJztcbiAgcmV0dXJuIGAke2dyZWV0aW5nfVxuXG4ke3dlbGNvbWVNc2d9LCBzaW1wbHkgY2xpY2sgdGhlIGxpbmsgYmVsb3cuXG5cbiR7dXJsfVxuXG5UaGFuayB5b3UuXG5gO1xufTtcblxuLyoqXG4gKiBAc3VtbWFyeSBPcHRpb25zIHRvIGN1c3RvbWl6ZSBlbWFpbHMgc2VudCBmcm9tIHRoZSBBY2NvdW50cyBzeXN0ZW0uXG4gKiBAbG9jdXMgU2VydmVyXG4gKiBAaW1wb3J0RnJvbVBhY2thZ2UgYWNjb3VudHMtYmFzZVxuICovXG5BY2NvdW50cy5lbWFpbFRlbXBsYXRlcyA9IHtcbiAgLi4uKEFjY291bnRzLmVtYWlsVGVtcGxhdGVzIHx8IHt9KSxcbiAgZnJvbTogJ0FjY291bnRzIEV4YW1wbGUgPG5vLXJlcGx5QGV4YW1wbGUuY29tPicsXG4gIHNpdGVOYW1lOiBNZXRlb3IuYWJzb2x1dGVVcmwoKVxuICAgIC5yZXBsYWNlKC9eaHR0cHM/OlxcL1xcLy8sICcnKVxuICAgIC5yZXBsYWNlKC9cXC8kLywgJycpLFxuXG4gIHJlc2V0UGFzc3dvcmQ6IHtcbiAgICBzdWJqZWN0OiAoKSA9PlxuICAgICAgYEhvdyB0byByZXNldCB5b3VyIHBhc3N3b3JkIG9uICR7QWNjb3VudHMuZW1haWxUZW1wbGF0ZXMuc2l0ZU5hbWV9YCxcbiAgICB0ZXh0OiBncmVldCgnVG8gcmVzZXQgeW91ciBwYXNzd29yZCcpLFxuICB9LFxuICB2ZXJpZnlFbWFpbDoge1xuICAgIHN1YmplY3Q6ICgpID0+XG4gICAgICBgSG93IHRvIHZlcmlmeSBlbWFpbCBhZGRyZXNzIG9uICR7QWNjb3VudHMuZW1haWxUZW1wbGF0ZXMuc2l0ZU5hbWV9YCxcbiAgICB0ZXh0OiBncmVldCgnVG8gdmVyaWZ5IHlvdXIgYWNjb3VudCBlbWFpbCcpLFxuICB9LFxuICBlbnJvbGxBY2NvdW50OiB7XG4gICAgc3ViamVjdDogKCkgPT5cbiAgICAgIGBBbiBhY2NvdW50IGhhcyBiZWVuIGNyZWF0ZWQgZm9yIHlvdSBvbiAke0FjY291bnRzLmVtYWlsVGVtcGxhdGVzLnNpdGVOYW1lfWAsXG4gICAgdGV4dDogZ3JlZXQoJ1RvIHN0YXJ0IHVzaW5nIHRoZSBzZXJ2aWNlJyksXG4gIH0sXG59O1xuIiwiaW1wb3J0IGFyZ29uMiBmcm9tIFwiYXJnb24yXCI7XG5pbXBvcnQgeyBBY2NvdW50cyB9IGZyb20gXCJtZXRlb3IvYWNjb3VudHMtYmFzZVwiO1xuaW1wb3J0IHsgY2hlY2ssIE1hdGNoIH0gZnJvbSAnbWV0ZW9yL2NoZWNrJztcbmltcG9ydCB7IGhhc2ggYXMgYmNyeXB0SGFzaCwgY29tcGFyZSBhcyBiY3J5cHRDb21wYXJlIH0gZnJvbSAnYmNyeXB0JztcblxuLy8gVXRpbGl0eSBmb3IgZ3JhYmJpbmcgdXNlclxuY29uc3QgZ2V0VXNlckJ5SWQgPVxuICBhc3luYyAoaWQsIG9wdGlvbnMpID0+XG4gICAgYXdhaXQgTWV0ZW9yLnVzZXJzLmZpbmRPbmVBc3luYyhpZCwgQWNjb3VudHMuX2FkZERlZmF1bHRGaWVsZFNlbGVjdG9yKG9wdGlvbnMpKTtcblxuLy8gVXNlciByZWNvcmRzIGhhdmUgdHdvIGZpZWxkcyB0aGF0IGFyZSB1c2VkIGZvciBwYXNzd29yZC1iYXNlZCBsb2dpbjpcbi8vIC0gJ3NlcnZpY2VzLnBhc3N3b3JkLmJjcnlwdCcsIHdoaWNoIHN0b3JlcyB0aGUgYmNyeXB0IHBhc3N3b3JkLCB3aGljaCB3aWxsIGJlIGRlcHJlY2F0ZWRcbi8vIC0gJ3NlcnZpY2VzLnBhc3N3b3JkLmFyZ29uMicsIHdoaWNoIHN0b3JlcyB0aGUgYXJnb24yIHBhc3N3b3JkXG4vL1xuLy8gV2hlbiB0aGUgY2xpZW50IHNlbmRzIGEgcGFzc3dvcmQgdG8gdGhlIHNlcnZlciwgaXQgY2FuIGVpdGhlciBiZSBhXG4vLyBzdHJpbmcgKHRoZSBwbGFpbnRleHQgcGFzc3dvcmQpIG9yIGFuIG9iamVjdCB3aXRoIGtleXMgJ2RpZ2VzdCcgYW5kXG4vLyAnYWxnb3JpdGhtJyAobXVzdCBiZSBcInNoYS0yNTZcIiBmb3Igbm93KS4gVGhlIE1ldGVvciBjbGllbnQgYWx3YXlzIHNlbmRzXG4vLyBwYXNzd29yZCBvYmplY3RzIHsgZGlnZXN0OiAqLCBhbGdvcml0aG06IFwic2hhLTI1NlwiIH0sIGJ1dCBERFAgY2xpZW50c1xuLy8gdGhhdCBkb24ndCBoYXZlIGFjY2VzcyB0byBTSEEgY2FuIGp1c3Qgc2VuZCBwbGFpbnRleHQgcGFzc3dvcmRzIGFzXG4vLyBzdHJpbmdzLlxuLy9cbi8vIFdoZW4gdGhlIHNlcnZlciByZWNlaXZlcyBhIHBsYWludGV4dCBwYXNzd29yZCBhcyBhIHN0cmluZywgaXQgYWx3YXlzXG4vLyBoYXNoZXMgaXQgd2l0aCBTSEEyNTYgYmVmb3JlIHBhc3NpbmcgaXQgaW50byBiY3J5cHQgLyBhcmdvbjIuIFdoZW4gdGhlIHNlcnZlclxuLy8gcmVjZWl2ZXMgYSBwYXNzd29yZCBhcyBhbiBvYmplY3QsIGl0IGFzc2VydHMgdGhhdCB0aGUgYWxnb3JpdGhtIGlzXG4vLyBcInNoYS0yNTZcIiBhbmQgdGhlbiBwYXNzZXMgdGhlIGRpZ2VzdCB0byBiY3J5cHQgLyBhcmdvbjIuXG5cbkFjY291bnRzLl9iY3J5cHRSb3VuZHMgPSAoKSA9PiBBY2NvdW50cy5fb3B0aW9ucy5iY3J5cHRSb3VuZHMgfHwgMTA7XG5cbkFjY291bnRzLl9hcmdvbjJFbmFibGVkID0gKCkgPT4gQWNjb3VudHMuX29wdGlvbnMuYXJnb24yRW5hYmxlZCB8fCBmYWxzZTtcblxuY29uc3QgQVJHT04yX1RZUEVTID0ge1xuICBhcmdvbjJpOiBhcmdvbjIuYXJnb24yaSxcbiAgYXJnb24yZDogYXJnb24yLmFyZ29uMmQsXG4gIGFyZ29uMmlkOiBhcmdvbjIuYXJnb24yaWRcbn07XG5cbkFjY291bnRzLl9hcmdvbjJUeXBlID0gKCkgPT4gQVJHT04yX1RZUEVTW0FjY291bnRzLl9vcHRpb25zLmFyZ29uMlR5cGVdIHx8IGFyZ29uMi5hcmdvbjJpZDtcbkFjY291bnRzLl9hcmdvbjJUaW1lQ29zdCA9ICgpID0+IEFjY291bnRzLl9vcHRpb25zLmFyZ29uMlRpbWVDb3N0IHx8IDI7XG5BY2NvdW50cy5fYXJnb24yTWVtb3J5Q29zdCA9ICgpID0+IEFjY291bnRzLl9vcHRpb25zLmFyZ29uMk1lbW9yeUNvc3QgfHwgMTk0NTY7XG5BY2NvdW50cy5fYXJnb24yUGFyYWxsZWxpc20gPSAoKSA9PiBBY2NvdW50cy5fb3B0aW9ucy5hcmdvbjJQYXJhbGxlbGlzbSB8fCAxO1xuXG4vKipcbiAqIEV4dHJhY3RzIHRoZSBzdHJpbmcgdG8gYmUgZW5jcnlwdGVkIHVzaW5nIGJjcnlwdCBvciBBcmdvbjIgZnJvbSB0aGUgZ2l2ZW4gYHBhc3N3b3JkYC5cbiAqXG4gKiBAcGFyYW0ge3N0cmluZ3xPYmplY3R9IHBhc3N3b3JkIC0gVGhlIHBhc3N3b3JkIHByb3ZpZGVkIGJ5IHRoZSBjbGllbnQuIEl0IGNhbiBiZTpcbiAqICAtIEEgcGxhaW50ZXh0IHN0cmluZyBwYXNzd29yZC5cbiAqICAtIEFuIG9iamVjdCB3aXRoIHRoZSBmb2xsb3dpbmcgcHJvcGVydGllczpcbiAqICAgICAgQHByb3BlcnR5IHtzdHJpbmd9IGRpZ2VzdCAtIFRoZSBoYXNoZWQgcGFzc3dvcmQuXG4gKiAgICAgIEBwcm9wZXJ0eSB7c3RyaW5nfSBhbGdvcml0aG0gLSBUaGUgaGFzaGluZyBhbGdvcml0aG0gdXNlZC4gTXVzdCBiZSBcInNoYS0yNTZcIi5cbiAqXG4gKiBAcmV0dXJucyB7c3RyaW5nfSAtIFRoZSByZXN1bHRpbmcgcGFzc3dvcmQgc3RyaW5nIHRvIGVuY3J5cHQuXG4gKlxuICogQHRocm93cyB7RXJyb3J9IC0gSWYgdGhlIGBhbGdvcml0aG1gIGluIHRoZSBwYXNzd29yZCBvYmplY3QgaXMgbm90IFwic2hhLTI1NlwiLlxuICovXG5jb25zdCBnZXRQYXNzd29yZFN0cmluZyA9IHBhc3N3b3JkID0+IHtcbiAgaWYgKHR5cGVvZiBwYXNzd29yZCA9PT0gXCJzdHJpbmdcIikge1xuICAgIHBhc3N3b3JkID0gU0hBMjU2KHBhc3N3b3JkKTtcbiAgfVxuICBlbHNlIHsgLy8gJ3Bhc3N3b3JkJyBpcyBhbiBvYmplY3RcbiAgICBpZiAocGFzc3dvcmQuYWxnb3JpdGhtICE9PSBcInNoYS0yNTZcIikge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiSW52YWxpZCBwYXNzd29yZCBoYXNoIGFsZ29yaXRobS4gXCIgK1xuICAgICAgICBcIk9ubHkgJ3NoYS0yNTYnIGlzIGFsbG93ZWQuXCIpO1xuICAgIH1cbiAgICBwYXNzd29yZCA9IHBhc3N3b3JkLmRpZ2VzdDtcbiAgfVxuICByZXR1cm4gcGFzc3dvcmQ7XG59O1xuXG4vKipcbiAqIEVuY3J5cHQgdGhlIGdpdmVuIGBwYXNzd29yZGAgdXNpbmcgZWl0aGVyIGJjcnlwdCBvciBBcmdvbjIuXG4gKiBAcGFyYW0gcGFzc3dvcmQgY2FuIGJlIGEgc3RyaW5nIChpbiB3aGljaCBjYXNlIGl0IHdpbGwgYmUgcnVuIHRocm91Z2ggU0hBMjU2IGJlZm9yZSBlbmNyeXB0aW9uKSBvciBhbiBvYmplY3Qgd2l0aCBwcm9wZXJ0aWVzIGBkaWdlc3RgIGFuZCBgYWxnb3JpdGhtYCAoaW4gd2hpY2ggY2FzZSB3ZSBiY3J5cHQgb3IgQXJnb24yIGBwYXNzd29yZC5kaWdlc3RgKS5cbiAqIEByZXR1cm5zIHtQcm9taXNlPHN0cmluZz59IFRoZSBlbmNyeXB0ZWQgcGFzc3dvcmQuXG4gKi9cbmNvbnN0IGhhc2hQYXNzd29yZCA9IGFzeW5jIChwYXNzd29yZCkgPT4ge1xuICBwYXNzd29yZCA9IGdldFBhc3N3b3JkU3RyaW5nKHBhc3N3b3JkKTtcbiAgaWYgKEFjY291bnRzLl9hcmdvbjJFbmFibGVkKCkgPT09IHRydWUpIHtcbiAgICByZXR1cm4gYXdhaXQgYXJnb24yLmhhc2gocGFzc3dvcmQsIHtcbiAgICAgIHR5cGU6IEFjY291bnRzLl9hcmdvbjJUeXBlKCksXG4gICAgICB0aW1lQ29zdDogQWNjb3VudHMuX2FyZ29uMlRpbWVDb3N0KCksXG4gICAgICBtZW1vcnlDb3N0OiBBY2NvdW50cy5fYXJnb24yTWVtb3J5Q29zdCgpLFxuICAgICAgcGFyYWxsZWxpc206IEFjY291bnRzLl9hcmdvbjJQYXJhbGxlbGlzbSgpXG4gICAgfSk7XG4gIH1cbiAgZWxzZSB7XG4gICAgcmV0dXJuIGF3YWl0IGJjcnlwdEhhc2gocGFzc3dvcmQsIEFjY291bnRzLl9iY3J5cHRSb3VuZHMoKSk7XG4gIH1cbn07XG5cbi8vIEV4dHJhY3QgdGhlIG51bWJlciBvZiByb3VuZHMgdXNlZCBpbiB0aGUgc3BlY2lmaWVkIGJjcnlwdCBoYXNoLlxuY29uc3QgZ2V0Um91bmRzRnJvbUJjcnlwdEhhc2ggPSAoaGFzaCkgPT4ge1xuICBsZXQgcm91bmRzO1xuICBpZiAoaGFzaCkge1xuICAgIGNvbnN0IGhhc2hTZWdtZW50cyA9IGhhc2guc3BsaXQoXCIkXCIpO1xuICAgIGlmIChoYXNoU2VnbWVudHMubGVuZ3RoID4gMikge1xuICAgICAgcm91bmRzID0gcGFyc2VJbnQoaGFzaFNlZ21lbnRzWzJdLCAxMCk7XG4gICAgfVxuICB9XG4gIHJldHVybiByb3VuZHM7XG59O1xuQWNjb3VudHMuX2dldFJvdW5kc0Zyb21CY3J5cHRIYXNoID0gZ2V0Um91bmRzRnJvbUJjcnlwdEhhc2g7XG5cblxuLyoqXG4gKiBFeHRyYWN0IHJlYWRhYmxlIHBhcmFtZXRlcnMgZnJvbSBhbiBBcmdvbjIgaGFzaCBzdHJpbmcuXG4gKiBAcGFyYW0ge3N0cmluZ30gaGFzaCAtIFRoZSBBcmdvbjIgaGFzaCBzdHJpbmcuXG4gKiBAcmV0dXJucyB7b2JqZWN0fSBBbiBvYmplY3QgY29udGFpbmluZyB0aGUgcGFyc2VkIHBhcmFtZXRlcnMuXG4gKiBAdGhyb3dzIHtFcnJvcn0gSWYgdGhlIGhhc2ggZm9ybWF0IGlzIGludmFsaWQuXG4gKi9cbmZ1bmN0aW9uIGdldEFyZ29uMlBhcmFtcyhoYXNoKSB7XG4gIGNvbnN0IHJlZ2V4ID0gL15cXCQoYXJnb24yKD86aXxkfGlkKSlcXCR2PVxcZCtcXCRtPShcXGQrKSx0PShcXGQrKSxwPShcXGQrKS87XG5cbiAgY29uc3QgbWF0Y2ggPSBoYXNoLm1hdGNoKHJlZ2V4KTtcblxuICBpZiAoIW1hdGNoKSB7XG4gICAgdGhyb3cgbmV3IEVycm9yKFwiSW52YWxpZCBBcmdvbjIgaGFzaCBmb3JtYXQuXCIpO1xuICB9XG5cbiAgY29uc3QgWywgdHlwZSwgbWVtb3J5Q29zdCwgdGltZUNvc3QsIHBhcmFsbGVsaXNtXSA9IG1hdGNoO1xuXG4gIHJldHVybiB7XG4gICAgdHlwZTogQVJHT04yX1RZUEVTW3R5cGVdLFxuICAgIHRpbWVDb3N0OiBwYXJzZUludCh0aW1lQ29zdCwgMTApLFxuICAgIG1lbW9yeUNvc3Q6IHBhcnNlSW50KG1lbW9yeUNvc3QsIDEwKSxcbiAgICBwYXJhbGxlbGlzbTogcGFyc2VJbnQocGFyYWxsZWxpc20sIDEwKVxuICB9O1xufVxuXG5BY2NvdW50cy5fZ2V0QXJnb24yUGFyYW1zID0gZ2V0QXJnb24yUGFyYW1zO1xuXG5jb25zdCBnZXRVc2VyUGFzc3dvcmRIYXNoID0gdXNlciA9PiB7XG4gIHJldHVybiB1c2VyLnNlcnZpY2VzPy5wYXNzd29yZD8uYXJnb24yIHx8IHVzZXIuc2VydmljZXM/LnBhc3N3b3JkPy5iY3J5cHQ7XG59O1xuXG5BY2NvdW50cy5fY2hlY2tQYXNzd29yZFVzZXJGaWVsZHMgPSB7IF9pZDogMSwgc2VydmljZXM6IDEgfTtcblxuY29uc3QgaXNCY3J5cHQgPSAoaGFzaCkgPT4ge1xuICAvLyBiY3J5cHQgaGFzaGVzIHN0YXJ0IHdpdGggJDJhJCBvciAkMmIkXG4gIHJldHVybiBoYXNoLnN0YXJ0c1dpdGgoXCIkMlwiKTtcbn07XG5cbmNvbnN0IGlzQXJnb24gPSAoaGFzaCkgPT4ge1xuICAgIC8vIGFyZ29uMiBoYXNoZXMgc3RhcnQgd2l0aCAkYXJnb24yaSQsICRhcmdvbjJkJCBvciAkYXJnb24yaWQkXG4gICAgcmV0dXJuIGhhc2guc3RhcnRzV2l0aChcIiRhcmdvbjJcIik7XG59XG5cbmNvbnN0IHVwZGF0ZVVzZXJQYXNzd29yZERlZmVyZWQgPSAodXNlciwgZm9ybWF0dGVkUGFzc3dvcmQpID0+IHtcbiAgTWV0ZW9yLmRlZmVyKGFzeW5jICgpID0+IHtcbiAgICBhd2FpdCB1cGRhdGVVc2VyUGFzc3dvcmQodXNlciwgZm9ybWF0dGVkUGFzc3dvcmQpO1xuICB9KTtcbn07XG5cbi8qKlxuICogSGFzaGVzIHRoZSBwcm92aWRlZCBwYXNzd29yZCBhbmQgcmV0dXJucyBhbiBvYmplY3QgdGhhdCBjYW4gYmUgdXNlZCB0byB1cGRhdGUgdGhlIHVzZXIncyBwYXNzd29yZC5cbiAqIEBwYXJhbSBmb3JtYXR0ZWRQYXNzd29yZFxuICogQHJldHVybnMge1Byb21pc2U8eyRzZXQ6IHtcInNlcnZpY2VzLnBhc3N3b3JkLmJjcnlwdFwiOiBzdHJpbmd9fXx7JHVuc2V0OiB7XCJzZXJ2aWNlcy5wYXNzd29yZC5iY3J5cHRcIjogbnVtYmVyfSwgJHNldDoge1wic2VydmljZXMucGFzc3dvcmQuYXJnb24yXCI6IHN0cmluZ319Pn1cbiAqL1xuY29uc3QgZ2V0VXBkYXRvckZvclVzZXJQYXNzd29yZCA9IGFzeW5jIChmb3JtYXR0ZWRQYXNzd29yZCkgPT4ge1xuICBjb25zdCBlbmNyeXB0ZWRQYXNzd29yZCA9IGF3YWl0IGhhc2hQYXNzd29yZChmb3JtYXR0ZWRQYXNzd29yZCk7XG4gIGlmIChBY2NvdW50cy5fYXJnb24yRW5hYmxlZCgpID09PSBmYWxzZSkge1xuICAgIHJldHVybiB7XG4gICAgICAkc2V0OiB7XG4gICAgICAgIFwic2VydmljZXMucGFzc3dvcmQuYmNyeXB0XCI6IGVuY3J5cHRlZFBhc3N3b3JkXG4gICAgICB9LFxuICAgICAgJHVuc2V0OiB7XG4gICAgICAgIFwic2VydmljZXMucGFzc3dvcmQuYXJnb24yXCI6IDFcbiAgICAgIH1cbiAgICB9O1xuICB9XG4gIGVsc2UgaWYgKEFjY291bnRzLl9hcmdvbjJFbmFibGVkKCkgPT09IHRydWUpIHtcbiAgICByZXR1cm4ge1xuICAgICAgJHNldDoge1xuICAgICAgICBcInNlcnZpY2VzLnBhc3N3b3JkLmFyZ29uMlwiOiBlbmNyeXB0ZWRQYXNzd29yZFxuICAgICAgfSxcbiAgICAgICR1bnNldDoge1xuICAgICAgICBcInNlcnZpY2VzLnBhc3N3b3JkLmJjcnlwdFwiOiAxXG4gICAgICB9XG4gICAgfTtcbiAgfVxufTtcblxuY29uc3QgdXBkYXRlVXNlclBhc3N3b3JkID0gYXN5bmMgKHVzZXIsIGZvcm1hdHRlZFBhc3N3b3JkKSA9PiB7XG4gIGNvbnN0IHVwZGF0b3IgPSBhd2FpdCBnZXRVcGRhdG9yRm9yVXNlclBhc3N3b3JkKGZvcm1hdHRlZFBhc3N3b3JkKTtcbiAgYXdhaXQgTWV0ZW9yLnVzZXJzLnVwZGF0ZUFzeW5jKHsgX2lkOiB1c2VyLl9pZCB9LCB1cGRhdG9yKTtcbn07XG5cbi8qKlxuICogQ2hlY2tzIHdoZXRoZXIgdGhlIHByb3ZpZGVkIHBhc3N3b3JkIG1hdGNoZXMgdGhlIGhhc2hlZCBwYXNzd29yZCBzdG9yZWQgaW4gdGhlIHVzZXIncyBkYXRhYmFzZSByZWNvcmQuXG4gKlxuICogQHBhcmFtIHtPYmplY3R9IHVzZXIgLSBUaGUgdXNlciBvYmplY3QgY29udGFpbmluZyBhdCBsZWFzdDpcbiAqICAgQHByb3BlcnR5IHtzdHJpbmd9IF9pZCAtIFRoZSB1c2VyJ3MgdW5pcXVlIGlkZW50aWZpZXIuXG4gKiAgIEBwcm9wZXJ0eSB7T2JqZWN0fSBzZXJ2aWNlcyAtIFRoZSB1c2VyJ3Mgc2VydmljZXMgZGF0YS5cbiAqICAgQHByb3BlcnR5IHtPYmplY3R9IHNlcnZpY2VzLnBhc3N3b3JkIC0gVGhlIHVzZXIncyBwYXNzd29yZCBvYmplY3QuXG4gKiAgIEBwcm9wZXJ0eSB7c3RyaW5nfSBbc2VydmljZXMucGFzc3dvcmQuYXJnb24yXSAtIFRoZSBBcmdvbjIgaGFzaGVkIHBhc3N3b3JkLlxuICogICBAcHJvcGVydHkge3N0cmluZ30gW3NlcnZpY2VzLnBhc3N3b3JkLmJjcnlwdF0gLSBUaGUgYmNyeXB0IGhhc2hlZCBwYXNzd29yZCwgZGVwcmVjYXRlZFxuICpcbiAqIEBwYXJhbSB7c3RyaW5nfE9iamVjdH0gcGFzc3dvcmQgLSBUaGUgcGFzc3dvcmQgcHJvdmlkZWQgYnkgdGhlIGNsaWVudC4gSXQgY2FuIGJlOlxuICogICAtIEEgcGxhaW50ZXh0IHN0cmluZyBwYXNzd29yZC5cbiAqICAgLSBBbiBvYmplY3Qgd2l0aCB0aGUgZm9sbG93aW5nIHByb3BlcnRpZXM6XG4gKiAgICAgICBAcHJvcGVydHkge3N0cmluZ30gZGlnZXN0IC0gVGhlIGhhc2hlZCBwYXNzd29yZC5cbiAqICAgICAgIEBwcm9wZXJ0eSB7c3RyaW5nfSBhbGdvcml0aG0gLSBUaGUgaGFzaGluZyBhbGdvcml0aG0gdXNlZC4gTXVzdCBiZSBcInNoYS0yNTZcIi5cbiAqXG4gKiBAcmV0dXJucyB7UHJvbWlzZTxPYmplY3Q+fSAtIEEgcmVzdWx0IG9iamVjdCB3aXRoIHRoZSBmb2xsb3dpbmcgcHJvcGVydGllczpcbiAqICAgQHByb3BlcnR5IHtzdHJpbmd9IHVzZXJJZCAtIFRoZSB1c2VyJ3MgdW5pcXVlIGlkZW50aWZpZXIuXG4gKiAgIEBwcm9wZXJ0eSB7T2JqZWN0fSBbZXJyb3JdIC0gQW4gZXJyb3Igb2JqZWN0IGlmIHRoZSBwYXNzd29yZCBkb2VzIG5vdCBtYXRjaCBvciBhbiBlcnJvciBvY2N1cnMuXG4gKlxuICogQHRocm93cyB7RXJyb3J9IC0gSWYgYW4gdW5leHBlY3RlZCBlcnJvciBvY2N1cnMgZHVyaW5nIHRoZSBwcm9jZXNzLlxuICovXG5jb25zdCBjaGVja1Bhc3N3b3JkQXN5bmMgPSBhc3luYyAodXNlciwgcGFzc3dvcmQpID0+IHtcbiAgY29uc3QgcmVzdWx0ID0ge1xuICAgIHVzZXJJZDogdXNlci5faWRcbiAgfTtcblxuICBjb25zdCBmb3JtYXR0ZWRQYXNzd29yZCA9IGdldFBhc3N3b3JkU3RyaW5nKHBhc3N3b3JkKTtcbiAgY29uc3QgaGFzaCA9IGdldFVzZXJQYXNzd29yZEhhc2godXNlcik7XG5cblxuICBjb25zdCBhcmdvbjJFbmFibGVkID0gQWNjb3VudHMuX2FyZ29uMkVuYWJsZWQoKTtcbiAgaWYgKGFyZ29uMkVuYWJsZWQgPT09IGZhbHNlKSB7XG4gICAgaWYgKGlzQXJnb24oaGFzaCkpIHtcbiAgICAgIC8vIHRoaXMgaXMgYSByb2xsYmFjayBmZWF0dXJlLCBlbmFibGluZyB0byBzd2l0Y2ggYmFjayBmcm9tIGFyZ29uMiB0byBiY3J5cHQgaWYgbmVlZGVkXG4gICAgICAvLyBUT0RPIDogZGVwcmVjYXRlIHRoaXNcbiAgICAgIGNvbnNvbGUud2FybihcIlVzZXIgaGFzIGFuIGFyZ29uMiBwYXNzd29yZCBhbmQgYXJnb24yIGlzIG5vdCBlbmFibGVkLCByb2xsaW5nIGJhY2sgdG8gYmNyeXB0IGVuY3J5cHRpb25cIik7XG4gICAgICBjb25zdCBtYXRjaCA9IGF3YWl0IGFyZ29uMi52ZXJpZnkoaGFzaCwgZm9ybWF0dGVkUGFzc3dvcmQpO1xuICAgICAgaWYgKCFtYXRjaCkge1xuICAgICAgICByZXN1bHQuZXJyb3IgPSBBY2NvdW50cy5faGFuZGxlRXJyb3IoXCJJbmNvcnJlY3QgcGFzc3dvcmRcIiwgZmFsc2UpO1xuICAgICAgfVxuICAgICAgZWxzZXtcbiAgICAgICAgLy8gVGhlIHBhc3N3b3JkIGNoZWNrcyBvdXQsIGJ1dCB0aGUgdXNlcidzIHN0b3JlZCBwYXNzd29yZCBuZWVkcyB0byBiZSB1cGRhdGVkIHRvIGFyZ29uMlxuICAgICAgICB1cGRhdGVVc2VyUGFzc3dvcmREZWZlcmVkKHVzZXIsIHsgZGlnZXN0OiBmb3JtYXR0ZWRQYXNzd29yZCwgYWxnb3JpdGhtOiBcInNoYS0yNTZcIiB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgZWxzZSB7XG4gICAgICBjb25zdCBoYXNoUm91bmRzID0gZ2V0Um91bmRzRnJvbUJjcnlwdEhhc2goaGFzaCk7XG4gICAgICBjb25zdCBtYXRjaCA9IGF3YWl0IGJjcnlwdENvbXBhcmUoZm9ybWF0dGVkUGFzc3dvcmQsIGhhc2gpO1xuICAgICAgaWYgKCFtYXRjaCkge1xuICAgICAgICByZXN1bHQuZXJyb3IgPSBBY2NvdW50cy5faGFuZGxlRXJyb3IoXCJJbmNvcnJlY3QgcGFzc3dvcmRcIiwgZmFsc2UpO1xuICAgICAgfVxuICAgICAgZWxzZSBpZiAoaGFzaCkge1xuICAgICAgICBjb25zdCBwYXJhbXNDaGFuZ2VkID0gaGFzaFJvdW5kcyAhPT0gQWNjb3VudHMuX2JjcnlwdFJvdW5kcygpO1xuICAgICAgICAvLyBUaGUgcGFzc3dvcmQgY2hlY2tzIG91dCwgYnV0IHRoZSB1c2VyJ3MgYmNyeXB0IGhhc2ggbmVlZHMgdG8gYmUgdXBkYXRlZFxuICAgICAgICAvLyB0byBtYXRjaCBjdXJyZW50IGJjcnlwdCBzZXR0aW5nc1xuICAgICAgICBpZiAocGFyYW1zQ2hhbmdlZCA9PT0gdHJ1ZSkge1xuICAgICAgICAgIHVwZGF0ZVVzZXJQYXNzd29yZERlZmVyZWQodXNlciwgeyBkaWdlc3Q6IGZvcm1hdHRlZFBhc3N3b3JkLCBhbGdvcml0aG06IFwic2hhLTI1NlwiIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG4gIGVsc2UgaWYgKGFyZ29uMkVuYWJsZWQgPT09IHRydWUpIHtcbiAgICBpZiAoaXNCY3J5cHQoaGFzaCkpIHtcbiAgICAgIC8vIG1pZ3JhdGlvbiBjb2RlIGZyb20gYmNyeXB0IHRvIGFyZ29uMlxuICAgICAgY29uc3QgbWF0Y2ggPSBhd2FpdCBiY3J5cHRDb21wYXJlKGZvcm1hdHRlZFBhc3N3b3JkLCBoYXNoKTtcbiAgICAgIGlmICghbWF0Y2gpIHtcbiAgICAgICAgcmVzdWx0LmVycm9yID0gQWNjb3VudHMuX2hhbmRsZUVycm9yKFwiSW5jb3JyZWN0IHBhc3N3b3JkXCIsIGZhbHNlKTtcbiAgICAgIH1cbiAgICAgIGVsc2Uge1xuICAgICAgICAvLyBUaGUgcGFzc3dvcmQgY2hlY2tzIG91dCwgYnV0IHRoZSB1c2VyJ3Mgc3RvcmVkIHBhc3N3b3JkIG5lZWRzIHRvIGJlIHVwZGF0ZWQgdG8gYXJnb24yXG4gICAgICAgIHVwZGF0ZVVzZXJQYXNzd29yZERlZmVyZWQodXNlciwgeyBkaWdlc3Q6IGZvcm1hdHRlZFBhc3N3b3JkLCBhbGdvcml0aG06IFwic2hhLTI1NlwiIH0pO1xuICAgICAgfVxuICAgIH1cbiAgICBlbHNlIHtcbiAgICAgIC8vIGFyZ29uMiBwYXNzd29yZFxuICAgICAgY29uc3QgYXJnb24yUGFyYW1zID0gZ2V0QXJnb24yUGFyYW1zKGhhc2gpO1xuICAgICAgY29uc3QgbWF0Y2ggPSBhd2FpdCBhcmdvbjIudmVyaWZ5KGhhc2gsIGZvcm1hdHRlZFBhc3N3b3JkKTtcbiAgICAgIGlmICghbWF0Y2gpIHtcbiAgICAgICAgcmVzdWx0LmVycm9yID0gQWNjb3VudHMuX2hhbmRsZUVycm9yKFwiSW5jb3JyZWN0IHBhc3N3b3JkXCIsIGZhbHNlKTtcbiAgICAgIH1cbiAgICAgIGVsc2UgaWYgKGhhc2gpIHtcbiAgICAgICAgY29uc3QgcGFyYW1zQ2hhbmdlZCA9IGFyZ29uMlBhcmFtcy5tZW1vcnlDb3N0ICE9PSBBY2NvdW50cy5fYXJnb24yTWVtb3J5Q29zdCgpIHx8XG4gICAgICAgICAgYXJnb24yUGFyYW1zLnRpbWVDb3N0ICE9PSBBY2NvdW50cy5fYXJnb24yVGltZUNvc3QoKSB8fFxuICAgICAgICAgIGFyZ29uMlBhcmFtcy5wYXJhbGxlbGlzbSAhPT0gQWNjb3VudHMuX2FyZ29uMlBhcmFsbGVsaXNtKCkgfHxcbiAgICAgICAgICBhcmdvbjJQYXJhbXMudHlwZSAhPT0gQWNjb3VudHMuX2FyZ29uMlR5cGUoKTtcbiAgICAgICAgaWYgKHBhcmFtc0NoYW5nZWQgPT09IHRydWUpIHtcbiAgICAgICAgICAvLyBUaGUgcGFzc3dvcmQgY2hlY2tzIG91dCwgYnV0IHRoZSB1c2VyJ3MgYXJnb24yIGhhc2ggbmVlZHMgdG8gYmUgdXBkYXRlZCB3aXRoIHRoZSByaWdodCBwYXJhbXNcbiAgICAgICAgICB1cGRhdGVVc2VyUGFzc3dvcmREZWZlcmVkKHVzZXIsIHsgZGlnZXN0OiBmb3JtYXR0ZWRQYXNzd29yZCwgYWxnb3JpdGhtOiBcInNoYS0yNTZcIiB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG5cbiAgcmV0dXJuIHJlc3VsdDtcbn07XG5cbkFjY291bnRzLl9jaGVja1Bhc3N3b3JkQXN5bmMgPSBjaGVja1Bhc3N3b3JkQXN5bmM7XG5cbi8vL1xuLy8vIExPR0lOXG4vLy9cblxuXG5cbmNvbnN0IHBhc3N3b3JkVmFsaWRhdG9yID0gTWF0Y2guT25lT2YoXG4gIE1hdGNoLldoZXJlKHN0ciA9PiBNYXRjaC50ZXN0KHN0ciwgU3RyaW5nKSAmJiBzdHIubGVuZ3RoIDw9IChNZXRlb3Iuc2V0dGluZ3M/LnBhY2thZ2VzPy5hY2NvdW50cz8ucGFzc3dvcmRNYXhMZW5ndGggfHwgMjU2KSksIHtcbiAgICBkaWdlc3Q6IE1hdGNoLldoZXJlKHN0ciA9PiBNYXRjaC50ZXN0KHN0ciwgU3RyaW5nKSAmJiBzdHIubGVuZ3RoID09PSA2NCksXG4gICAgYWxnb3JpdGhtOiBNYXRjaC5PbmVPZignc2hhLTI1NicpXG4gIH1cbik7XG5cbi8vIEhhbmRsZXIgdG8gbG9naW4gd2l0aCBhIHBhc3N3b3JkLlxuLy9cbi8vIFRoZSBNZXRlb3IgY2xpZW50IHNldHMgb3B0aW9ucy5wYXNzd29yZCB0byBhbiBvYmplY3Qgd2l0aCBrZXlzXG4vLyAnZGlnZXN0JyAoc2V0IHRvIFNIQTI1NihwYXNzd29yZCkpIGFuZCAnYWxnb3JpdGhtJyAoXCJzaGEtMjU2XCIpLlxuLy9cbi8vIEZvciBvdGhlciBERFAgY2xpZW50cyB3aGljaCBkb24ndCBoYXZlIGFjY2VzcyB0byBTSEEsIHRoZSBoYW5kbGVyXG4vLyBhbHNvIGFjY2VwdHMgdGhlIHBsYWludGV4dCBwYXNzd29yZCBpbiBvcHRpb25zLnBhc3N3b3JkIGFzIGEgc3RyaW5nLlxuLy9cbi8vIChJdCBtaWdodCBiZSBuaWNlIGlmIHNlcnZlcnMgY291bGQgdHVybiB0aGUgcGxhaW50ZXh0IHBhc3N3b3JkXG4vLyBvcHRpb24gb2ZmLiBPciBtYXliZSBpdCBzaG91bGQgYmUgb3B0LWluLCBub3Qgb3B0LW91dD9cbi8vIEFjY291bnRzLmNvbmZpZyBvcHRpb24/KVxuLy9cbi8vIE5vdGUgdGhhdCBuZWl0aGVyIHBhc3N3b3JkIG9wdGlvbiBpcyBzZWN1cmUgd2l0aG91dCBTU0wuXG4vL1xuQWNjb3VudHMucmVnaXN0ZXJMb2dpbkhhbmRsZXIoXCJwYXNzd29yZFwiLCBhc3luYyBvcHRpb25zID0+IHtcbiAgaWYgKCFvcHRpb25zLnBhc3N3b3JkKVxuICAgIHJldHVybiB1bmRlZmluZWQ7IC8vIGRvbid0IGhhbmRsZVxuXG4gIGNoZWNrKG9wdGlvbnMsIHtcbiAgICB1c2VyOiBBY2NvdW50cy5fdXNlclF1ZXJ5VmFsaWRhdG9yLFxuICAgIHBhc3N3b3JkOiBwYXNzd29yZFZhbGlkYXRvcixcbiAgICBjb2RlOiBNYXRjaC5PcHRpb25hbChNYXRjaC5Ob25FbXB0eVN0cmluZyksXG4gIH0pO1xuXG5cbiAgY29uc3QgdXNlciA9IGF3YWl0IEFjY291bnRzLl9maW5kVXNlckJ5UXVlcnkob3B0aW9ucy51c2VyLCB7ZmllbGRzOiB7XG4gICAgc2VydmljZXM6IDEsXG4gICAgLi4uQWNjb3VudHMuX2NoZWNrUGFzc3dvcmRVc2VyRmllbGRzLFxuICB9fSk7XG4gIGlmICghdXNlcikge1xuICAgIEFjY291bnRzLl9oYW5kbGVFcnJvcihcIlVzZXIgbm90IGZvdW5kXCIpO1xuICB9XG5cbiAgaWYgKCFnZXRVc2VyUGFzc3dvcmRIYXNoKHVzZXIpKSB7XG4gICAgQWNjb3VudHMuX2hhbmRsZUVycm9yKFwiVXNlciBoYXMgbm8gcGFzc3dvcmQgc2V0XCIpO1xuICB9XG5cbiAgY29uc3QgcmVzdWx0ID0gYXdhaXQgY2hlY2tQYXNzd29yZEFzeW5jKHVzZXIsIG9wdGlvbnMucGFzc3dvcmQpO1xuICAvLyBUaGlzIG1ldGhvZCBpcyBhZGRlZCBieSB0aGUgcGFja2FnZSBhY2NvdW50cy0yZmFcbiAgLy8gRmlyc3QgdGhlIGxvZ2luIGlzIHZhbGlkYXRlZCwgdGhlbiB0aGUgY29kZSBzaXR1YXRpb24gaXMgY2hlY2tlZFxuICBpZiAoXG4gICAgIXJlc3VsdC5lcnJvciAmJlxuICAgIEFjY291bnRzLl9jaGVjazJmYUVuYWJsZWQ/Lih1c2VyKVxuICApIHtcbiAgICBpZiAoIW9wdGlvbnMuY29kZSkge1xuICAgICAgQWNjb3VudHMuX2hhbmRsZUVycm9yKCcyRkEgY29kZSBtdXN0IGJlIGluZm9ybWVkJywgdHJ1ZSwgJ25vLTJmYS1jb2RlJyk7XG4gICAgfVxuICAgIGlmIChcbiAgICAgICFBY2NvdW50cy5faXNUb2tlblZhbGlkKFxuICAgICAgICB1c2VyLnNlcnZpY2VzLnR3b0ZhY3RvckF1dGhlbnRpY2F0aW9uLnNlY3JldCxcbiAgICAgICAgb3B0aW9ucy5jb2RlXG4gICAgICApXG4gICAgKSB7XG4gICAgICBBY2NvdW50cy5faGFuZGxlRXJyb3IoJ0ludmFsaWQgMkZBIGNvZGUnLCB0cnVlLCAnaW52YWxpZC0yZmEtY29kZScpO1xuICAgIH1cbiAgfVxuXG4gIHJldHVybiByZXN1bHQ7XG59KTtcblxuLy8vXG4vLy8gQ0hBTkdJTkdcbi8vL1xuXG4vKipcbiAqIEBzdW1tYXJ5IENoYW5nZSBhIHVzZXIncyB1c2VybmFtZSBhc3luY2hyb25vdXNseS4gVXNlIHRoaXMgaW5zdGVhZCBvZiB1cGRhdGluZyB0aGVcbiAqIGRhdGFiYXNlIGRpcmVjdGx5LiBUaGUgb3BlcmF0aW9uIHdpbGwgZmFpbCBpZiB0aGVyZSBpcyBhbiBleGlzdGluZyB1c2VyXG4gKiB3aXRoIGEgdXNlcm5hbWUgb25seSBkaWZmZXJpbmcgaW4gY2FzZS5cbiAqIEBsb2N1cyBTZXJ2ZXJcbiAqIEBwYXJhbSB7U3RyaW5nfSB1c2VySWQgVGhlIElEIG9mIHRoZSB1c2VyIHRvIHVwZGF0ZS5cbiAqIEBwYXJhbSB7U3RyaW5nfSBuZXdVc2VybmFtZSBBIG5ldyB1c2VybmFtZSBmb3IgdGhlIHVzZXIuXG4gKiBAaW1wb3J0RnJvbVBhY2thZ2UgYWNjb3VudHMtYmFzZVxuICovXG5BY2NvdW50cy5zZXRVc2VybmFtZSA9IGFzeW5jICh1c2VySWQsIG5ld1VzZXJuYW1lKSA9PiB7XG4gIGNoZWNrKHVzZXJJZCwgTWF0Y2guTm9uRW1wdHlTdHJpbmcpO1xuICBjaGVjayhuZXdVc2VybmFtZSwgTWF0Y2guTm9uRW1wdHlTdHJpbmcpO1xuXG4gICAgY29uc3QgdXNlciA9IGF3YWl0IGdldFVzZXJCeUlkKHVzZXJJZCwge1xuICAgICAgZmllbGRzOiB7XG4gICAgICAgIHVzZXJuYW1lOiAxLFxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgaWYgKCF1c2VyKSB7XG4gICAgICBBY2NvdW50cy5faGFuZGxlRXJyb3IoXCJVc2VyIG5vdCBmb3VuZFwiKTtcbiAgICB9XG5cbiAgICBjb25zdCBvbGRVc2VybmFtZSA9IHVzZXIudXNlcm5hbWU7XG5cbiAgICAvLyBQZXJmb3JtIGEgY2FzZSBpbnNlbnNpdGl2ZSBjaGVjayBmb3IgZHVwbGljYXRlcyBiZWZvcmUgdXBkYXRlXG4gICAgYXdhaXQgQWNjb3VudHMuX2NoZWNrRm9yQ2FzZUluc2Vuc2l0aXZlRHVwbGljYXRlcygndXNlcm5hbWUnLFxuICAgICAgJ1VzZXJuYW1lJywgbmV3VXNlcm5hbWUsIHVzZXIuX2lkKTtcblxuICAgIGF3YWl0IE1ldGVvci51c2Vycy51cGRhdGVBc3luYyh7IF9pZDogdXNlci5faWQgfSwgeyAkc2V0OiB7IHVzZXJuYW1lOiBuZXdVc2VybmFtZSB9IH0pO1xuXG4gICAgLy8gUGVyZm9ybSBhbm90aGVyIGNoZWNrIGFmdGVyIHVwZGF0ZSwgaW4gY2FzZSBhIG1hdGNoaW5nIHVzZXIgaGFzIGJlZW5cbiAgICAvLyBpbnNlcnRlZCBpbiB0aGUgbWVhbnRpbWVcbiAgICB0cnkge1xuICAgICAgYXdhaXQgQWNjb3VudHMuX2NoZWNrRm9yQ2FzZUluc2Vuc2l0aXZlRHVwbGljYXRlcygndXNlcm5hbWUnLFxuICAgICAgICAnVXNlcm5hbWUnLCBuZXdVc2VybmFtZSwgdXNlci5faWQpO1xuICAgIH0gY2F0Y2ggKGV4KSB7XG4gICAgICAvLyBVbmRvIHVwZGF0ZSBpZiB0aGUgY2hlY2sgZmFpbHNcbiAgICAgIGF3YWl0IE1ldGVvci51c2Vycy51cGRhdGVBc3luYyh7IF9pZDogdXNlci5faWQgfSwgeyAkc2V0OiB7IHVzZXJuYW1lOiBvbGRVc2VybmFtZSB9IH0pO1xuICAgICAgdGhyb3cgZXg7XG4gICAgfVxuICB9O1xuXG4vLyBMZXQgdGhlIHVzZXIgY2hhbmdlIHRoZWlyIG93biBwYXNzd29yZCBpZiB0aGV5IGtub3cgdGhlIG9sZFxuLy8gcGFzc3dvcmQuIGBvbGRQYXNzd29yZGAgYW5kIGBuZXdQYXNzd29yZGAgc2hvdWxkIGJlIG9iamVjdHMgd2l0aCBrZXlzXG4vLyBgZGlnZXN0YCBhbmQgYGFsZ29yaXRobWAgKHJlcHJlc2VudGluZyB0aGUgU0hBMjU2IG9mIHRoZSBwYXNzd29yZCkuXG5NZXRlb3IubWV0aG9kcyhcbiAge1xuICAgIGNoYW5nZVBhc3N3b3JkOiBhc3luYyBmdW5jdGlvbihvbGRQYXNzd29yZCwgbmV3UGFzc3dvcmQpIHtcbiAgICAgIGNoZWNrKG9sZFBhc3N3b3JkLCBwYXNzd29yZFZhbGlkYXRvcik7XG4gICAgICBjaGVjayhuZXdQYXNzd29yZCwgcGFzc3dvcmRWYWxpZGF0b3IpO1xuXG4gICAgICBpZiAoIXRoaXMudXNlcklkKSB7XG4gICAgICAgIHRocm93IG5ldyBNZXRlb3IuRXJyb3IoNDAxLCBcIk11c3QgYmUgbG9nZ2VkIGluXCIpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCB1c2VyID0gYXdhaXQgZ2V0VXNlckJ5SWQodGhpcy51c2VySWQsIHtcbiAgICAgICAgZmllbGRzOiB7XG4gICAgICAgICAgc2VydmljZXM6IDEsXG4gICAgICAgICAgLi4uQWNjb3VudHMuX2NoZWNrUGFzc3dvcmRVc2VyRmllbGRzXG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgaWYgKCF1c2VyKSB7XG4gICAgICAgIEFjY291bnRzLl9oYW5kbGVFcnJvcihcIlVzZXIgbm90IGZvdW5kXCIpO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWdldFVzZXJQYXNzd29yZEhhc2godXNlcikpIHtcbiAgICAgICAgQWNjb3VudHMuX2hhbmRsZUVycm9yKFwiVXNlciBoYXMgbm8gcGFzc3dvcmQgc2V0XCIpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBjaGVja1Bhc3N3b3JkQXN5bmModXNlciwgb2xkUGFzc3dvcmQpO1xuICAgICAgaWYgKHJlc3VsdC5lcnJvcikge1xuICAgICAgICB0aHJvdyByZXN1bHQuZXJyb3I7XG4gICAgICB9XG5cbiAgICAgIC8vIEl0IHdvdWxkIGJlIGJldHRlciBpZiB0aGlzIHJlbW92ZWQgQUxMIGV4aXN0aW5nIHRva2VucyBhbmQgcmVwbGFjZWRcbiAgICAgIC8vIHRoZSB0b2tlbiBmb3IgdGhlIGN1cnJlbnQgY29ubmVjdGlvbiB3aXRoIGEgbmV3IG9uZSwgYnV0IHRoYXQgd291bGRcbiAgICAgIC8vIGJlIHRyaWNreSwgc28gd2UnbGwgc2V0dGxlIGZvciBqdXN0IHJlcGxhY2luZyBhbGwgdG9rZW5zIG90aGVyIHRoYW5cbiAgICAgIC8vIHRoZSBvbmUgZm9yIHRoZSBjdXJyZW50IGNvbm5lY3Rpb24uXG4gICAgICBjb25zdCBjdXJyZW50VG9rZW4gPSBBY2NvdW50cy5fZ2V0TG9naW5Ub2tlbih0aGlzLmNvbm5lY3Rpb24uaWQpO1xuICAgICAgY29uc3QgdXBkYXRvciA9IGF3YWl0IGdldFVwZGF0b3JGb3JVc2VyUGFzc3dvcmQobmV3UGFzc3dvcmQpO1xuXG4gICAgICBhd2FpdCBNZXRlb3IudXNlcnMudXBkYXRlQXN5bmMoXG4gICAgICAgIHsgX2lkOiB0aGlzLnVzZXJJZCB9LFxuICAgICAgICB7XG4gICAgICAgICAgJHNldDogdXBkYXRvci4kc2V0LFxuICAgICAgICAgICRwdWxsOiB7XG4gICAgICAgICAgICBcInNlcnZpY2VzLnJlc3VtZS5sb2dpblRva2Vuc1wiOiB7IGhhc2hlZFRva2VuOiB7ICRuZTogY3VycmVudFRva2VuIH0gfVxuICAgICAgICAgIH0sXG4gICAgICAgICAgJHVuc2V0OiB7IFwic2VydmljZXMucGFzc3dvcmQucmVzZXRcIjogMSwgLi4udXBkYXRvci4kdW5zZXQgfVxuICAgICAgICB9XG4gICAgICApO1xuXG4gICAgICByZXR1cm4geyBwYXNzd29yZENoYW5nZWQ6IHRydWUgfTtcbiAgICB9XG4gIH0pO1xuXG5cbi8vIEZvcmNlIGNoYW5nZSB0aGUgdXNlcnMgcGFzc3dvcmQuXG5cbi8qKlxuICogQHN1bW1hcnkgRm9yY2libHkgY2hhbmdlIHRoZSBwYXNzd29yZCBmb3IgYSB1c2VyLlxuICogQGxvY3VzIFNlcnZlclxuICogQHBhcmFtIHtTdHJpbmd9IHVzZXJJZCBUaGUgaWQgb2YgdGhlIHVzZXIgdG8gdXBkYXRlLlxuICogQHBhcmFtIHtTdHJpbmd9IG5ld1BsYWludGV4dFBhc3N3b3JkIEEgbmV3IHBhc3N3b3JkIGZvciB0aGUgdXNlci5cbiAqIEBwYXJhbSB7T2JqZWN0fSBbb3B0aW9uc11cbiAqIEBwYXJhbSB7T2JqZWN0fSBvcHRpb25zLmxvZ291dCBMb2dvdXQgYWxsIGN1cnJlbnQgY29ubmVjdGlvbnMgd2l0aCB0aGlzIHVzZXJJZCAoZGVmYXVsdDogdHJ1ZSlcbiAqIEBpbXBvcnRGcm9tUGFja2FnZSBhY2NvdW50cy1iYXNlXG4gKi9cbkFjY291bnRzLnNldFBhc3N3b3JkQXN5bmMgPVxuICBhc3luYyAodXNlcklkLCBuZXdQbGFpbnRleHRQYXNzd29yZCwgb3B0aW9ucykgPT4ge1xuICAgIGNoZWNrKHVzZXJJZCwgU3RyaW5nKTtcbiAgICBjaGVjayhuZXdQbGFpbnRleHRQYXNzd29yZCwgTWF0Y2guV2hlcmUoc3RyID0+IE1hdGNoLnRlc3Qoc3RyLCBTdHJpbmcpICYmIHN0ci5sZW5ndGggPD0gKE1ldGVvci5zZXR0aW5ncz8ucGFja2FnZXM/LmFjY291bnRzPy5wYXNzd29yZE1heExlbmd0aCB8fCAyNTYpKSk7XG4gICAgY2hlY2sob3B0aW9ucywgTWF0Y2guTWF5YmUoeyBsb2dvdXQ6IEJvb2xlYW4gfSkpO1xuICAgIG9wdGlvbnMgPSB7IGxvZ291dDogdHJ1ZSwgLi4ub3B0aW9ucyB9O1xuXG4gICAgY29uc3QgdXNlciA9IGF3YWl0IGdldFVzZXJCeUlkKHVzZXJJZCwgeyBmaWVsZHM6IHsgX2lkOiAxIH0gfSk7XG4gICAgaWYgKCF1c2VyKSB7XG4gICAgICB0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKDQwMywgXCJVc2VyIG5vdCBmb3VuZFwiKTtcbiAgICB9XG5cbiAgICBsZXQgdXBkYXRvciA9IGF3YWl0IGdldFVwZGF0b3JGb3JVc2VyUGFzc3dvcmQobmV3UGxhaW50ZXh0UGFzc3dvcmQpO1xuICAgIHVwZGF0b3IuJHVuc2V0ID0gdXBkYXRvci4kdW5zZXQgfHwge307XG4gICAgdXBkYXRvci4kdW5zZXRbXCJzZXJ2aWNlcy5wYXNzd29yZC5yZXNldFwiXSA9IDE7XG5cbiAgICBpZiAob3B0aW9ucy5sb2dvdXQpIHtcbiAgICAgIHVwZGF0b3IuJHVuc2V0W1wic2VydmljZXMucmVzdW1lLmxvZ2luVG9rZW5zXCJdID0gMTtcbiAgICB9XG5cbiAgICBhd2FpdCBNZXRlb3IudXNlcnMudXBkYXRlQXN5bmMoeyBfaWQ6IHVzZXIuX2lkIH0sIHVwZGF0b3IpO1xuICB9O1xuXG4vLy9cbi8vLyBSRVNFVFRJTkcgVklBIEVNQUlMXG4vLy9cblxuLy8gVXRpbGl0eSBmb3IgcGx1Y2tpbmcgYWRkcmVzc2VzIGZyb20gZW1haWxzXG5jb25zdCBwbHVja0FkZHJlc3NlcyA9IChlbWFpbHMgPSBbXSkgPT4gZW1haWxzLm1hcChlbWFpbCA9PiBlbWFpbC5hZGRyZXNzKTtcblxuLy8gTWV0aG9kIGNhbGxlZCBieSBhIHVzZXIgdG8gcmVxdWVzdCBhIHBhc3N3b3JkIHJlc2V0IGVtYWlsLiBUaGlzIGlzXG4vLyB0aGUgc3RhcnQgb2YgdGhlIHJlc2V0IHByb2Nlc3MuXG5NZXRlb3IubWV0aG9kcyh7Zm9yZ290UGFzc3dvcmQ6IGFzeW5jIG9wdGlvbnMgPT4ge1xuICBjaGVjayhvcHRpb25zLCB7ZW1haWw6IFN0cmluZ30pXG5cbiAgY29uc3QgdXNlciA9IGF3YWl0IEFjY291bnRzLmZpbmRVc2VyQnlFbWFpbChvcHRpb25zLmVtYWlsLCB7IGZpZWxkczogeyBlbWFpbHM6IDEgfSB9KTtcblxuICBpZiAoIXVzZXIpIHtcbiAgICBpZiAoQWNjb3VudHMuX29wdGlvbnMuYW1iaWd1b3VzRXJyb3JNZXNzYWdlcykgcmV0dXJuO1xuICAgIEFjY291bnRzLl9oYW5kbGVFcnJvcihcIlVzZXIgbm90IGZvdW5kXCIpO1xuICB9XG5cbiAgY29uc3QgZW1haWxzID0gcGx1Y2tBZGRyZXNzZXModXNlci5lbWFpbHMpO1xuICBjb25zdCBjYXNlU2Vuc2l0aXZlRW1haWwgPSBlbWFpbHMuZmluZChcbiAgICBlbWFpbCA9PiBlbWFpbC50b0xvd2VyQ2FzZSgpID09PSBvcHRpb25zLmVtYWlsLnRvTG93ZXJDYXNlKClcbiAgKTtcblxuICBhd2FpdCBBY2NvdW50cy5zZW5kUmVzZXRQYXNzd29yZEVtYWlsKHVzZXIuX2lkLCBjYXNlU2Vuc2l0aXZlRW1haWwpO1xufX0pO1xuXG4vKipcbiAqIEBzdW1tYXJ5IEFzeW5jaHJvbm91c2x5IGdlbmVyYXRlcyBhIHJlc2V0IHRva2VuIGFuZCBzYXZlcyBpdCBpbnRvIHRoZSBkYXRhYmFzZS5cbiAqIEBsb2N1cyBTZXJ2ZXJcbiAqIEBwYXJhbSB7U3RyaW5nfSB1c2VySWQgVGhlIGlkIG9mIHRoZSB1c2VyIHRvIGdlbmVyYXRlIHRoZSByZXNldCB0b2tlbiBmb3IuXG4gKiBAcGFyYW0ge1N0cmluZ30gZW1haWwgV2hpY2ggYWRkcmVzcyBvZiB0aGUgdXNlciB0byBnZW5lcmF0ZSB0aGUgcmVzZXQgdG9rZW4gZm9yLiBUaGlzIGFkZHJlc3MgbXVzdCBiZSBpbiB0aGUgdXNlcidzIGBlbWFpbHNgIGxpc3QuIElmIGBudWxsYCwgZGVmYXVsdHMgdG8gdGhlIGZpcnN0IGVtYWlsIGluIHRoZSBsaXN0LlxuICogQHBhcmFtIHtTdHJpbmd9IHJlYXNvbiBgcmVzZXRQYXNzd29yZGAgb3IgYGVucm9sbEFjY291bnRgLlxuICogQHBhcmFtIHtPYmplY3R9IFtleHRyYVRva2VuRGF0YV0gT3B0aW9uYWwgYWRkaXRpb25hbCBkYXRhIHRvIGJlIGFkZGVkIGludG8gdGhlIHRva2VuIHJlY29yZC5cbiAqIEByZXR1cm5zIHtQcm9taXNlPE9iamVjdD59IFByb21pc2Ugb2YgYW4gb2JqZWN0IHdpdGgge2VtYWlsLCB1c2VyLCB0b2tlbn0gdmFsdWVzLlxuICogQGltcG9ydEZyb21QYWNrYWdlIGFjY291bnRzLWJhc2VcbiAqL1xuQWNjb3VudHMuZ2VuZXJhdGVSZXNldFRva2VuID1cbiAgYXN5bmMgKHVzZXJJZCwgZW1haWwsIHJlYXNvbiwgZXh0cmFUb2tlbkRhdGEpID0+IHtcbiAgLy8gTWFrZSBzdXJlIHRoZSB1c2VyIGV4aXN0cywgYW5kIGVtYWlsIGlzIG9uZSBvZiB0aGVpciBhZGRyZXNzZXMuXG4gIC8vIERvbid0IGxpbWl0IHRoZSBmaWVsZHMgaW4gdGhlIHVzZXIgb2JqZWN0IHNpbmNlIHRoZSB1c2VyIGlzIHJldHVybmVkXG4gIC8vIGJ5IHRoZSBmdW5jdGlvbiBhbmQgc29tZSBvdGhlciBmaWVsZHMgbWlnaHQgYmUgdXNlZCBlbHNld2hlcmUuXG4gIGNvbnN0IHVzZXIgPSBhd2FpdCBnZXRVc2VyQnlJZCh1c2VySWQpO1xuICBpZiAoIXVzZXIpIHtcbiAgICBBY2NvdW50cy5faGFuZGxlRXJyb3IoXCJDYW4ndCBmaW5kIHVzZXJcIik7XG4gIH1cblxuICAvLyBwaWNrIHRoZSBmaXJzdCBlbWFpbCBpZiB3ZSB3ZXJlbid0IHBhc3NlZCBhbiBlbWFpbC5cbiAgaWYgKCFlbWFpbCAmJiB1c2VyLmVtYWlscyAmJiB1c2VyLmVtYWlsc1swXSkge1xuICAgIGVtYWlsID0gdXNlci5lbWFpbHNbMF0uYWRkcmVzcztcbiAgfVxuXG4gIC8vIG1ha2Ugc3VyZSB3ZSBoYXZlIGEgdmFsaWQgZW1haWxcbiAgaWYgKCFlbWFpbCB8fFxuICAgICEocGx1Y2tBZGRyZXNzZXModXNlci5lbWFpbHMpLmluY2x1ZGVzKGVtYWlsKSkpIHtcbiAgICBBY2NvdW50cy5faGFuZGxlRXJyb3IoXCJObyBzdWNoIGVtYWlsIGZvciB1c2VyLlwiKTtcbiAgfVxuXG4gIGNvbnN0IHRva2VuID0gUmFuZG9tLnNlY3JldCgpO1xuICBjb25zdCB0b2tlblJlY29yZCA9IHtcbiAgICB0b2tlbixcbiAgICBlbWFpbCxcbiAgICB3aGVuOiBuZXcgRGF0ZSgpXG4gIH07XG5cbiAgaWYgKHJlYXNvbiA9PT0gJ3Jlc2V0UGFzc3dvcmQnKSB7XG4gICAgdG9rZW5SZWNvcmQucmVhc29uID0gJ3Jlc2V0JztcbiAgfSBlbHNlIGlmIChyZWFzb24gPT09ICdlbnJvbGxBY2NvdW50Jykge1xuICAgIHRva2VuUmVjb3JkLnJlYXNvbiA9ICdlbnJvbGwnO1xuICB9IGVsc2UgaWYgKHJlYXNvbikge1xuICAgIC8vIGZhbGxiYWNrIHNvIHRoYXQgdGhpcyBmdW5jdGlvbiBjYW4gYmUgdXNlZCBmb3IgdW5rbm93biByZWFzb25zIGFzIHdlbGxcbiAgICB0b2tlblJlY29yZC5yZWFzb24gPSByZWFzb247XG4gIH1cblxuICBpZiAoZXh0cmFUb2tlbkRhdGEpIHtcbiAgICBPYmplY3QuYXNzaWduKHRva2VuUmVjb3JkLCBleHRyYVRva2VuRGF0YSk7XG4gIH1cbiAgLy8gaWYgdGhpcyBtZXRob2QgaXMgY2FsbGVkIGZyb20gdGhlIGVucm9sbCBhY2NvdW50IHdvcmstZmxvdyB0aGVuXG4gIC8vIHN0b3JlIHRoZSB0b2tlbiByZWNvcmQgaW4gJ3NlcnZpY2VzLnBhc3N3b3JkLmVucm9sbCcgZGIgZmllbGRcbiAgLy8gZWxzZSBzdG9yZSB0aGUgdG9rZW4gcmVjb3JkIGluIGluICdzZXJ2aWNlcy5wYXNzd29yZC5yZXNldCcgZGIgZmllbGRcbiAgaWYgKHJlYXNvbiA9PT0gXCJlbnJvbGxBY2NvdW50XCIpIHtcbiAgICBhd2FpdCBNZXRlb3IudXNlcnMudXBkYXRlQXN5bmMoXG4gICAgICB7IF9pZDogdXNlci5faWQgfSxcbiAgICAgIHtcbiAgICAgICAgJHNldDoge1xuICAgICAgICAgIFwic2VydmljZXMucGFzc3dvcmQuZW5yb2xsXCI6IHRva2VuUmVjb3JkXG4gICAgICAgIH1cbiAgICAgIH1cbiAgICApO1xuICAgIC8vIGJlZm9yZSBwYXNzaW5nIHRvIHRlbXBsYXRlLCB1cGRhdGUgdXNlciBvYmplY3Qgd2l0aCBuZXcgdG9rZW5cbiAgICBNZXRlb3IuX2Vuc3VyZSh1c2VyLCBcInNlcnZpY2VzXCIsIFwicGFzc3dvcmRcIikuZW5yb2xsID0gdG9rZW5SZWNvcmQ7XG4gIH1cbiAgZWxzZSB7XG4gICAgYXdhaXQgTWV0ZW9yLnVzZXJzLnVwZGF0ZUFzeW5jKFxuICAgICAgeyBfaWQ6IHVzZXIuX2lkIH0sXG4gICAgICB7XG4gICAgICAgICRzZXQ6IHtcbiAgICAgICAgICBcInNlcnZpY2VzLnBhc3N3b3JkLnJlc2V0XCI6IHRva2VuUmVjb3JkXG4gICAgICAgIH1cbiAgICAgIH1cbiAgICApO1xuICAgIC8vIGJlZm9yZSBwYXNzaW5nIHRvIHRlbXBsYXRlLCB1cGRhdGUgdXNlciBvYmplY3Qgd2l0aCBuZXcgdG9rZW5cbiAgICBNZXRlb3IuX2Vuc3VyZSh1c2VyLCBcInNlcnZpY2VzXCIsIFwicGFzc3dvcmRcIikucmVzZXQgPSB0b2tlblJlY29yZDtcbiAgfVxuXG4gIHJldHVybiB7IGVtYWlsLCB1c2VyLCB0b2tlbiB9O1xufTtcblxuLyoqXG4gKiBAc3VtbWFyeSBHZW5lcmF0ZXMgYXN5bmNocm9ub3VzbHkgYW4gZS1tYWlsIHZlcmlmaWNhdGlvbiB0b2tlbiBhbmQgc2F2ZXMgaXQgaW50byB0aGUgZGF0YWJhc2UuXG4gKiBAbG9jdXMgU2VydmVyXG4gKiBAcGFyYW0ge1N0cmluZ30gdXNlcklkIFRoZSBpZCBvZiB0aGUgdXNlciB0byBnZW5lcmF0ZSB0aGUgIGUtbWFpbCB2ZXJpZmljYXRpb24gdG9rZW4gZm9yLlxuICogQHBhcmFtIHtTdHJpbmd9IGVtYWlsIFdoaWNoIGFkZHJlc3Mgb2YgdGhlIHVzZXIgdG8gZ2VuZXJhdGUgdGhlIGUtbWFpbCB2ZXJpZmljYXRpb24gdG9rZW4gZm9yLiBUaGlzIGFkZHJlc3MgbXVzdCBiZSBpbiB0aGUgdXNlcidzIGBlbWFpbHNgIGxpc3QuIElmIGBudWxsYCwgZGVmYXVsdHMgdG8gdGhlIGZpcnN0IHVudmVyaWZpZWQgZW1haWwgaW4gdGhlIGxpc3QuXG4gKiBAcGFyYW0ge09iamVjdH0gW2V4dHJhVG9rZW5EYXRhXSBPcHRpb25hbCBhZGRpdGlvbmFsIGRhdGEgdG8gYmUgYWRkZWQgaW50byB0aGUgdG9rZW4gcmVjb3JkLlxuICogQHJldHVybnMge1Byb21pc2U8T2JqZWN0Pn0gUHJvbWlzZSBvZiBhbiBvYmplY3Qgd2l0aCB7ZW1haWwsIHVzZXIsIHRva2VufSB2YWx1ZXMuXG4gKiBAaW1wb3J0RnJvbVBhY2thZ2UgYWNjb3VudHMtYmFzZVxuICovXG5BY2NvdW50cy5nZW5lcmF0ZVZlcmlmaWNhdGlvblRva2VuID1cbiAgYXN5bmMgKHVzZXJJZCwgZW1haWwsIGV4dHJhVG9rZW5EYXRhKSA9PiB7XG4gIC8vIE1ha2Ugc3VyZSB0aGUgdXNlciBleGlzdHMsIGFuZCBlbWFpbCBpcyBvbmUgb2YgdGhlaXIgYWRkcmVzc2VzLlxuICAvLyBEb24ndCBsaW1pdCB0aGUgZmllbGRzIGluIHRoZSB1c2VyIG9iamVjdCBzaW5jZSB0aGUgdXNlciBpcyByZXR1cm5lZFxuICAvLyBieSB0aGUgZnVuY3Rpb24gYW5kIHNvbWUgb3RoZXIgZmllbGRzIG1pZ2h0IGJlIHVzZWQgZWxzZXdoZXJlLlxuICBjb25zdCB1c2VyID0gYXdhaXQgZ2V0VXNlckJ5SWQodXNlcklkKTtcbiAgaWYgKCF1c2VyKSB7XG4gICAgQWNjb3VudHMuX2hhbmRsZUVycm9yKFwiQ2FuJ3QgZmluZCB1c2VyXCIpO1xuICB9XG5cbiAgLy8gcGljayB0aGUgZmlyc3QgdW52ZXJpZmllZCBlbWFpbCBpZiB3ZSB3ZXJlbid0IHBhc3NlZCBhbiBlbWFpbC5cbiAgaWYgKCFlbWFpbCkge1xuICAgIGNvbnN0IGVtYWlsUmVjb3JkID0gKHVzZXIuZW1haWxzIHx8IFtdKS5maW5kKGUgPT4gIWUudmVyaWZpZWQpO1xuICAgIGVtYWlsID0gKGVtYWlsUmVjb3JkIHx8IHt9KS5hZGRyZXNzO1xuXG4gICAgaWYgKCFlbWFpbCkge1xuICAgICAgQWNjb3VudHMuX2hhbmRsZUVycm9yKFwiVGhhdCB1c2VyIGhhcyBubyB1bnZlcmlmaWVkIGVtYWlsIGFkZHJlc3Nlcy5cIik7XG4gICAgfVxuICB9XG5cbiAgLy8gbWFrZSBzdXJlIHdlIGhhdmUgYSB2YWxpZCBlbWFpbFxuICBpZiAoIWVtYWlsIHx8XG4gICAgIShwbHVja0FkZHJlc3Nlcyh1c2VyLmVtYWlscykuaW5jbHVkZXMoZW1haWwpKSkge1xuICAgIEFjY291bnRzLl9oYW5kbGVFcnJvcihcIk5vIHN1Y2ggZW1haWwgZm9yIHVzZXIuXCIpO1xuICB9XG5cbiAgY29uc3QgdG9rZW4gPSBSYW5kb20uc2VjcmV0KCk7XG4gIGNvbnN0IHRva2VuUmVjb3JkID0ge1xuICAgIHRva2VuLFxuICAgIC8vIFRPRE86IFRoaXMgc2hvdWxkIHByb2JhYmx5IGJlIHJlbmFtZWQgdG8gXCJlbWFpbFwiIHRvIG1hdGNoIHJlc2V0IHRva2VuIHJlY29yZC5cbiAgICBhZGRyZXNzOiBlbWFpbCxcbiAgICB3aGVuOiBuZXcgRGF0ZSgpXG4gIH07XG5cbiAgaWYgKGV4dHJhVG9rZW5EYXRhKSB7XG4gICAgT2JqZWN0LmFzc2lnbih0b2tlblJlY29yZCwgZXh0cmFUb2tlbkRhdGEpO1xuICB9XG5cbiAgYXdhaXQgTWV0ZW9yLnVzZXJzLnVwZGF0ZUFzeW5jKHtfaWQ6IHVzZXIuX2lkfSwgeyRwdXNoOiB7XG4gICAgJ3NlcnZpY2VzLmVtYWlsLnZlcmlmaWNhdGlvblRva2Vucyc6IHRva2VuUmVjb3JkXG4gIH19KTtcblxuICAvLyBiZWZvcmUgcGFzc2luZyB0byB0ZW1wbGF0ZSwgdXBkYXRlIHVzZXIgb2JqZWN0IHdpdGggbmV3IHRva2VuXG4gIE1ldGVvci5fZW5zdXJlKHVzZXIsICdzZXJ2aWNlcycsICdlbWFpbCcpO1xuICBpZiAoIXVzZXIuc2VydmljZXMuZW1haWwudmVyaWZpY2F0aW9uVG9rZW5zKSB7XG4gICAgdXNlci5zZXJ2aWNlcy5lbWFpbC52ZXJpZmljYXRpb25Ub2tlbnMgPSBbXTtcbiAgfVxuICB1c2VyLnNlcnZpY2VzLmVtYWlsLnZlcmlmaWNhdGlvblRva2Vucy5wdXNoKHRva2VuUmVjb3JkKTtcblxuICByZXR1cm4ge2VtYWlsLCB1c2VyLCB0b2tlbn07XG59O1xuXG5cbi8vIHNlbmQgdGhlIHVzZXIgYW4gZW1haWwgd2l0aCBhIGxpbmsgdGhhdCB3aGVuIG9wZW5lZCBhbGxvd3MgdGhlIHVzZXJcbi8vIHRvIHNldCBhIG5ldyBwYXNzd29yZCwgd2l0aG91dCB0aGUgb2xkIHBhc3N3b3JkLlxuXG4vKipcbiAqIEBzdW1tYXJ5IFNlbmQgYW4gZW1haWwgYXN5bmNocm9ub3VzbHkgd2l0aCBhIGxpbmsgdGhlIHVzZXIgY2FuIHVzZSB0byByZXNldCB0aGVpciBwYXNzd29yZC5cbiAqIEBsb2N1cyBTZXJ2ZXJcbiAqIEBwYXJhbSB7U3RyaW5nfSB1c2VySWQgVGhlIGlkIG9mIHRoZSB1c2VyIHRvIHNlbmQgZW1haWwgdG8uXG4gKiBAcGFyYW0ge1N0cmluZ30gW2VtYWlsXSBPcHRpb25hbC4gV2hpY2ggYWRkcmVzcyBvZiB0aGUgdXNlcidzIHRvIHNlbmQgdGhlIGVtYWlsIHRvLiBUaGlzIGFkZHJlc3MgbXVzdCBiZSBpbiB0aGUgdXNlcidzIGBlbWFpbHNgIGxpc3QuIERlZmF1bHRzIHRvIHRoZSBmaXJzdCBlbWFpbCBpbiB0aGUgbGlzdC5cbiAqIEBwYXJhbSB7T2JqZWN0fSBbZXh0cmFUb2tlbkRhdGFdIE9wdGlvbmFsIGFkZGl0aW9uYWwgZGF0YSB0byBiZSBhZGRlZCBpbnRvIHRoZSB0b2tlbiByZWNvcmQuXG4gKiBAcGFyYW0ge09iamVjdH0gW2V4dHJhUGFyYW1zXSBPcHRpb25hbCBhZGRpdGlvbmFsIHBhcmFtcyB0byBiZSBhZGRlZCB0byB0aGUgcmVzZXQgdXJsLlxuICogQHJldHVybnMge1Byb21pc2U8T2JqZWN0Pn0gUHJvbWlzZSBvZiBhbiBvYmplY3Qgd2l0aCB7ZW1haWwsIHVzZXIsIHRva2VuLCB1cmwsIG9wdGlvbnN9IHZhbHVlcy5cbiAqIEBpbXBvcnRGcm9tUGFja2FnZSBhY2NvdW50cy1iYXNlXG4gKi9cbkFjY291bnRzLnNlbmRSZXNldFBhc3N3b3JkRW1haWwgPVxuICBhc3luYyAodXNlcklkLCBlbWFpbCwgZXh0cmFUb2tlbkRhdGEsIGV4dHJhUGFyYW1zKSA9PiB7XG4gICAgY29uc3QgeyBlbWFpbDogcmVhbEVtYWlsLCB1c2VyLCB0b2tlbiB9ID1cbiAgICAgIGF3YWl0IEFjY291bnRzLmdlbmVyYXRlUmVzZXRUb2tlbih1c2VySWQsIGVtYWlsLCAncmVzZXRQYXNzd29yZCcsIGV4dHJhVG9rZW5EYXRhKTtcbiAgICBjb25zdCB1cmwgPSBhd2FpdCBBY2NvdW50cy5fcmVzb2x2ZVByb21pc2UoQWNjb3VudHMudXJscy5yZXNldFBhc3N3b3JkKHRva2VuLCBleHRyYVBhcmFtcykpO1xuICAgIGNvbnN0IG9wdGlvbnMgPSBhd2FpdCBBY2NvdW50cy5nZW5lcmF0ZU9wdGlvbnNGb3JFbWFpbChyZWFsRW1haWwsIHVzZXIsIHVybCwgJ3Jlc2V0UGFzc3dvcmQnKTtcbiAgICBhd2FpdCBFbWFpbC5zZW5kQXN5bmMob3B0aW9ucyk7XG5cbiAgICBpZiAoTWV0ZW9yLmlzRGV2ZWxvcG1lbnQgJiYgIU1ldGVvci5pc1BhY2thZ2VUZXN0KSB7XG4gICAgICBjb25zb2xlLmxvZyhgXFxuUmVzZXQgcGFzc3dvcmQgVVJMOiAkeyB1cmwgfWApO1xuICAgIH1cbiAgICByZXR1cm4geyBlbWFpbDogcmVhbEVtYWlsLCB1c2VyLCB0b2tlbiwgdXJsLCBvcHRpb25zIH07XG4gIH07XG5cbi8vIHNlbmQgdGhlIHVzZXIgYW4gZW1haWwgaW5mb3JtaW5nIHRoZW0gdGhhdCB0aGVpciBhY2NvdW50IHdhcyBjcmVhdGVkLCB3aXRoXG4vLyBhIGxpbmsgdGhhdCB3aGVuIG9wZW5lZCBib3RoIG1hcmtzIHRoZWlyIGVtYWlsIGFzIHZlcmlmaWVkIGFuZCBmb3JjZXMgdGhlbVxuLy8gdG8gY2hvb3NlIHRoZWlyIHBhc3N3b3JkLiBUaGUgZW1haWwgbXVzdCBiZSBvbmUgb2YgdGhlIGFkZHJlc3NlcyBpbiB0aGVcbi8vIHVzZXIncyBlbWFpbHMgZmllbGQsIG9yIHVuZGVmaW5lZCB0byBwaWNrIHRoZSBmaXJzdCBlbWFpbCBhdXRvbWF0aWNhbGx5LlxuLy9cbi8vIFRoaXMgaXMgbm90IGNhbGxlZCBhdXRvbWF0aWNhbGx5LiBJdCBtdXN0IGJlIGNhbGxlZCBtYW51YWxseSBpZiB5b3Vcbi8vIHdhbnQgdG8gdXNlIGVucm9sbG1lbnQgZW1haWxzLlxuXG4vKipcbiAqIEBzdW1tYXJ5IFNlbmQgYW4gZW1haWwgYXN5bmNocm9ub3VzbHkgd2l0aCBhIGxpbmsgdGhlIHVzZXIgY2FuIHVzZSB0byBzZXQgdGhlaXIgaW5pdGlhbCBwYXNzd29yZC5cbiAqIEBsb2N1cyBTZXJ2ZXJcbiAqIEBwYXJhbSB7U3RyaW5nfSB1c2VySWQgVGhlIGlkIG9mIHRoZSB1c2VyIHRvIHNlbmQgZW1haWwgdG8uXG4gKiBAcGFyYW0ge1N0cmluZ30gW2VtYWlsXSBPcHRpb25hbC4gV2hpY2ggYWRkcmVzcyBvZiB0aGUgdXNlcidzIHRvIHNlbmQgdGhlIGVtYWlsIHRvLiBUaGlzIGFkZHJlc3MgbXVzdCBiZSBpbiB0aGUgdXNlcidzIGBlbWFpbHNgIGxpc3QuIERlZmF1bHRzIHRvIHRoZSBmaXJzdCBlbWFpbCBpbiB0aGUgbGlzdC5cbiAqIEBwYXJhbSB7T2JqZWN0fSBbZXh0cmFUb2tlbkRhdGFdIE9wdGlvbmFsIGFkZGl0aW9uYWwgZGF0YSB0byBiZSBhZGRlZCBpbnRvIHRoZSB0b2tlbiByZWNvcmQuXG4gKiBAcGFyYW0ge09iamVjdH0gW2V4dHJhUGFyYW1zXSBPcHRpb25hbCBhZGRpdGlvbmFsIHBhcmFtcyB0byBiZSBhZGRlZCB0byB0aGUgZW5yb2xsbWVudCB1cmwuXG4gKiBAcmV0dXJucyB7UHJvbWlzZTxPYmplY3Q+fSBQcm9taXNlIG9mIGFuIG9iamVjdCB7ZW1haWwsIHVzZXIsIHRva2VuLCB1cmwsIG9wdGlvbnN9IHZhbHVlcy5cbiAqIEBpbXBvcnRGcm9tUGFja2FnZSBhY2NvdW50cy1iYXNlXG4gKi9cbkFjY291bnRzLnNlbmRFbnJvbGxtZW50RW1haWwgPVxuICBhc3luYyAodXNlcklkLCBlbWFpbCwgZXh0cmFUb2tlbkRhdGEsIGV4dHJhUGFyYW1zKSA9PiB7XG5cbiAgICBjb25zdCB7IGVtYWlsOiByZWFsRW1haWwsIHVzZXIsIHRva2VuIH0gPVxuICAgICAgYXdhaXQgQWNjb3VudHMuZ2VuZXJhdGVSZXNldFRva2VuKHVzZXJJZCwgZW1haWwsICdlbnJvbGxBY2NvdW50JywgZXh0cmFUb2tlbkRhdGEpO1xuXG4gICAgY29uc3QgdXJsID0gYXdhaXQgQWNjb3VudHMuX3Jlc29sdmVQcm9taXNlKEFjY291bnRzLnVybHMuZW5yb2xsQWNjb3VudCh0b2tlbiwgZXh0cmFQYXJhbXMpKTtcblxuICAgIGNvbnN0IG9wdGlvbnMgPVxuICAgICAgYXdhaXQgQWNjb3VudHMuZ2VuZXJhdGVPcHRpb25zRm9yRW1haWwocmVhbEVtYWlsLCB1c2VyLCB1cmwsICdlbnJvbGxBY2NvdW50Jyk7XG5cbiAgICBhd2FpdCBFbWFpbC5zZW5kQXN5bmMob3B0aW9ucyk7XG4gICAgaWYgKE1ldGVvci5pc0RldmVsb3BtZW50ICYmICFNZXRlb3IuaXNQYWNrYWdlVGVzdCkge1xuICAgICAgY29uc29sZS5sb2coYFxcbkVucm9sbG1lbnQgZW1haWwgVVJMOiAkeyB1cmwgfWApO1xuICAgIH1cbiAgICByZXR1cm4geyBlbWFpbDogcmVhbEVtYWlsLCB1c2VyLCB0b2tlbiwgdXJsLCBvcHRpb25zIH07XG4gIH07XG5cblxuLy8gVGFrZSB0b2tlbiBmcm9tIHNlbmRSZXNldFBhc3N3b3JkRW1haWwgb3Igc2VuZEVucm9sbG1lbnRFbWFpbCwgY2hhbmdlXG4vLyB0aGUgdXNlcnMgcGFzc3dvcmQsIGFuZCBsb2cgdGhlbSBpbi5cbk1ldGVvci5tZXRob2RzKFxuICB7XG4gICAgcmVzZXRQYXNzd29yZDpcbiAgICAgIGFzeW5jIGZ1bmN0aW9uICguLi5hcmdzKSB7XG4gICAgICAgIGNvbnN0IHRva2VuID0gYXJnc1swXTtcbiAgICAgICAgY29uc3QgbmV3UGFzc3dvcmQgPSBhcmdzWzFdO1xuICAgICAgICByZXR1cm4gYXdhaXQgQWNjb3VudHMuX2xvZ2luTWV0aG9kKFxuICAgICAgICAgIHRoaXMsXG4gICAgICAgICAgXCJyZXNldFBhc3N3b3JkXCIsXG4gICAgICAgICAgYXJncyxcbiAgICAgICAgICBcInBhc3N3b3JkXCIsXG4gICAgICAgICAgYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY2hlY2sodG9rZW4sIFN0cmluZyk7XG4gICAgICAgICAgICBjaGVjayhuZXdQYXNzd29yZCwgcGFzc3dvcmRWYWxpZGF0b3IpO1xuICAgICAgICAgICAgbGV0IHVzZXIgPSBhd2FpdCBNZXRlb3IudXNlcnMuZmluZE9uZUFzeW5jKFxuICAgICAgICAgICAgICB7IFwic2VydmljZXMucGFzc3dvcmQucmVzZXQudG9rZW5cIjogdG9rZW4gfSxcbiAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgIGZpZWxkczoge1xuICAgICAgICAgICAgICAgICAgc2VydmljZXM6IDEsXG4gICAgICAgICAgICAgICAgICBlbWFpbHM6IDEsXG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICApO1xuXG4gICAgICAgICAgICBsZXQgaXNFbnJvbGwgPSBmYWxzZTtcbiAgICAgICAgICAgIC8vIGlmIHRva2VuIGlzIGluIHNlcnZpY2VzLnBhc3N3b3JkLnJlc2V0IGRiIGZpZWxkIGltcGxpZXNcbiAgICAgICAgICAgIC8vIHRoaXMgbWV0aG9kIGlzIHdhcyBub3QgY2FsbGVkIGZyb20gZW5yb2xsIGFjY291bnQgd29ya2Zsb3dcbiAgICAgICAgICAgIC8vIGVsc2UgdGhpcyBtZXRob2QgaXMgY2FsbGVkIGZyb20gZW5yb2xsIGFjY291bnQgd29ya2Zsb3dcbiAgICAgICAgICAgIGlmICghdXNlcikge1xuICAgICAgICAgICAgICB1c2VyID0gYXdhaXQgTWV0ZW9yLnVzZXJzLmZpbmRPbmVBc3luYyhcbiAgICAgICAgICAgICAgICB7IFwic2VydmljZXMucGFzc3dvcmQuZW5yb2xsLnRva2VuXCI6IHRva2VuIH0sXG4gICAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgICAgZmllbGRzOiB7XG4gICAgICAgICAgICAgICAgICAgIHNlcnZpY2VzOiAxLFxuICAgICAgICAgICAgICAgICAgICBlbWFpbHM6IDEsXG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICApO1xuICAgICAgICAgICAgICBpc0Vucm9sbCA9IHRydWU7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoIXVzZXIpIHtcbiAgICAgICAgICAgICAgdGhyb3cgbmV3IE1ldGVvci5FcnJvcig0MDMsIFwiVG9rZW4gZXhwaXJlZFwiKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGxldCB0b2tlblJlY29yZCA9IHt9O1xuICAgICAgICAgICAgaWYgKGlzRW5yb2xsKSB7XG4gICAgICAgICAgICAgIHRva2VuUmVjb3JkID0gdXNlci5zZXJ2aWNlcy5wYXNzd29yZC5lbnJvbGw7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICB0b2tlblJlY29yZCA9IHVzZXIuc2VydmljZXMucGFzc3dvcmQucmVzZXQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBjb25zdCB7IHdoZW4sIGVtYWlsIH0gPSB0b2tlblJlY29yZDtcbiAgICAgICAgICAgIGxldCB0b2tlbkxpZmV0aW1lTXMgPSBBY2NvdW50cy5fZ2V0UGFzc3dvcmRSZXNldFRva2VuTGlmZXRpbWVNcygpO1xuICAgICAgICAgICAgaWYgKGlzRW5yb2xsKSB7XG4gICAgICAgICAgICAgIHRva2VuTGlmZXRpbWVNcyA9IEFjY291bnRzLl9nZXRQYXNzd29yZEVucm9sbFRva2VuTGlmZXRpbWVNcygpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgY29uc3QgY3VycmVudFRpbWVNcyA9IERhdGUubm93KCk7XG4gICAgICAgICAgICBpZiAoKGN1cnJlbnRUaW1lTXMgLSB3aGVuKSA+IHRva2VuTGlmZXRpbWVNcylcbiAgICAgICAgICAgICAgdGhyb3cgbmV3IE1ldGVvci5FcnJvcig0MDMsIFwiVG9rZW4gZXhwaXJlZFwiKTtcbiAgICAgICAgICAgIGlmICghKHBsdWNrQWRkcmVzc2VzKHVzZXIuZW1haWxzKS5pbmNsdWRlcyhlbWFpbCkpKVxuICAgICAgICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgICAgIHVzZXJJZDogdXNlci5faWQsXG4gICAgICAgICAgICAgICAgZXJyb3I6IG5ldyBNZXRlb3IuRXJyb3IoNDAzLCBcIlRva2VuIGhhcyBpbnZhbGlkIGVtYWlsIGFkZHJlc3NcIilcbiAgICAgICAgICAgICAgfTtcblxuICAgICAgICAgICAgLy8gTk9URTogV2UncmUgYWJvdXQgdG8gaW52YWxpZGF0ZSB0b2tlbnMgb24gdGhlIHVzZXIsIHdobyB3ZSBtaWdodCBiZVxuICAgICAgICAgICAgLy8gbG9nZ2VkIGluIGFzLiBNYWtlIHN1cmUgdG8gYXZvaWQgbG9nZ2luZyBvdXJzZWx2ZXMgb3V0IGlmIHRoaXNcbiAgICAgICAgICAgIC8vIGhhcHBlbnMuIEJ1dCBhbHNvIG1ha2Ugc3VyZSBub3QgdG8gbGVhdmUgdGhlIGNvbm5lY3Rpb24gaW4gYSBzdGF0ZVxuICAgICAgICAgICAgLy8gb2YgaGF2aW5nIGEgYmFkIHRva2VuIHNldCBpZiB0aGluZ3MgZmFpbC5cbiAgICAgICAgICAgIGNvbnN0IG9sZFRva2VuID0gQWNjb3VudHMuX2dldExvZ2luVG9rZW4odGhpcy5jb25uZWN0aW9uLmlkKTtcbiAgICAgICAgICAgIEFjY291bnRzLl9zZXRMb2dpblRva2VuKHVzZXIuX2lkLCB0aGlzLmNvbm5lY3Rpb24sIG51bGwpO1xuICAgICAgICAgICAgY29uc3QgcmVzZXRUb09sZFRva2VuID0gKCkgPT5cbiAgICAgICAgICAgICAgQWNjb3VudHMuX3NldExvZ2luVG9rZW4odXNlci5faWQsIHRoaXMuY29ubmVjdGlvbiwgb2xkVG9rZW4pO1xuXG4gICAgICAgICAgICBjb25zdCB1cGRhdG9yID0gYXdhaXQgZ2V0VXBkYXRvckZvclVzZXJQYXNzd29yZChuZXdQYXNzd29yZCk7XG5cbiAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdXNlciByZWNvcmQgYnk6XG4gICAgICAgICAgICAgIC8vIC0gQ2hhbmdpbmcgdGhlIHBhc3N3b3JkIHRvIHRoZSBuZXcgb25lXG4gICAgICAgICAgICAgIC8vIC0gRm9yZ2V0dGluZyBhYm91dCB0aGUgcmVzZXQgdG9rZW4gb3IgZW5yb2xsIHRva2VuIHRoYXQgd2FzIGp1c3QgdXNlZFxuICAgICAgICAgICAgICAvLyAtIFZlcmlmeWluZyB0aGVpciBlbWFpbCwgc2luY2UgdGhleSBnb3QgdGhlIHBhc3N3b3JkIHJlc2V0IHZpYSBlbWFpbC5cbiAgICAgICAgICAgICAgbGV0IGFmZmVjdGVkUmVjb3JkcyA9IHt9O1xuICAgICAgICAgICAgICAvLyBpZiByZWFzb24gaXMgZW5yb2xsIHRoZW4gY2hlY2sgc2VydmljZXMucGFzc3dvcmQuZW5yb2xsLnRva2VuIGZpZWxkIGZvciBhZmZlY3RlZCByZWNvcmRzXG4gICAgICAgICAgICAgIGlmIChpc0Vucm9sbCkge1xuICAgICAgICAgICAgICAgIGFmZmVjdGVkUmVjb3JkcyA9IGF3YWl0IE1ldGVvci51c2Vycy51cGRhdGVBc3luYyhcbiAgICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgICAgX2lkOiB1c2VyLl9pZCxcbiAgICAgICAgICAgICAgICAgICAgXCJlbWFpbHMuYWRkcmVzc1wiOiBlbWFpbCxcbiAgICAgICAgICAgICAgICAgICAgXCJzZXJ2aWNlcy5wYXNzd29yZC5lbnJvbGwudG9rZW5cIjogdG9rZW5cbiAgICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAgICB7XG4gICAgICAgICAgICAgICAgICAgICRzZXQ6IHtcbiAgICAgICAgICAgICAgICAgICAgICBcImVtYWlscy4kLnZlcmlmaWVkXCI6IHRydWUsXG4gICAgICAgICAgICAgICAgICAgICAgLi4udXBkYXRvci4kc2V0XG4gICAgICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAgICAgICR1bnNldDoge1xuICAgICAgICAgICAgICAgICAgICAgIFwic2VydmljZXMucGFzc3dvcmQuZW5yb2xsXCI6IDEsXG4gICAgICAgICAgICAgICAgICAgICAgLi4udXBkYXRvci4kdW5zZXRcbiAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgZWxzZSB7XG4gICAgICAgICAgICAgICAgYWZmZWN0ZWRSZWNvcmRzID0gYXdhaXQgTWV0ZW9yLnVzZXJzLnVwZGF0ZUFzeW5jKFxuICAgICAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgICAgICBfaWQ6IHVzZXIuX2lkLFxuICAgICAgICAgICAgICAgICAgICBcImVtYWlscy5hZGRyZXNzXCI6IGVtYWlsLFxuICAgICAgICAgICAgICAgICAgICBcInNlcnZpY2VzLnBhc3N3b3JkLnJlc2V0LnRva2VuXCI6IHRva2VuXG4gICAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgICAgICAkc2V0OiB7XG4gICAgICAgICAgICAgICAgICAgICAgXCJlbWFpbHMuJC52ZXJpZmllZFwiOiB0cnVlLFxuICAgICAgICAgICAgICAgICAgICAgIC4uLnVwZGF0b3IuJHNldFxuICAgICAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgICAgICAkdW5zZXQ6IHtcbiAgICAgICAgICAgICAgICAgICAgICBcInNlcnZpY2VzLnBhc3N3b3JkLnJlc2V0XCI6IDEsXG4gICAgICAgICAgICAgICAgICAgICAgLi4udXBkYXRvci4kdW5zZXRcbiAgICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgaWYgKGFmZmVjdGVkUmVjb3JkcyAhPT0gMSlcbiAgICAgICAgICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgICAgICAgdXNlcklkOiB1c2VyLl9pZCxcbiAgICAgICAgICAgICAgICAgIGVycm9yOiBuZXcgTWV0ZW9yLkVycm9yKDQwMywgXCJJbnZhbGlkIGVtYWlsXCIpXG4gICAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgICByZXNldFRvT2xkVG9rZW4oKTtcbiAgICAgICAgICAgICAgdGhyb3cgZXJyO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXBsYWNlIGFsbCB2YWxpZCBsb2dpbiB0b2tlbnMgd2l0aCBuZXcgb25lcyAoY2hhbmdpbmdcbiAgICAgICAgICAgIC8vIHBhc3N3b3JkIHNob3VsZCBpbnZhbGlkYXRlIGV4aXN0aW5nIHNlc3Npb25zKS5cbiAgICAgICAgICAgIGF3YWl0IEFjY291bnRzLl9jbGVhckFsbExvZ2luVG9rZW5zKHVzZXIuX2lkKTtcblxuICAgICAgICAgICAgaWYgKEFjY291bnRzLl9jaGVjazJmYUVuYWJsZWQ/Lih1c2VyKSkge1xuICAgICAgICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgICAgIHVzZXJJZDogdXNlci5faWQsXG4gICAgICAgICAgICAgICAgZXJyb3I6IEFjY291bnRzLl9oYW5kbGVFcnJvcihcbiAgICAgICAgICAgICAgICAgICdDaGFuZ2VkIHBhc3N3b3JkLCBidXQgdXNlciBub3QgbG9nZ2VkIGluIGJlY2F1c2UgMkZBIGlzIGVuYWJsZWQnLFxuICAgICAgICAgICAgICAgICAgZmFsc2UsXG4gICAgICAgICAgICAgICAgICAnMmZhLWVuYWJsZWQnXG4gICAgICAgICAgICAgICAgKSxcbiAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJldHVybiB7IHVzZXJJZDogdXNlci5faWQgfTtcbiAgICAgICAgICB9XG4gICAgICAgICk7XG4gICAgICB9XG4gIH1cbik7XG5cbi8vL1xuLy8vIEVNQUlMIFZFUklGSUNBVElPTlxuLy8vXG5cblxuLy8gc2VuZCB0aGUgdXNlciBhbiBlbWFpbCB3aXRoIGEgbGluayB0aGF0IHdoZW4gb3BlbmVkIG1hcmtzIHRoYXRcbi8vIGFkZHJlc3MgYXMgdmVyaWZpZWRcblxuLyoqXG4gKiBAc3VtbWFyeSBTZW5kIGFuIGVtYWlsIGFzeW5jaHJvbm91c2x5IHdpdGggYSBsaW5rIHRoZSB1c2VyIGNhbiB1c2UgdmVyaWZ5IHRoZWlyIGVtYWlsIGFkZHJlc3MuXG4gKiBAbG9jdXMgU2VydmVyXG4gKiBAcGFyYW0ge1N0cmluZ30gdXNlcklkIFRoZSBpZCBvZiB0aGUgdXNlciB0byBzZW5kIGVtYWlsIHRvLlxuICogQHBhcmFtIHtTdHJpbmd9IFtlbWFpbF0gT3B0aW9uYWwuIFdoaWNoIGFkZHJlc3Mgb2YgdGhlIHVzZXIncyB0byBzZW5kIHRoZSBlbWFpbCB0by4gVGhpcyBhZGRyZXNzIG11c3QgYmUgaW4gdGhlIHVzZXIncyBgZW1haWxzYCBsaXN0LiBEZWZhdWx0cyB0byB0aGUgZmlyc3QgdW52ZXJpZmllZCBlbWFpbCBpbiB0aGUgbGlzdC5cbiAqIEBwYXJhbSB7T2JqZWN0fSBbZXh0cmFUb2tlbkRhdGFdIE9wdGlvbmFsIGFkZGl0aW9uYWwgZGF0YSB0byBiZSBhZGRlZCBpbnRvIHRoZSB0b2tlbiByZWNvcmQuXG4gKiBAcGFyYW0ge09iamVjdH0gW2V4dHJhUGFyYW1zXSBPcHRpb25hbCBhZGRpdGlvbmFsIHBhcmFtcyB0byBiZSBhZGRlZCB0byB0aGUgdmVyaWZpY2F0aW9uIHVybC5cbiAqIEByZXR1cm5zIHtQcm9taXNlPE9iamVjdD59IFByb21pc2Ugb2YgYW4gb2JqZWN0IHdpdGgge2VtYWlsLCB1c2VyLCB0b2tlbiwgdXJsLCBvcHRpb25zfSB2YWx1ZXMuXG4gKiBAaW1wb3J0RnJvbVBhY2thZ2UgYWNjb3VudHMtYmFzZVxuICovXG5BY2NvdW50cy5zZW5kVmVyaWZpY2F0aW9uRW1haWwgPVxuICBhc3luYyAodXNlcklkLCBlbWFpbCwgZXh0cmFUb2tlbkRhdGEsIGV4dHJhUGFyYW1zKSA9PiB7XG4gICAgLy8gWFhYIEFsc28gZ2VuZXJhdGUgYSBsaW5rIHVzaW5nIHdoaWNoIHNvbWVvbmUgY2FuIGRlbGV0ZSB0aGlzXG4gICAgLy8gYWNjb3VudCBpZiB0aGV5IG93biBzYWlkIGFkZHJlc3MgYnV0IHdlcmVuJ3QgdGhvc2Ugd2hvIGNyZWF0ZWRcbiAgICAvLyB0aGlzIGFjY291bnQuXG5cbiAgICBjb25zdCB7IGVtYWlsOiByZWFsRW1haWwsIHVzZXIsIHRva2VuIH0gPVxuICAgICAgYXdhaXQgQWNjb3VudHMuZ2VuZXJhdGVWZXJpZmljYXRpb25Ub2tlbih1c2VySWQsIGVtYWlsLCBleHRyYVRva2VuRGF0YSk7XG4gICAgY29uc3QgdXJsID0gYXdhaXQgQWNjb3VudHMuX3Jlc29sdmVQcm9taXNlKEFjY291bnRzLnVybHMudmVyaWZ5RW1haWwodG9rZW4sIGV4dHJhUGFyYW1zKSk7XG4gICAgY29uc3Qgb3B0aW9ucyA9IGF3YWl0IEFjY291bnRzLmdlbmVyYXRlT3B0aW9uc0ZvckVtYWlsKHJlYWxFbWFpbCwgdXNlciwgdXJsLCAndmVyaWZ5RW1haWwnKTtcbiAgICBhd2FpdCBFbWFpbC5zZW5kQXN5bmMob3B0aW9ucyk7XG4gICAgaWYgKE1ldGVvci5pc0RldmVsb3BtZW50ICYmICFNZXRlb3IuaXNQYWNrYWdlVGVzdCkge1xuICAgICAgY29uc29sZS5sb2coYFxcblZlcmlmaWNhdGlvbiBlbWFpbCBVUkw6ICR7IHVybCB9YCk7XG4gICAgfVxuICAgIHJldHVybiB7IGVtYWlsOiByZWFsRW1haWwsIHVzZXIsIHRva2VuLCB1cmwsIG9wdGlvbnMgfTtcbiAgfTtcblxuLy8gVGFrZSB0b2tlbiBmcm9tIHNlbmRWZXJpZmljYXRpb25FbWFpbCwgbWFyayB0aGUgZW1haWwgYXMgdmVyaWZpZWQsXG4vLyBhbmQgbG9nIHRoZW0gaW4uXG5NZXRlb3IubWV0aG9kcyhcbiAge1xuICAgIHZlcmlmeUVtYWlsOiBhc3luYyBmdW5jdGlvbiAoLi4uYXJncykge1xuICAgICAgY29uc3QgdG9rZW4gPSBhcmdzWzBdO1xuICAgICAgcmV0dXJuIGF3YWl0IEFjY291bnRzLl9sb2dpbk1ldGhvZChcbiAgICAgICAgdGhpcyxcbiAgICAgICAgXCJ2ZXJpZnlFbWFpbFwiLFxuICAgICAgICBhcmdzLFxuICAgICAgICBcInBhc3N3b3JkXCIsXG4gICAgICAgIGFzeW5jICgpID0+IHtcbiAgICAgICAgICBjaGVjayh0b2tlbiwgU3RyaW5nKTtcblxuICAgICAgICAgIGNvbnN0IHVzZXIgPSBhd2FpdCBNZXRlb3IudXNlcnMuZmluZE9uZUFzeW5jKFxuICAgICAgICAgICAgeyAnc2VydmljZXMuZW1haWwudmVyaWZpY2F0aW9uVG9rZW5zLnRva2VuJzogdG9rZW4gfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgZmllbGRzOiB7XG4gICAgICAgICAgICAgICAgc2VydmljZXM6IDEsXG4gICAgICAgICAgICAgICAgZW1haWxzOiAxLFxuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgKTtcbiAgICAgICAgICBpZiAoIXVzZXIpXG4gICAgICAgICAgICB0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKDQwMywgXCJWZXJpZnkgZW1haWwgbGluayBleHBpcmVkXCIpO1xuXG4gICAgICAgICAgY29uc3QgdG9rZW5SZWNvcmQgPVxuICAgICAgICAgICAgYXdhaXQgdXNlclxuICAgICAgICAgICAgICAuc2VydmljZXMuZW1haWwudmVyaWZpY2F0aW9uVG9rZW5zLmZpbmQodCA9PiB0LnRva2VuID09IHRva2VuKTtcblxuICAgICAgICAgIGlmICghdG9rZW5SZWNvcmQpXG4gICAgICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgICB1c2VySWQ6IHVzZXIuX2lkLFxuICAgICAgICAgICAgICBlcnJvcjogbmV3IE1ldGVvci5FcnJvcig0MDMsIFwiVmVyaWZ5IGVtYWlsIGxpbmsgZXhwaXJlZFwiKVxuICAgICAgICAgICAgfTtcblxuICAgICAgICAgIGNvbnN0IGVtYWlsc1JlY29yZCA9XG4gICAgICAgICAgICB1c2VyLmVtYWlscy5maW5kKGUgPT4gZS5hZGRyZXNzID09IHRva2VuUmVjb3JkLmFkZHJlc3MpO1xuXG4gICAgICAgICAgaWYgKCFlbWFpbHNSZWNvcmQpXG4gICAgICAgICAgICByZXR1cm4ge1xuICAgICAgICAgICAgICB1c2VySWQ6IHVzZXIuX2lkLFxuICAgICAgICAgICAgICBlcnJvcjogbmV3IE1ldGVvci5FcnJvcig0MDMsIFwiVmVyaWZ5IGVtYWlsIGxpbmsgaXMgZm9yIHVua25vd24gYWRkcmVzc1wiKVxuICAgICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIEJ5IGluY2x1ZGluZyB0aGUgYWRkcmVzcyBpbiB0aGUgcXVlcnksIHdlIGNhbiB1c2UgJ2VtYWlscy4kJyBpbiB0aGVcbiAgICAgICAgICAvLyBtb2RpZmllciB0byBnZXQgYSByZWZlcmVuY2UgdG8gdGhlIHNwZWNpZmljIG9iamVjdCBpbiB0aGUgZW1haWxzXG4gICAgICAgICAgLy8gYXJyYXkuIFNlZVxuICAgICAgICAgIC8vIGh0dHA6Ly93d3cubW9uZ29kYi5vcmcvZGlzcGxheS9ET0NTL1VwZGF0aW5nLyNVcGRhdGluZy1UaGUlMjRwb3NpdGlvbmFsb3BlcmF0b3IpXG4gICAgICAgICAgLy8gaHR0cDovL3d3dy5tb25nb2RiLm9yZy9kaXNwbGF5L0RPQ1MvVXBkYXRpbmcjVXBkYXRpbmctJTI0cHVsbFxuICAgICAgICAgIGF3YWl0IE1ldGVvci51c2Vycy51cGRhdGVBc3luYyhcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgX2lkOiB1c2VyLl9pZCxcbiAgICAgICAgICAgICAgJ2VtYWlscy5hZGRyZXNzJzogdG9rZW5SZWNvcmQuYWRkcmVzc1xuICAgICAgICAgICAgfSxcbiAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgJHNldDogeyAnZW1haWxzLiQudmVyaWZpZWQnOiB0cnVlIH0sXG4gICAgICAgICAgICAgICRwdWxsOiB7ICdzZXJ2aWNlcy5lbWFpbC52ZXJpZmljYXRpb25Ub2tlbnMnOiB7IGFkZHJlc3M6IHRva2VuUmVjb3JkLmFkZHJlc3MgfSB9XG4gICAgICAgICAgICB9KTtcblxuICAgICAgICAgIGlmIChBY2NvdW50cy5fY2hlY2syZmFFbmFibGVkPy4odXNlcikpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICB1c2VySWQ6IHVzZXIuX2lkLFxuICAgICAgICAgIGVycm9yOiBBY2NvdW50cy5faGFuZGxlRXJyb3IoXG4gICAgICAgICAgICAnRW1haWwgdmVyaWZpZWQsIGJ1dCB1c2VyIG5vdCBsb2dnZWQgaW4gYmVjYXVzZSAyRkEgaXMgZW5hYmxlZCcsXG4gICAgICAgICAgICBmYWxzZSxcbiAgICAgICAgICAgICcyZmEtZW5hYmxlZCdcbiAgICAgICAgICApLFxuICAgICAgICB9O1xuICAgICAgfXJldHVybiB7IHVzZXJJZDogdXNlci5faWQgfTtcbiAgICAgICAgfVxuICAgICAgKTtcbiAgICB9XG4gIH0pO1xuXG5cbi8qKlxuICogQHN1bW1hcnkgQXN5bmNocm9ub3VzbHkgcmVwbGFjZSBhbiBlbWFpbCBhZGRyZXNzIGZvciBhIHVzZXIuIFVzZSB0aGlzIGluc3RlYWQgb2YgZGlyZWN0bHlcbiAqIHVwZGF0aW5nIHRoZSBkYXRhYmFzZS4gVGhlIG9wZXJhdGlvbiB3aWxsIGZhaWwgaWYgdGhlcmUgaXMgYSBkaWZmZXJlbnQgdXNlclxuICogd2l0aCBhbiBlbWFpbCBvbmx5IGRpZmZlcmluZyBpbiBjYXNlLiBJZiB0aGUgc3BlY2lmaWVkIHVzZXIgaGFzIGFuIGV4aXN0aW5nXG4gKiBlbWFpbCBvbmx5IGRpZmZlcmluZyBpbiBjYXNlIGhvd2V2ZXIsIHdlIHJlcGxhY2UgaXQuXG4gKiBAbG9jdXMgU2VydmVyXG4gKiBAcGFyYW0ge1N0cmluZ30gdXNlcklkIFRoZSBJRCBvZiB0aGUgdXNlciB0byB1cGRhdGUuXG4gKiBAcGFyYW0ge1N0cmluZ30gb2xkRW1haWwgVGhlIGVtYWlsIGFkZHJlc3MgdG8gcmVwbGFjZS5cbiAqIEBwYXJhbSB7U3RyaW5nfSBuZXdFbWFpbCBUaGUgbmV3IGVtYWlsIGFkZHJlc3MgdG8gdXNlLlxuICogQHBhcmFtIHtCb29sZWFufSBbdmVyaWZpZWRdIE9wdGlvbmFsIC0gd2hldGhlciB0aGUgbmV3IGVtYWlsIGFkZHJlc3Mgc2hvdWxkXG4gKiBiZSBtYXJrZWQgYXMgdmVyaWZpZWQuIERlZmF1bHRzIHRvIGZhbHNlLlxuICogQGltcG9ydEZyb21QYWNrYWdlIGFjY291bnRzLWJhc2VcbiAqL1xuQWNjb3VudHMucmVwbGFjZUVtYWlsQXN5bmMgPSBhc3luYyAodXNlcklkLCBvbGRFbWFpbCwgbmV3RW1haWwsIHZlcmlmaWVkKSA9PiB7XG4gIGNoZWNrKHVzZXJJZCwgTWF0Y2guTm9uRW1wdHlTdHJpbmcpO1xuICBjaGVjayhvbGRFbWFpbCwgTWF0Y2guTm9uRW1wdHlTdHJpbmcpO1xuICBjaGVjayhuZXdFbWFpbCwgTWF0Y2guTm9uRW1wdHlTdHJpbmcpO1xuICBjaGVjayh2ZXJpZmllZCwgTWF0Y2guT3B0aW9uYWwoQm9vbGVhbikpO1xuXG4gIGlmICh2ZXJpZmllZCA9PT0gdm9pZCAwKSB7XG4gICAgdmVyaWZpZWQgPSBmYWxzZTtcbiAgfVxuXG4gIGNvbnN0IHVzZXIgPSBhd2FpdCBnZXRVc2VyQnlJZCh1c2VySWQsIHsgZmllbGRzOiB7IF9pZDogMSB9IH0pO1xuICBpZiAoIXVzZXIpXG4gICAgdGhyb3cgbmV3IE1ldGVvci5FcnJvcig0MDMsIFwiVXNlciBub3QgZm91bmRcIik7XG5cbiAgLy8gRW5zdXJlIG5vIHVzZXIgYWxyZWFkeSBoYXMgdGhpcyBuZXcgZW1haWxcbiAgYXdhaXQgQWNjb3VudHMuX2NoZWNrRm9yQ2FzZUluc2Vuc2l0aXZlRHVwbGljYXRlcyhcbiAgICBcImVtYWlscy5hZGRyZXNzXCIsXG4gICAgXCJFbWFpbFwiLFxuICAgIG5ld0VtYWlsLFxuICAgIHVzZXIuX2lkXG4gICk7XG5cbiAgY29uc3QgcmVzdWx0ID0gYXdhaXQgTWV0ZW9yLnVzZXJzLnVwZGF0ZUFzeW5jKFxuICAgIHsgX2lkOiB1c2VyLl9pZCwgJ2VtYWlscy5hZGRyZXNzJzogb2xkRW1haWwgfSxcbiAgICB7ICRzZXQ6IHsgJ2VtYWlscy4kLmFkZHJlc3MnOiBuZXdFbWFpbCwgJ2VtYWlscy4kLnZlcmlmaWVkJzogdmVyaWZpZWQgfSB9XG4gICk7XG4gIFxuICBpZiAocmVzdWx0Lm1vZGlmaWVkQ291bnQgPT09IDApIHtcbiAgICB0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKDQwNCwgXCJObyB1c2VyIGNvdWxkIGJlIGZvdW5kIHdpdGggb2xkIGVtYWlsXCIpO1xuICB9XG59O1xuXG4vKipcbiAqIEBzdW1tYXJ5IEFzeW5jaHJvbm91c2x5IGFkZCBhbiBlbWFpbCBhZGRyZXNzIGZvciBhIHVzZXIuIFVzZSB0aGlzIGluc3RlYWQgb2YgZGlyZWN0bHlcbiAqIHVwZGF0aW5nIHRoZSBkYXRhYmFzZS4gVGhlIG9wZXJhdGlvbiB3aWxsIGZhaWwgaWYgdGhlcmUgaXMgYSBkaWZmZXJlbnQgdXNlclxuICogd2l0aCBhbiBlbWFpbCBvbmx5IGRpZmZlcmluZyBpbiBjYXNlLiBJZiB0aGUgc3BlY2lmaWVkIHVzZXIgaGFzIGFuIGV4aXN0aW5nXG4gKiBlbWFpbCBvbmx5IGRpZmZlcmluZyBpbiBjYXNlIGhvd2V2ZXIsIHdlIHJlcGxhY2UgaXQuXG4gKiBAbG9jdXMgU2VydmVyXG4gKiBAcGFyYW0ge1N0cmluZ30gdXNlcklkIFRoZSBJRCBvZiB0aGUgdXNlciB0byB1cGRhdGUuXG4gKiBAcGFyYW0ge1N0cmluZ30gbmV3RW1haWwgQSBuZXcgZW1haWwgYWRkcmVzcyBmb3IgdGhlIHVzZXIuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFt2ZXJpZmllZF0gT3B0aW9uYWwgLSB3aGV0aGVyIHRoZSBuZXcgZW1haWwgYWRkcmVzcyBzaG91bGRcbiAqIGJlIG1hcmtlZCBhcyB2ZXJpZmllZC4gRGVmYXVsdHMgdG8gZmFsc2UuXG4gKiBAaW1wb3J0RnJvbVBhY2thZ2UgYWNjb3VudHMtYmFzZVxuICovXG5BY2NvdW50cy5hZGRFbWFpbEFzeW5jID0gYXN5bmMgKHVzZXJJZCwgbmV3RW1haWwsIHZlcmlmaWVkKSA9PiB7XG4gIGNoZWNrKHVzZXJJZCwgTWF0Y2guTm9uRW1wdHlTdHJpbmcpO1xuICBjaGVjayhuZXdFbWFpbCwgTWF0Y2guTm9uRW1wdHlTdHJpbmcpO1xuICBjaGVjayh2ZXJpZmllZCwgTWF0Y2guT3B0aW9uYWwoQm9vbGVhbikpO1xuXG4gIGlmICh2ZXJpZmllZCA9PT0gdm9pZCAwKSB7XG4gICAgdmVyaWZpZWQgPSBmYWxzZTtcbiAgfVxuXG4gIGNvbnN0IHVzZXIgPSBhd2FpdCBnZXRVc2VyQnlJZCh1c2VySWQsIHsgZmllbGRzOiB7IGVtYWlsczogMSB9IH0pO1xuICBpZiAoIXVzZXIpIHRocm93IG5ldyBNZXRlb3IuRXJyb3IoNDAzLCBcIlVzZXIgbm90IGZvdW5kXCIpO1xuXG4gIC8vIEFsbG93IHVzZXJzIHRvIGNoYW5nZSB0aGVpciBvd24gZW1haWwgdG8gYSB2ZXJzaW9uIHdpdGggYSBkaWZmZXJlbnQgY2FzZVxuXG4gIC8vIFdlIGRvbid0IGhhdmUgdG8gY2FsbCBjaGVja0ZvckNhc2VJbnNlbnNpdGl2ZUR1cGxpY2F0ZXMgdG8gZG8gYSBjYXNlXG4gIC8vIGluc2Vuc2l0aXZlIGNoZWNrIGFjcm9zcyBhbGwgZW1haWxzIGluIHRoZSBkYXRhYmFzZSBoZXJlIGJlY2F1c2U6ICgxKSBpZlxuICAvLyB0aGVyZSBpcyBubyBjYXNlLWluc2Vuc2l0aXZlIGR1cGxpY2F0ZSBiZXR3ZWVuIHRoaXMgdXNlciBhbmQgb3RoZXIgdXNlcnMsXG4gIC8vIHRoZW4gd2UgYXJlIE9LIGFuZCAoMikgaWYgdGhpcyB3b3VsZCBjcmVhdGUgYSBjb25mbGljdCB3aXRoIG90aGVyIHVzZXJzXG4gIC8vIHRoZW4gdGhlcmUgd291bGQgYWxyZWFkeSBiZSBhIGNhc2UtaW5zZW5zaXRpdmUgZHVwbGljYXRlIGFuZCB3ZSBjYW4ndCBmaXhcbiAgLy8gdGhhdCBpbiB0aGlzIGNvZGUgYW55d2F5LlxuICBjb25zdCBjYXNlSW5zZW5zaXRpdmVSZWdFeHAgPSBuZXcgUmVnRXhwKFxuICAgIGBeJHtNZXRlb3IuX2VzY2FwZVJlZ0V4cChuZXdFbWFpbCl9JGAsXG4gICAgXCJpXCJcbiAgKTtcblxuICAvLyBUT0RPOiBUaGlzIGlzIGEgbGluZWFyIHNlYXJjaC4gSWYgd2UgaGF2ZSBhIGxvdCBvZiBlbWFpbHMuXG4gIC8vICB3ZSBzaG91bGQgY29uc2lkZXIgdXNpbmcgYSBkaWZmZXJlbnQgZGF0YSBzdHJ1Y3R1cmUuXG4gIGNvbnN0IHVwZGF0ZWRFbWFpbCA9IGFzeW5jIChlbWFpbHMgPSBbXSwgX2lkKSA9PiB7XG4gICAgbGV0IHVwZGF0ZWQgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IGVtYWlsIG9mIGVtYWlscykge1xuICAgICAgaWYgKGNhc2VJbnNlbnNpdGl2ZVJlZ0V4cC50ZXN0KGVtYWlsLmFkZHJlc3MpKSB7XG4gICAgICAgIGF3YWl0IE1ldGVvci51c2Vycy51cGRhdGVBc3luYyhcbiAgICAgICAgICB7XG4gICAgICAgICAgICBfaWQ6IF9pZCxcbiAgICAgICAgICAgIFwiZW1haWxzLmFkZHJlc3NcIjogZW1haWwuYWRkcmVzcyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgICRzZXQ6IHtcbiAgICAgICAgICAgICAgXCJlbWFpbHMuJC5hZGRyZXNzXCI6IG5ld0VtYWlsLFxuICAgICAgICAgICAgICBcImVtYWlscy4kLnZlcmlmaWVkXCI6IHZlcmlmaWVkLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICB9XG4gICAgICAgICk7XG4gICAgICAgIHVwZGF0ZWQgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdXBkYXRlZDtcbiAgfTtcbiAgY29uc3QgZGlkVXBkYXRlT3duRW1haWwgPSBhd2FpdCB1cGRhdGVkRW1haWwodXNlci5lbWFpbHMsIHVzZXIuX2lkKTtcblxuICAvLyBJbiB0aGUgb3RoZXIgdXBkYXRlcyBiZWxvdywgd2UgaGF2ZSB0byBkbyBhbm90aGVyIGNhbGwgdG9cbiAgLy8gY2hlY2tGb3JDYXNlSW5zZW5zaXRpdmVEdXBsaWNhdGVzIHRvIG1ha2Ugc3VyZSB0aGF0IG5vIGNvbmZsaWN0aW5nIHZhbHVlc1xuICAvLyB3ZXJlIGFkZGVkIHRvIHRoZSBkYXRhYmFzZSBpbiB0aGUgbWVhbnRpbWUuIFdlIGRvbid0IGhhdmUgdG8gZG8gdGhpcyBmb3JcbiAgLy8gdGhlIGNhc2Ugd2hlcmUgdGhlIHVzZXIgaXMgdXBkYXRpbmcgdGhlaXIgZW1haWwgYWRkcmVzcyB0byBvbmUgdGhhdCBpcyB0aGVcbiAgLy8gc2FtZSBhcyBiZWZvcmUsIGJ1dCBvbmx5IGRpZmZlcmVudCBiZWNhdXNlIG9mIGNhcGl0YWxpemF0aW9uLiBSZWFkIHRoZVxuICAvLyBiaWcgY29tbWVudCBhYm92ZSB0byB1bmRlcnN0YW5kIHdoeS5cblxuICBpZiAoZGlkVXBkYXRlT3duRW1haWwpIHtcbiAgICByZXR1cm47XG4gIH1cblxuICAvLyBQZXJmb3JtIGEgY2FzZSBpbnNlbnNpdGl2ZSBjaGVjayBmb3IgZHVwbGljYXRlcyBiZWZvcmUgdXBkYXRlXG4gIGF3YWl0IEFjY291bnRzLl9jaGVja0ZvckNhc2VJbnNlbnNpdGl2ZUR1cGxpY2F0ZXMoXG4gICAgXCJlbWFpbHMuYWRkcmVzc1wiLFxuICAgIFwiRW1haWxcIixcbiAgICBuZXdFbWFpbCxcbiAgICB1c2VyLl9pZFxuICApO1xuXG4gIGF3YWl0IE1ldGVvci51c2Vycy51cGRhdGVBc3luYyhcbiAgICB7XG4gICAgICBfaWQ6IHVzZXIuX2lkLFxuICAgIH0sXG4gICAge1xuICAgICAgJGFkZFRvU2V0OiB7XG4gICAgICAgIGVtYWlsczoge1xuICAgICAgICAgIGFkZHJlc3M6IG5ld0VtYWlsLFxuICAgICAgICAgIHZlcmlmaWVkOiB2ZXJpZmllZCxcbiAgICAgICAgfSxcbiAgICAgIH0sXG4gICAgfVxuICApO1xuXG4gIC8vIFBlcmZvcm0gYW5vdGhlciBjaGVjayBhZnRlciB1cGRhdGUsIGluIGNhc2UgYSBtYXRjaGluZyB1c2VyIGhhcyBiZWVuXG4gIC8vIGluc2VydGVkIGluIHRoZSBtZWFudGltZVxuICB0cnkge1xuICAgIGF3YWl0IEFjY291bnRzLl9jaGVja0ZvckNhc2VJbnNlbnNpdGl2ZUR1cGxpY2F0ZXMoXG4gICAgICBcImVtYWlscy5hZGRyZXNzXCIsXG4gICAgICBcIkVtYWlsXCIsXG4gICAgICBuZXdFbWFpbCxcbiAgICAgIHVzZXIuX2lkXG4gICAgKTtcbiAgfSBjYXRjaCAoZXgpIHtcbiAgICAvLyBVbmRvIHVwZGF0ZSBpZiB0aGUgY2hlY2sgZmFpbHNcbiAgICBhd2FpdCBNZXRlb3IudXNlcnMudXBkYXRlQXN5bmMoXG4gICAgICB7IF9pZDogdXNlci5faWQgfSxcbiAgICAgIHsgJHB1bGw6IHsgZW1haWxzOiB7IGFkZHJlc3M6IG5ld0VtYWlsIH0gfSB9XG4gICAgKTtcbiAgICB0aHJvdyBleDtcbiAgfVxufTtcblxuLyoqXG4gKiBAc3VtbWFyeSBSZW1vdmUgYW4gZW1haWwgYWRkcmVzcyBhc3luY2hyb25vdXNseSBmb3IgYSB1c2VyLiBVc2UgdGhpcyBpbnN0ZWFkIG9mIHVwZGF0aW5nXG4gKiB0aGUgZGF0YWJhc2UgZGlyZWN0bHkuXG4gKiBAbG9jdXMgU2VydmVyXG4gKiBAcGFyYW0ge1N0cmluZ30gdXNlcklkIFRoZSBJRCBvZiB0aGUgdXNlciB0byB1cGRhdGUuXG4gKiBAcGFyYW0ge1N0cmluZ30gZW1haWwgVGhlIGVtYWlsIGFkZHJlc3MgdG8gcmVtb3ZlLlxuICogQGltcG9ydEZyb21QYWNrYWdlIGFjY291bnRzLWJhc2VcbiAqL1xuQWNjb3VudHMucmVtb3ZlRW1haWwgPVxuICBhc3luYyAodXNlcklkLCBlbWFpbCkgPT4ge1xuICAgIGNoZWNrKHVzZXJJZCwgTWF0Y2guTm9uRW1wdHlTdHJpbmcpO1xuICAgIGNoZWNrKGVtYWlsLCBNYXRjaC5Ob25FbXB0eVN0cmluZyk7XG5cbiAgICBjb25zdCB1c2VyID0gYXdhaXQgZ2V0VXNlckJ5SWQodXNlcklkLCB7IGZpZWxkczogeyBfaWQ6IDEgfSB9KTtcbiAgICBpZiAoIXVzZXIpXG4gICAgICB0aHJvdyBuZXcgTWV0ZW9yLkVycm9yKDQwMywgXCJVc2VyIG5vdCBmb3VuZFwiKTtcblxuICAgIGF3YWl0IE1ldGVvci51c2Vycy51cGRhdGVBc3luYyh7IF9pZDogdXNlci5faWQgfSxcbiAgICAgIHsgJHB1bGw6IHsgZW1haWxzOiB7IGFkZHJlc3M6IGVtYWlsIH0gfSB9KTtcbiAgfVxuXG4vLy9cbi8vLyBDUkVBVElORyBVU0VSU1xuLy8vXG5cbi8vIFNoYXJlZCBjcmVhdGVVc2VyIGZ1bmN0aW9uIGNhbGxlZCBmcm9tIHRoZSBjcmVhdGVVc2VyIG1ldGhvZCwgYm90aFxuLy8gaWYgb3JpZ2luYXRlcyBpbiBjbGllbnQgb3Igc2VydmVyIGNvZGUuIENhbGxzIHVzZXIgcHJvdmlkZWQgaG9va3MsXG4vLyBkb2VzIHRoZSBhY3R1YWwgdXNlciBpbnNlcnRpb24uXG4vL1xuLy8gcmV0dXJucyB0aGUgdXNlciBpZFxuY29uc3QgY3JlYXRlVXNlciA9XG4gIGFzeW5jIG9wdGlvbnMgPT4ge1xuICAgIC8vIFVua25vd24ga2V5cyBhbGxvd2VkLCBiZWNhdXNlIGEgb25DcmVhdGVVc2VySG9vayBjYW4gdGFrZSBhcmJpdHJhcnlcbiAgICAvLyBvcHRpb25zLlxuICAgIGNoZWNrKG9wdGlvbnMsIE1hdGNoLk9iamVjdEluY2x1ZGluZyh7XG4gICAgICB1c2VybmFtZTogTWF0Y2guT3B0aW9uYWwoU3RyaW5nKSxcbiAgICAgIGVtYWlsOiBNYXRjaC5PcHRpb25hbChTdHJpbmcpLFxuICAgICAgcGFzc3dvcmQ6IE1hdGNoLk9wdGlvbmFsKHBhc3N3b3JkVmFsaWRhdG9yKVxuICAgIH0pKTtcblxuICAgIGNvbnN0IHsgdXNlcm5hbWUsIGVtYWlsLCBwYXNzd29yZCB9ID0gb3B0aW9ucztcbiAgICBpZiAoIXVzZXJuYW1lICYmICFlbWFpbClcbiAgICAgIHRocm93IG5ldyBNZXRlb3IuRXJyb3IoNDAwLCBcIk5lZWQgdG8gc2V0IGEgdXNlcm5hbWUgb3IgZW1haWxcIik7XG5cbiAgICBjb25zdCB1c2VyID0geyBzZXJ2aWNlczoge30gfTtcbiAgICBpZiAocGFzc3dvcmQpIHtcbiAgICAgIGNvbnN0IGhhc2hlZCA9IGF3YWl0IGhhc2hQYXNzd29yZChwYXNzd29yZCk7XG4gICAgICBjb25zdCBhcmdvbjJFbmFibGVkID0gQWNjb3VudHMuX2FyZ29uMkVuYWJsZWQoKTtcbiAgICAgIGlmIChhcmdvbjJFbmFibGVkID09PSBmYWxzZSkge1xuICAgICAgICB1c2VyLnNlcnZpY2VzLnBhc3N3b3JkID0geyBiY3J5cHQ6IGhhc2hlZCB9O1xuICAgICAgfVxuICAgICAgZWxzZSB7XG4gICAgICAgIHVzZXIuc2VydmljZXMucGFzc3dvcmQgPSB7IGFyZ29uMjogaGFzaGVkIH07XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIGF3YWl0IEFjY291bnRzLl9jcmVhdGVVc2VyQ2hlY2tpbmdEdXBsaWNhdGVzKHsgdXNlciwgZW1haWwsIHVzZXJuYW1lLCBvcHRpb25zIH0pO1xuICB9O1xuXG4vLyBtZXRob2QgZm9yIGNyZWF0ZSB1c2VyLiBSZXF1ZXN0cyBjb21lIGZyb20gdGhlIGNsaWVudC5cbk1ldGVvci5tZXRob2RzKFxuICB7XG4gICAgY3JlYXRlVXNlcjogYXN5bmMgZnVuY3Rpb24gKC4uLmFyZ3MpIHtcbiAgICAgIGNvbnN0IG9wdGlvbnMgPSBhcmdzWzBdO1xuICAgICAgcmV0dXJuIGF3YWl0IEFjY291bnRzLl9sb2dpbk1ldGhvZChcbiAgICAgICAgdGhpcyxcbiAgICAgICAgXCJjcmVhdGVVc2VyXCIsXG4gICAgICAgIGFyZ3MsXG4gICAgICAgIFwicGFzc3dvcmRcIixcbiAgICAgICAgYXN5bmMgKCkgPT4ge1xuICAgICAgICAgIC8vIGNyZWF0ZVVzZXIoKSBhYm92ZSBkb2VzIG1vcmUgY2hlY2tpbmcuXG4gICAgICAgICAgY2hlY2sob3B0aW9ucywgT2JqZWN0KTtcbiAgICAgICAgICBpZiAoQWNjb3VudHMuX29wdGlvbnMuZm9yYmlkQ2xpZW50QWNjb3VudENyZWF0aW9uKVxuICAgICAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICAgICAgZXJyb3I6IG5ldyBNZXRlb3IuRXJyb3IoNDAzLCBcIlNpZ251cHMgZm9yYmlkZGVuXCIpXG4gICAgICAgICAgICB9O1xuXG4gICAgICAgICAgY29uc3QgdXNlcklkID0gYXdhaXQgQWNjb3VudHMuY3JlYXRlVXNlclZlcmlmeWluZ0VtYWlsKG9wdGlvbnMpO1xuXG4gICAgICAgICAgLy8gY2xpZW50IGdldHMgbG9nZ2VkIGluIGFzIHRoZSBuZXcgdXNlciBhZnRlcndhcmRzLlxuICAgICAgICAgIHJldHVybiB7IHVzZXJJZDogdXNlcklkIH07XG4gICAgICAgIH1cbiAgICAgICk7XG4gICAgfVxuICB9KTtcblxuLyoqXG4gKiBAc3VtbWFyeSBDcmVhdGVzIGFuIHVzZXIgYXN5bmNocm9ub3VzbHkgYW5kIHNlbmRzIGFuIGVtYWlsIGlmIGBvcHRpb25zLmVtYWlsYCBpcyBpbmZvcm1lZC5cbiAqIFRoZW4gaWYgdGhlIGBzZW5kVmVyaWZpY2F0aW9uRW1haWxgIG9wdGlvbiBmcm9tIHRoZSBgQWNjb3VudHNgIHBhY2thZ2UgaXNcbiAqIGVuYWJsZWQsIHlvdSdsbCBzZW5kIGEgdmVyaWZpY2F0aW9uIGVtYWlsIGlmIGBvcHRpb25zLnBhc3N3b3JkYCBpcyBpbmZvcm1lZCxcbiAqIG90aGVyd2lzZSB5b3UnbGwgc2VuZCBhbiBlbnJvbGxtZW50IGVtYWlsLlxuICogQGxvY3VzIFNlcnZlclxuICogQHBhcmFtIHtPYmplY3R9IG9wdGlvbnMgVGhlIG9wdGlvbnMgb2JqZWN0IHRvIGJlIHBhc3NlZCBkb3duIHdoZW4gY3JlYXRpbmdcbiAqIHRoZSB1c2VyXG4gKiBAcGFyYW0ge1N0cmluZ30gb3B0aW9ucy51c2VybmFtZSBBIHVuaXF1ZSBuYW1lIGZvciB0aGlzIHVzZXIuXG4gKiBAcGFyYW0ge1N0cmluZ30gb3B0aW9ucy5lbWFpbCBUaGUgdXNlcidzIGVtYWlsIGFkZHJlc3MuXG4gKiBAcGFyYW0ge1N0cmluZ30gb3B0aW9ucy5wYXNzd29yZCBUaGUgdXNlcidzIHBhc3N3b3JkLiBUaGlzIGlzIF9fbm90X18gc2VudCBpbiBwbGFpbiB0ZXh0IG92ZXIgdGhlIHdpcmUuXG4gKiBAcGFyYW0ge09iamVjdH0gb3B0aW9ucy5wcm9maWxlIFRoZSB1c2VyJ3MgcHJvZmlsZSwgdHlwaWNhbGx5IGluY2x1ZGluZyB0aGUgYG5hbWVgIGZpZWxkLlxuICogQGltcG9ydEZyb21QYWNrYWdlIGFjY291bnRzLWJhc2VcbiAqICovXG5BY2NvdW50cy5jcmVhdGVVc2VyVmVyaWZ5aW5nRW1haWwgPVxuICBhc3luYyAob3B0aW9ucykgPT4ge1xuICAgIG9wdGlvbnMgPSB7IC4uLm9wdGlvbnMgfTtcbiAgICAvLyBDcmVhdGUgdXNlci4gcmVzdWx0IGNvbnRhaW5zIGlkIGFuZCB0b2tlbi5cbiAgICBjb25zdCB1c2VySWQgPSBhd2FpdCBjcmVhdGVVc2VyKG9wdGlvbnMpO1xuICAgIC8vIHNhZmV0eSBiZWx0LiBjcmVhdGVVc2VyIGlzIHN1cHBvc2VkIHRvIHRocm93IG9uIGVycm9yLiBzZW5kIDUwMCBlcnJvclxuICAgIC8vIGluc3RlYWQgb2Ygc2VuZGluZyBhIHZlcmlmaWNhdGlvbiBlbWFpbCB3aXRoIGVtcHR5IHVzZXJpZC5cbiAgICBpZiAoIXVzZXJJZClcbiAgICAgIHRocm93IG5ldyBFcnJvcihcImNyZWF0ZVVzZXIgZmFpbGVkIHRvIGluc2VydCBuZXcgdXNlclwiKTtcblxuICAgIC8vIElmIGBBY2NvdW50cy5fb3B0aW9ucy5zZW5kVmVyaWZpY2F0aW9uRW1haWxgIGlzIHNldCwgcmVnaXN0ZXJcbiAgICAvLyBhIHRva2VuIHRvIHZlcmlmeSB0aGUgdXNlcidzIHByaW1hcnkgZW1haWwsIGFuZCBzZW5kIGl0IHRvXG4gICAgLy8gdGhhdCBhZGRyZXNzLlxuICAgIGlmIChvcHRpb25zLmVtYWlsICYmIEFjY291bnRzLl9vcHRpb25zLnNlbmRWZXJpZmljYXRpb25FbWFpbCkge1xuICAgICAgaWYgKG9wdGlvbnMucGFzc3dvcmQpIHtcbiAgICAgICAgYXdhaXQgQWNjb3VudHMuc2VuZFZlcmlmaWNhdGlvbkVtYWlsKHVzZXJJZCwgb3B0aW9ucy5lbWFpbCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhd2FpdCBBY2NvdW50cy5zZW5kRW5yb2xsbWVudEVtYWlsKHVzZXJJZCwgb3B0aW9ucy5lbWFpbCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHVzZXJJZDtcbiAgfTtcblxuLy8gQ3JlYXRlIHVzZXIgZGlyZWN0bHkgb24gdGhlIHNlcnZlci5cbi8vXG4vLyBVbmxpa2UgdGhlIGNsaWVudCB2ZXJzaW9uLCB0aGlzIGRvZXMgbm90IGxvZyB5b3UgaW4gYXMgdGhpcyB1c2VyXG4vLyBhZnRlciBjcmVhdGlvbi5cbi8vXG4vLyByZXR1cm5zIFByb21pc2U8dXNlcklkPiBvciB0aHJvd3MgYW4gZXJyb3IgaWYgaXQgY2FuJ3QgY3JlYXRlXG4vL1xuLy8gWFhYIGFkZCBhbm90aGVyIGFyZ3VtZW50IChcInNlcnZlciBvcHRpb25zXCIpIHRoYXQgZ2V0cyBzZW50IHRvIG9uQ3JlYXRlVXNlcixcbi8vIHdoaWNoIGlzIGFsd2F5cyBlbXB0eSB3aGVuIGNhbGxlZCBmcm9tIHRoZSBjcmVhdGVVc2VyIG1ldGhvZD8gZWcsIFwiYWRtaW46XG4vLyB0cnVlXCIsIHdoaWNoIHdlIHdhbnQgdG8gcHJldmVudCB0aGUgY2xpZW50IGZyb20gc2V0dGluZywgYnV0IHdoaWNoIGEgY3VzdG9tXG4vLyBtZXRob2QgY2FsbGluZyBBY2NvdW50cy5jcmVhdGVVc2VyIGNvdWxkIHNldD9cbi8vXG5cbkFjY291bnRzLmNyZWF0ZVVzZXJBc3luYyA9IGNyZWF0ZVVzZXJcblxuLy8gQ3JlYXRlIHVzZXIgZGlyZWN0bHkgb24gdGhlIHNlcnZlci5cbi8vXG4vLyBVbmxpa2UgdGhlIGNsaWVudCB2ZXJzaW9uLCB0aGlzIGRvZXMgbm90IGxvZyB5b3UgaW4gYXMgdGhpcyB1c2VyXG4vLyBhZnRlciBjcmVhdGlvbi5cbi8vXG4vLyByZXR1cm5zIHVzZXJJZCBvciB0aHJvd3MgYW4gZXJyb3IgaWYgaXQgY2FuJ3QgY3JlYXRlXG4vL1xuLy8gWFhYIGFkZCBhbm90aGVyIGFyZ3VtZW50IChcInNlcnZlciBvcHRpb25zXCIpIHRoYXQgZ2V0cyBzZW50IHRvIG9uQ3JlYXRlVXNlcixcbi8vIHdoaWNoIGlzIGFsd2F5cyBlbXB0eSB3aGVuIGNhbGxlZCBmcm9tIHRoZSBjcmVhdGVVc2VyIG1ldGhvZD8gZWcsIFwiYWRtaW46XG4vLyB0cnVlXCIsIHdoaWNoIHdlIHdhbnQgdG8gcHJldmVudCB0aGUgY2xpZW50IGZyb20gc2V0dGluZywgYnV0IHdoaWNoIGEgY3VzdG9tXG4vLyBtZXRob2QgY2FsbGluZyBBY2NvdW50cy5jcmVhdGVVc2VyIGNvdWxkIHNldD9cbi8vXG5cbkFjY291bnRzLmNyZWF0ZVVzZXIgPSBBY2NvdW50cy5jcmVhdGVVc2VyQXN5bmM7XG5cbi8vL1xuLy8vIFBBU1NXT1JELVNQRUNJRklDIElOREVYRVMgT04gVVNFUlNcbi8vL1xuYXdhaXQgTWV0ZW9yLnVzZXJzLmNyZWF0ZUluZGV4QXN5bmMoJ3NlcnZpY2VzLmVtYWlsLnZlcmlmaWNhdGlvblRva2Vucy50b2tlbicsXG4gIHsgdW5pcXVlOiB0cnVlLCBzcGFyc2U6IHRydWUgfSk7XG5hd2FpdCBNZXRlb3IudXNlcnMuY3JlYXRlSW5kZXhBc3luYygnc2VydmljZXMucGFzc3dvcmQucmVzZXQudG9rZW4nLFxuICB7IHVuaXF1ZTogdHJ1ZSwgc3BhcnNlOiB0cnVlIH0pO1xuYXdhaXQgTWV0ZW9yLnVzZXJzLmNyZWF0ZUluZGV4QXN5bmMoJ3NlcnZpY2VzLnBhc3N3b3JkLmVucm9sbC50b2tlbicsXG4gIHsgdW5pcXVlOiB0cnVlLCBzcGFyc2U6IHRydWUgfSk7XG4iXX0=
