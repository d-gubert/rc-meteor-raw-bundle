Package["core-runtime"].queue("rate-limit",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var Random = Package.random.Random;
var ECMAScript = Package.ecmascript.ECMAScript;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

/* Package-scope variables */
var RateLimiter;

var require = meteorInstall({"node_modules":{"meteor":{"rate-limit":{"rate-limit.js":function module(require,exports,module){

//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                  //
// packages/rate-limit/rate-limit.js                                                                                //
//                                                                                                                  //
//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                    //
module.export({RateLimiter:()=>RateLimiter});let Meteor;module.link('meteor/meteor',{Meteor(v){Meteor=v}},0);let Random;module.link('meteor/random',{Random(v){Random=v}},1);

// Default time interval (in milliseconds) to reset rate limit counters
const DEFAULT_INTERVAL_TIME_IN_MILLISECONDS = 1000;
// Default number of events allowed per time interval
const DEFAULT_REQUESTS_PER_INTERVAL = 10;
const hasOwn = Object.prototype.hasOwnProperty;
// A rule is defined by an options object that contains two fields,
// `numRequestsAllowed` which is the number of events allowed per interval, and
// an `intervalTime` which is the amount of time in milliseconds before the
// rate limit restarts its internal counters, and by a matchers object. A
// matchers object is a POJO that contains a set of keys with values that
// define the entire set of inputs that match for each key. The values can
// either be null (optional), a primitive or a function that returns a boolean
// of whether the provided input's value matches for this key.
//
// Rules are uniquely assigned an `id` and they store a dictionary of counters,
// which are records used to keep track of inputs that match the rule. If a
// counter reaches the `numRequestsAllowed` within a given `intervalTime`, a
// rate limit is reached and future inputs that map to that counter will
// result in errors being returned to the client.
class Rule {
    // Determine if this rule applies to the given input by comparing all
    // rule.matchers. If the match fails, search short circuits instead of
    // iterating through all matchers.
    match(input) {
        return Object.entries(this._matchers).every(([key, matcher])=>{
            if (matcher !== null) {
                if (!hasOwn.call(input, key)) {
                    return false;
                } else if (typeof matcher === 'function') {
                    if (!matcher(input[key])) {
                        return false;
                    }
                } else if (matcher !== input[key]) {
                    return false;
                }
            }
            return true;
        });
    }
    // Generates unique key string for provided input by concatenating all the
    // keys in the matcher with the corresponding values in the input.
    // Only called if rule matches input.
    _generateKeyString(input) {
        return Object.entries(this._matchers).filter(([key])=>this._matchers[key] !== null).reduce((returnString, [key, matcher])=>{
            if (typeof matcher === 'function') {
                if (matcher(input[key])) {
                    returnString += key + input[key];
                }
            } else {
                returnString += key + input[key];
            }
            return returnString;
        }, '');
    }
    // Applies the provided input and returns the key string, time since counters
    // were last reset and time to next reset.
    apply(input) {
        const key = this._generateKeyString(input);
        const timeSinceLastReset = new Date().getTime() - this._lastResetTime;
        const timeToNextReset = this.options.intervalTime - timeSinceLastReset;
        return {
            key,
            timeSinceLastReset,
            timeToNextReset
        };
    }
    // Reset counter dictionary for this specific rule. Called once the
    // timeSinceLastReset has exceeded the intervalTime. _lastResetTime is
    // set to be the current time in milliseconds.
    resetCounter() {
        // Delete the old counters dictionary to allow for garbage collection
        this.counters = {};
        this._lastResetTime = new Date().getTime();
    }
    _executeCallback(reply, ruleInput) {
        try {
            if (this.options.callback) {
                this.options.callback(reply, ruleInput);
            }
        } catch (e) {
            // Do not throw error here
            console.error(e);
        }
    }
    constructor(options, matchers){
        this.id = Random.id();
        this.options = options;
        this._matchers = matchers;
        this._lastResetTime = new Date().getTime();
        // Dictionary of input keys to counters
        this.counters = {};
    }
}
class RateLimiter {
    /**
  * Checks if this input has exceeded any rate limits.
  * @param  {object} input dictionary containing key-value pairs of attributes
  * that match to rules
  * @return {object} Returns object of following structure
  * { 'allowed': boolean - is this input allowed
  *   'timeToReset': integer | Infinity - returns time until counters are reset
  *                   in milliseconds
  *   'numInvocationsLeft': integer | Infinity - returns number of calls left
  *   before limit is reached
  * }
  * If multiple rules match, the least number of invocations left is returned.
  * If the rate limit has been reached, the longest timeToReset is returned.
  */ check(input) {
        const reply = {
            allowed: true,
            timeToReset: 0,
            numInvocationsLeft: Infinity
        };
        const matchedRules = this._findAllMatchingRules(input);
        matchedRules.forEach((rule)=>{
            const ruleResult = rule.apply(input);
            let numInvocations = rule.counters[ruleResult.key];
            if (ruleResult.timeToNextReset < 0) {
                // Reset all the counters since the rule has reset
                rule.resetCounter();
                ruleResult.timeSinceLastReset = new Date().getTime() - rule._lastResetTime;
                ruleResult.timeToNextReset = rule.options.intervalTime;
                numInvocations = 0;
            }
            if (numInvocations > rule.options.numRequestsAllowed) {
                // Only update timeToReset if the new time would be longer than the
                // previously set time. This is to ensure that if this input triggers
                // multiple rules, we return the longest period of time until they can
                // successfully make another call
                if (reply.timeToReset < ruleResult.timeToNextReset) {
                    reply.timeToReset = ruleResult.timeToNextReset;
                }
                reply.allowed = false;
                reply.numInvocationsLeft = 0;
                reply.ruleId = rule.id;
                rule._executeCallback(reply, input);
            } else {
                // If this is an allowed attempt and we haven't failed on any of the
                // other rules that match, update the reply field.
                if (rule.options.numRequestsAllowed - numInvocations < reply.numInvocationsLeft && reply.allowed) {
                    reply.timeToReset = ruleResult.timeToNextReset;
                    reply.numInvocationsLeft = rule.options.numRequestsAllowed - numInvocations;
                }
                reply.ruleId = rule.id;
                rule._executeCallback(reply, input);
            }
        });
        return reply;
    }
    /**
  * Adds a rule to dictionary of rules that are checked against on every call.
  * Only inputs that pass all of the rules will be allowed. Returns unique rule
  * id that can be passed to `removeRule`.
  * @param {object} rule    Input dictionary defining certain attributes and
  * rules associated with them.
  * Each attribute's value can either be a value, a function or null. All
  * functions must return a boolean of whether the input is matched by that
  * attribute's rule or not
  * @param {integer} numRequestsAllowed Optional. Number of events allowed per
  * interval. Default = 10.
  * @param {integer} intervalTime Optional. Number of milliseconds before
  * rule's counters are reset. Default = 1000.
  * @param {function} callback Optional. Function to be called after a
  * rule is executed. Two objects will be passed to this function.
  * The first one is the result of RateLimiter.prototype.check
  * The second is the input object of the rule, it has the following structure:
  * {
  *   'type': string - either 'method' or 'subscription'
  *   'name': string - the name of the method or subscription being called
  *   'userId': string - the user ID attempting the method or subscription
  *   'connectionId': string - a string representing the user's DDP connection
  *   'clientAddress': string - the IP address of the user
  * }
  * @return {string} Returns unique rule id
  */ addRule(rule, numRequestsAllowed, intervalTime, callback) {
        const options = {
            numRequestsAllowed: numRequestsAllowed || DEFAULT_REQUESTS_PER_INTERVAL,
            intervalTime: intervalTime || DEFAULT_INTERVAL_TIME_IN_MILLISECONDS,
            callback: callback && Meteor.bindEnvironment(callback)
        };
        const newRule = new Rule(options, rule);
        this.rules[newRule.id] = newRule;
        return newRule.id;
    }
    /**
  * Increment counters in every rule that match to this input
  * @param  {object} input Dictionary object containing attributes that may
  * match to rules
  */ increment(input) {
        // Only increment rule counters that match this input
        const matchedRules = this._findAllMatchingRules(input);
        matchedRules.forEach((rule)=>{
            const ruleResult = rule.apply(input);
            if (ruleResult.timeSinceLastReset > rule.options.intervalTime) {
                // Reset all the counters since the rule has reset
                rule.resetCounter();
            }
            // Check whether the key exists, incrementing it if so or otherwise
            // adding the key and setting its value to 1
            if (hasOwn.call(rule.counters, ruleResult.key)) {
                rule.counters[ruleResult.key]++;
            } else {
                rule.counters[ruleResult.key] = 1;
            }
        });
    }
    // Returns an array of all rules that apply to provided input
    _findAllMatchingRules(input) {
        return Object.values(this.rules).filter((rule)=>rule.match(input));
    }
    /**
   * Provides a mechanism to remove rules from the rate limiter. Returns boolean
   * about success.
   * @param  {string} id Rule id returned from #addRule
   * @return {boolean} Returns true if rule was found and deleted, else false.
   */ removeRule(id) {
        if (this.rules[id]) {
            delete this.rules[id];
            return true;
        }
        return false;
    }
    // Initialize rules to be an empty dictionary.
    constructor(){
        // Dictionary of all rules associated with this RateLimiter, keyed by their
        // id. Each rule object stores the rule pattern, number of events allowed,
        // last reset time and the rule reset interval in milliseconds.
        this.rules = {};
    }
}


//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}}}}},{
  "extensions": [
    ".js",
    ".json"
  ]
});


/* Exports */
return {
  export: function () { return {
      RateLimiter: RateLimiter
    };},
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/rate-limit/rate-limit.js"
  ],
  mainModulePath: "/node_modules/meteor/rate-limit/rate-limit.js"
}});

//# sourceURL=meteor://💻app/packages/rate-limit.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvcmF0ZS1saW1pdC9yYXRlLWxpbWl0LmpzIl0sIm5hbWVzIjpbIk1ldGVvciIsIkRFRkFVTFRfSU5URVJWQUxfVElNRV9JTl9NSUxMSVNFQ09ORFMiLCJERUZBVUxUX1JFUVVFU1RTX1BFUl9JTlRFUlZBTCIsImhhc093biIsIk9iamVjdCIsInByb3RvdHlwZSIsImhhc093blByb3BlcnR5IiwiUnVsZSIsIm1hdGNoIiwiaW5wdXQiLCJlbnRyaWVzIiwiX21hdGNoZXJzIiwiZXZlcnkiLCJrZXkiLCJtYXRjaGVyIiwiY2FsbCIsIl9nZW5lcmF0ZUtleVN0cmluZyIsImZpbHRlciIsInJlZHVjZSIsInJldHVyblN0cmluZyIsImFwcGx5IiwidGltZVNpbmNlTGFzdFJlc2V0IiwiRGF0ZSIsImdldFRpbWUiLCJfbGFzdFJlc2V0VGltZSIsInRpbWVUb05leHRSZXNldCIsIm9wdGlvbnMiLCJpbnRlcnZhbFRpbWUiLCJyZXNldENvdW50ZXIiLCJjb3VudGVycyIsIl9leGVjdXRlQ2FsbGJhY2siLCJyZXBseSIsInJ1bGVJbnB1dCIsImNhbGxiYWNrIiwiZSIsImNvbnNvbGUiLCJlcnJvciIsIm1hdGNoZXJzIiwiaWQiLCJSYW5kb20iLCJSYXRlTGltaXRlciIsImNoZWNrIiwiYWxsb3dlZCIsInRpbWVUb1Jlc2V0IiwibnVtSW52b2NhdGlvbnNMZWZ0IiwiSW5maW5pdHkiLCJtYXRjaGVkUnVsZXMiLCJfZmluZEFsbE1hdGNoaW5nUnVsZXMiLCJmb3JFYWNoIiwicnVsZSIsInJ1bGVSZXN1bHQiLCJudW1JbnZvY2F0aW9ucyIsIm51bVJlcXVlc3RzQWxsb3dlZCIsInJ1bGVJZCIsImFkZFJ1bGUiLCJiaW5kRW52aXJvbm1lbnQiLCJuZXdSdWxlIiwicnVsZXMiLCJpbmNyZW1lbnQiLCJ2YWx1ZXMiLCJyZW1vdmVSdWxlIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSxTQUFTQSxNQUFNLFFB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QUt2QixPQUFPLENBQUNDLFlBQVksRUFBRTtnQkFDN0Qsa0RBQWtEO2dCQUNsRHNCLEtBQUtyQixZQUFZO1lBQ25CO1lBRUEsbUVBQW1FO1lBQ25FLDRDQUE0QztZQUM1QyxJQUFJekIsT0FBT1ksSUFBSSxDQUFDa0MsS0FBS3BCLFFBQVEsRUFBRXFCLFdBQVdyQyxHQUFHLEdBQUc7Z0JBQzlDb0MsS0FBS3BCLFFBQVEsQ0FBQ3FCLFdBQVdyQyxHQUFHLENBQUM7WUFDL0IsT0FBTztnQkFDTG9DLEtBQUtwQixRQUFRLENBQUNxQixXQUFXckMsR0FBRyxDQUFDLEdBQUc7WUFDbEM7UUFDRjtJQUNGO0lBRUEsNkRBQTZEO0lBQzdEa0Msc0JBQXNCdEMsS0FBSyxFQUFFO1FBQzNCLE9BQU9MLE9BQU91RCxNQUFNLENBQUMsSUFBSSxDQUFDRixLQUFLLEVBQUV4QyxNQUFNLENBQUNnQyxRQUFRQSxLQUFLekMsS0FBSyxDQUFDQztJQUM3RDtJQUVBOzs7OztHQUtDLEdBQ0RtRCxXQUFXdEIsRUFBRSxFQUFFO1FBQ2IsSUFBSSxJQUFJLENBQUNtQixLQUFLLENBQUNuQixHQUFHLEVBQUU7WUFDbEIsT0FBTyxJQUFJLENBQUNtQixLQUFLLENBQUNuQixHQUFHO1lBQ3JCLE9BQU87UUFDVDtRQUNBLE9BQU87SUFDVDtJQXpKQSw4Q0FBOEM7SUFDOUMsYUFBYztRQUNaLDJFQUEyRTtRQUMzRSwwRUFBMEU7UUFDMUUsK0RBQStEO1FBRS9ELElBQUksQ0FBQ21CLEtBQUssR0FBRyxDQUFDO0lBQ2hCO0FBbUpGO0FBRXVCIiwiZmlsZSI6Ii9wYWNrYWdlcy9yYXRlLWxpbWl0LmpzIiwic291cmNlc0NvbnRlbnQiOlsiaW1wb3J0IHsgTWV0ZW9yIH0gZnJvbSAnbWV0ZW9yL21ldGVvcic7XG5pbXBvcnQgeyBSYW5kb20gfSBmcm9tICdtZXRlb3IvcmFuZG9tJztcblxuLy8gRGVmYXVsdCB0aW1lIGludGVydmFsIChpbiBtaWxsaXNlY29uZHMpIHRvIHJlc2V0IHJhdGUgbGltaXQgY291bnRlcnNcbmNvbnN0IERFRkFVTFRfSU5URVJWQUxfVElNRV9JTl9NSUxMSVNFQ09ORFMgPSAxMDAwO1xuLy8gRGVmYXVsdCBudW1iZXIgb2YgZXZlbnRzIGFsbG93ZWQgcGVyIHRpbWUgaW50ZXJ2YWxcbmNvbnN0IERFRkFVTFRfUkVRVUVTVFNfUEVSX0lOVEVSVkFMID0gMTA7XG5cbmNvbnN0IGhhc093biA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHk7XG5cbi8vIEEgcnVsZSBpcyBkZWZpbmVkIGJ5IGFuIG9wdGlvbnMgb2JqZWN0IHRoYXQgY29udGFpbnMgdHdvIGZpZWxkcyxcbi8vIGBudW1SZXF1ZXN0c0FsbG93ZWRgIHdoaWNoIGlzIHRoZSBudW1iZXIgb2YgZXZlbnRzIGFsbG93ZWQgcGVyIGludGVydmFsLCBhbmRcbi8vIGFuIGBpbnRlcnZhbFRpbWVgIHdoaWNoIGlzIHRoZSBhbW91bnQgb2YgdGltZSBpbiBtaWxsaXNlY29uZHMgYmVmb3JlIHRoZVxuLy8gcmF0ZSBsaW1pdCByZXN0YXJ0cyBpdHMgaW50ZXJuYWwgY291bnRlcnMsIGFuZCBieSBhIG1hdGNoZXJzIG9iamVjdC4gQVxuLy8gbWF0Y2hlcnMgb2JqZWN0IGlzIGEgUE9KTyB0aGF0IGNvbnRhaW5zIGEgc2V0IG9mIGtleXMgd2l0aCB2YWx1ZXMgdGhhdFxuLy8gZGVmaW5lIHRoZSBlbnRpcmUgc2V0IG9mIGlucHV0cyB0aGF0IG1hdGNoIGZvciBlYWNoIGtleS4gVGhlIHZhbHVlcyBjYW5cbi8vIGVpdGhlciBiZSBudWxsIChvcHRpb25hbCksIGEgcHJpbWl0aXZlIG9yIGEgZnVuY3Rpb24gdGhhdCByZXR1cm5zIGEgYm9vbGVhblxuLy8gb2Ygd2hldGhlciB0aGUgcHJvdmlkZWQgaW5wdXQncyB2YWx1ZSBtYXRjaGVzIGZvciB0aGlzIGtleS5cbi8vXG4vLyBSdWxlcyBhcmUgdW5pcXVlbHkgYXNzaWduZWQgYW4gYGlkYCBhbmQgdGhleSBzdG9yZSBhIGRpY3Rpb25hcnkgb2YgY291bnRlcnMsXG4vLyB3aGljaCBhcmUgcmVjb3JkcyB1c2VkIHRvIGtlZXAgdHJhY2sgb2YgaW5wdXRzIHRoYXQgbWF0Y2ggdGhlIHJ1bGUuIElmIGFcbi8vIGNvdW50ZXIgcmVhY2hlcyB0aGUgYG51bVJlcXVlc3RzQWxsb3dlZGAgd2l0aGluIGEgZ2l2ZW4gYGludGVydmFsVGltZWAsIGFcbi8vIHJhdGUgbGltaXQgaXMgcmVhY2hlZCBhbmQgZnV0dXJlIGlucHV0cyB0aGF0IG1hcCB0byB0aGF0IGNvdW50ZXIgd2lsbFxuLy8gcmVzdWx0IGluIGVycm9ycyBiZWluZyByZXR1cm5lZCB0byB0aGUgY2xpZW50LlxuY2xhc3MgUnVsZSB7XG4gIGNvbnN0cnVjdG9yKG9wdGlvbnMsIG1hdGNoZXJzKSB7XG4gICAgdGhpcy5pZCA9IFJhbmRvbS5pZCgpO1xuXG4gICAgdGhpcy5vcHRpb25zID0gb3B0aW9ucztcblxuICAgIHRoaXMuX21hdGNoZXJzID0gbWF0Y2hlcnM7XG5cbiAgICB0aGlzLl9sYXN0UmVzZXRUaW1lID0gbmV3IERhdGUoKS5nZXRUaW1lKCk7XG5cbiAgICAvLyBEaWN0aW9uYXJ5IG9mIGlucHV0IGtleXMgdG8gY291bnRlcnNcbiAgICB0aGlzLmNvdW50ZXJzID0ge307XG4gIH1cbiAgLy8gRGV0ZXJtaW5lIGlmIHRoaXMgcnVsZSBhcHBsaWVzIHRvIHRoZSBnaXZlbiBpbnB1dCBieSBjb21wYXJpbmcgYWxsXG4gIC8vIHJ1bGUubWF0Y2hlcnMuIElmIHRoZSBtYXRjaCBmYWlscywgc2VhcmNoIHNob3J0IGNpcmN1aXRzIGluc3RlYWQgb2ZcbiAgLy8gaXRlcmF0aW5nIHRocm91Z2ggYWxsIG1hdGNoZXJzLlxuICBtYXRjaChpbnB1dCkge1xuICAgIHJldHVybiBPYmplY3RcbiAgICAgIC5lbnRyaWVzKHRoaXMuX21hdGNoZXJzKVxuICAgICAgLmV2ZXJ5KChba2V5LCBtYXRjaGVyXSkgPT4ge1xuICAgICAgICBpZiAobWF0Y2hlciAhPT0gbnVsbCkge1xuICAgICAgICAgIGlmICghaGFzT3duLmNhbGwoaW5wdXQsIGtleSkpIHtcbiAgICAgICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHR5cGVvZiBtYXRjaGVyID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgICBpZiAoIShtYXRjaGVyKGlucHV0W2tleV0pKSkge1xuICAgICAgICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBlbHNlIGlmIChtYXRjaGVyICE9PSBpbnB1dFtrZXldKSB7XG4gICAgICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgfSk7XG4gIH1cblxuICAvLyBHZW5lcmF0ZXMgdW5pcXVlIGtleSBzdHJpbmcgZm9yIHByb3ZpZGVkIGlucHV0IGJ5IGNvbmNhdGVuYXRpbmcgYWxsIHRoZVxuICAvLyBrZXlzIGluIHRoZSBtYXRjaGVyIHdpdGggdGhlIGNvcnJlc3BvbmRpbmcgdmFsdWVzIGluIHRoZSBpbnB1dC5cbiAgLy8gT25seSBjYWxsZWQgaWYgcnVsZSBtYXRjaGVzIGlucHV0LlxuICBfZ2VuZXJhdGVLZXlTdHJpbmcoaW5wdXQpIHtcbiAgICByZXR1cm4gT2JqZWN0LmVudHJpZXModGhpcy5fbWF0Y2hlcnMpXG4gICAgICAuZmlsdGVyKChba2V5XSkgPT4gdGhpcy5fbWF0Y2hlcnNba2V5XSAhPT0gbnVsbClcbiAgICAgIC5yZWR1Y2UoKHJldHVyblN0cmluZywgW2tleSwgbWF0Y2hlcl0pID0+IHtcbiAgICAgICAgaWYgKHR5cGVvZiBtYXRjaGVyID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgaWYgKG1hdGNoZXIoaW5wdXRba2V5XSkpIHtcbiAgICAgICAgICAgIHJldHVyblN0cmluZyArPSBrZXkgKyBpbnB1dFtrZXldO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm5TdHJpbmcgKz0ga2V5ICsgaW5wdXRba2V5XTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gcmV0dXJuU3RyaW5nO1xuICAgICAgfSwgJycpO1xuICB9XG5cbiAgLy8gQXBwbGllcyB0aGUgcHJvdmlkZWQgaW5wdXQgYW5kIHJldHVybnMgdGhlIGtleSBzdHJpbmcsIHRpbWUgc2luY2UgY291bnRlcnNcbiAgLy8gd2VyZSBsYXN0IHJlc2V0IGFuZCB0aW1lIHRvIG5leHQgcmVzZXQuXG4gIGFwcGx5KGlucHV0KSB7XG4gICAgY29uc3Qga2V5ID0gdGhpcy5fZ2VuZXJhdGVLZXlTdHJpbmcoaW5wdXQpO1xuICAgIGNvbnN0IHRpbWVTaW5jZUxhc3RSZXNldCA9IG5ldyBEYXRlKCkuZ2V0VGltZSgpIC0gdGhpcy5fbGFzdFJlc2V0VGltZTtcbiAgICBjb25zdCB0aW1lVG9OZXh0UmVzZXQgPSB0aGlzLm9wdGlvbnMuaW50ZXJ2YWxUaW1lIC0gdGltZVNpbmNlTGFzdFJlc2V0O1xuICAgIHJldHVybiB7XG4gICAgICBrZXksXG4gICAgICB0aW1lU2luY2VMYXN0UmVzZXQsXG4gICAgICB0aW1lVG9OZXh0UmVzZXQsXG4gICAgfTtcbiAgfVxuXG4gIC8vIFJlc2V0IGNvdW50ZXIgZGljdGlvbmFyeSBmb3IgdGhpcyBzcGVjaWZpYyBydWxlLiBDYWxsZWQgb25jZSB0aGVcbiAgLy8gdGltZVNpbmNlTGFzdFJlc2V0IGhhcyBleGNlZWRlZCB0aGUgaW50ZXJ2YWxUaW1lLiBfbGFzdFJlc2V0VGltZSBpc1xuICAvLyBzZXQgdG8gYmUgdGhlIGN1cnJlbnQgdGltZSBpbiBtaWxsaXNlY29uZHMuXG4gIHJlc2V0Q291bnRlcigpIHtcbiAgICAvLyBEZWxldGUgdGhlIG9sZCBjb3VudGVycyBkaWN0aW9uYXJ5IHRvIGFsbG93IGZvciBnYXJiYWdlIGNvbGxlY3Rpb25cbiAgICB0aGlzLmNvdW50ZXJzID0ge307XG4gICAgdGhpcy5fbGFzdFJlc2V0VGltZSA9IG5ldyBEYXRlKCkuZ2V0VGltZSgpO1xuICB9XG5cbiAgX2V4ZWN1dGVDYWxsYmFjayhyZXBseSwgcnVsZUlucHV0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGlmICh0aGlzLm9wdGlvbnMuY2FsbGJhY2spIHtcbiAgICAgICAgdGhpcy5vcHRpb25zLmNhbGxiYWNrKHJlcGx5LCBydWxlSW5wdXQpO1xuICAgICAgfVxuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIC8vIERvIG5vdCB0aHJvdyBlcnJvciBoZXJlXG4gICAgICBjb25zb2xlLmVycm9yKGUpO1xuICAgIH1cbiAgfVxufVxuXG5jbGFzcyBSYXRlTGltaXRlciB7XG4gIC8vIEluaXRpYWxpemUgcnVsZXMgdG8gYmUgYW4gZW1wdHkgZGljdGlvbmFyeS5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgLy8gRGljdGlvbmFyeSBvZiBhbGwgcnVsZXMgYXNzb2NpYXRlZCB3aXRoIHRoaXMgUmF0ZUxpbWl0ZXIsIGtleWVkIGJ5IHRoZWlyXG4gICAgLy8gaWQuIEVhY2ggcnVsZSBvYmplY3Qgc3RvcmVzIHRoZSBydWxlIHBhdHRlcm4sIG51bWJlciBvZiBldmVudHMgYWxsb3dlZCxcbiAgICAvLyBsYXN0IHJlc2V0IHRpbWUgYW5kIHRoZSBydWxlIHJlc2V0IGludGVydmFsIGluIG1pbGxpc2Vjb25kcy5cblxuICAgIHRoaXMucnVsZXMgPSB7fTtcbiAgfVxuXG4gIC8qKlxuICAqIENoZWNrcyBpZiB0aGlzIGlucHV0IGhhcyBleGNlZWRlZCBhbnkgcmF0ZSBsaW1pdHMuXG4gICogQHBhcmFtICB7b2JqZWN0fSBpbnB1dCBkaWN0aW9uYXJ5IGNvbnRhaW5pbmcga2V5LXZhbHVlIHBhaXJzIG9mIGF0dHJpYnV0ZXNcbiAgKiB0aGF0IG1hdGNoIHRvIHJ1bGVzXG4gICogQHJldHVybiB7b2JqZWN0fSBSZXR1cm5zIG9iamVjdCBvZiBmb2xsb3dpbmcgc3RydWN0dXJlXG4gICogeyAnYWxsb3dlZCc6IGJvb2xlYW4gLSBpcyB0aGlzIGlucHV0IGFsbG93ZWRcbiAgKiAgICd0aW1lVG9SZXNldCc6IGludGVnZXIgfCBJbmZpbml0eSAtIHJldHVybnMgdGltZSB1bnRpbCBjb3VudGVycyBhcmUgcmVzZXRcbiAgKiAgICAgICAgICAgICAgICAgICBpbiBtaWxsaXNlY29uZHNcbiAgKiAgICdudW1JbnZvY2F0aW9uc0xlZnQnOiBpbnRlZ2VyIHwgSW5maW5pdHkgLSByZXR1cm5zIG51bWJlciBvZiBjYWxscyBsZWZ0XG4gICogICBiZWZvcmUgbGltaXQgaXMgcmVhY2hlZFxuICAqIH1cbiAgKiBJZiBtdWx0aXBsZSBydWxlcyBtYXRjaCwgdGhlIGxlYXN0IG51bWJlciBvZiBpbnZvY2F0aW9ucyBsZWZ0IGlzIHJldHVybmVkLlxuICAqIElmIHRoZSByYXRlIGxpbWl0IGhhcyBiZWVuIHJlYWNoZWQsIHRoZSBsb25nZXN0IHRpbWVUb1Jlc2V0IGlzIHJldHVybmVkLlxuICAqL1xuICBjaGVjayhpbnB1dCkge1xuICAgIGNvbnN0IHJlcGx5ID0ge1xuICAgICAgYWxsb3dlZDogdHJ1ZSxcbiAgICAgIHRpbWVUb1Jlc2V0OiAwLFxuICAgICAgbnVtSW52b2NhdGlvbnNMZWZ0OiBJbmZpbml0eSxcbiAgICB9O1xuXG4gICAgY29uc3QgbWF0Y2hlZFJ1bGVzID0gdGhpcy5fZmluZEFsbE1hdGNoaW5nUnVsZXMoaW5wdXQpO1xuICAgIG1hdGNoZWRSdWxlcy5mb3JFYWNoKChydWxlKSA9PiB7XG4gICAgICBjb25zdCBydWxlUmVzdWx0ID0gcnVsZS5hcHBseShpbnB1dCk7XG4gICAgICBsZXQgbnVtSW52b2NhdGlvbnMgPSBydWxlLmNvdW50ZXJzW3J1bGVSZXN1bHQua2V5XTtcblxuICAgICAgaWYgKHJ1bGVSZXN1bHQudGltZVRvTmV4dFJlc2V0IDwgMCkge1xuICAgICAgICAvLyBSZXNldCBhbGwgdGhlIGNvdW50ZXJzIHNpbmNlIHRoZSBydWxlIGhhcyByZXNldFxuICAgICAgICBydWxlLnJlc2V0Q291bnRlcigpO1xuICAgICAgICBydWxlUmVzdWx0LnRpbWVTaW5jZUxhc3RSZXNldCA9IG5ldyBEYXRlKCkuZ2V0VGltZSgpIC1cbiAgICAgICAgICBydWxlLl9sYXN0UmVzZXRUaW1lO1xuICAgICAgICBydWxlUmVzdWx0LnRpbWVUb05leHRSZXNldCA9IHJ1bGUub3B0aW9ucy5pbnRlcnZhbFRpbWU7XG4gICAgICAgIG51bUludm9jYXRpb25zID0gMDtcbiAgICAgIH1cblxuICAgICAgaWYgKG51bUludm9jYXRpb25zID4gcnVsZS5vcHRpb25zLm51bVJlcXVlc3RzQWxsb3dlZCkge1xuICAgICAgICAvLyBPbmx5IHVwZGF0ZSB0aW1lVG9SZXNldCBpZiB0aGUgbmV3IHRpbWUgd291bGQgYmUgbG9uZ2VyIHRoYW4gdGhlXG4gICAgICAgIC8vIHByZXZpb3VzbHkgc2V0IHRpbWUuIFRoaXMgaXMgdG8gZW5zdXJlIHRoYXQgaWYgdGhpcyBpbnB1dCB0cmlnZ2Vyc1xuICAgICAgICAvLyBtdWx0aXBsZSBydWxlcywgd2UgcmV0dXJuIHRoZSBsb25nZXN0IHBlcmlvZCBvZiB0aW1lIHVudGlsIHRoZXkgY2FuXG4gICAgICAgIC8vIHN1Y2Nlc3NmdWxseSBtYWtlIGFub3RoZXIgY2FsbFxuICAgICAgICBpZiAocmVwbHkudGltZVRvUmVzZXQgPCBydWxlUmVzdWx0LnRpbWVUb05leHRSZXNldCkge1xuICAgICAgICAgIHJlcGx5LnRpbWVUb1Jlc2V0ID0gcnVsZVJlc3VsdC50aW1lVG9OZXh0UmVzZXQ7XG4gICAgICAgIH1cbiAgICAgICAgcmVwbHkuYWxsb3dlZCA9IGZhbHNlO1xuICAgICAgICByZXBseS5udW1JbnZvY2F0aW9uc0xlZnQgPSAwO1xuICAgICAgICByZXBseS5ydWxlSWQgPSBydWxlLmlkO1xuICAgICAgICBydWxlLl9leGVjdXRlQ2FsbGJhY2socmVwbHksIGlucHV0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIElmIHRoaXMgaXMgYW4gYWxsb3dlZCBhdHRlbXB0IGFuZCB3ZSBoYXZlbid0IGZhaWxlZCBvbiBhbnkgb2YgdGhlXG4gICAgICAgIC8vIG90aGVyIHJ1bGVzIHRoYXQgbWF0Y2gsIHVwZGF0ZSB0aGUgcmVwbHkgZmllbGQuXG4gICAgICAgIGlmIChydWxlLm9wdGlvbnMubnVtUmVxdWVzdHNBbGxvd2VkIC0gbnVtSW52b2NhdGlvbnMgPFxuICAgICAgICAgIHJlcGx5Lm51bUludm9jYXRpb25zTGVmdCAmJiByZXBseS5hbGxvd2VkKSB7XG4gICAgICAgICAgcmVwbHkudGltZVRvUmVzZXQgPSBydWxlUmVzdWx0LnRpbWVUb05leHRSZXNldDtcbiAgICAgICAgICByZXBseS5udW1JbnZvY2F0aW9uc0xlZnQgPSBydWxlLm9wdGlvbnMubnVtUmVxdWVzdHNBbGxvd2VkIC1cbiAgICAgICAgICAgIG51bUludm9jYXRpb25zO1xuICAgICAgICB9XG4gICAgICAgIHJlcGx5LnJ1bGVJZCA9IHJ1bGUuaWQ7XG4gICAgICAgIHJ1bGUuX2V4ZWN1dGVDYWxsYmFjayhyZXBseSwgaW5wdXQpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHJldHVybiByZXBseTtcbiAgfVxuXG4gIC8qKlxuICAqIEFkZHMgYSBydWxlIHRvIGRpY3Rpb25hcnkgb2YgcnVsZXMgdGhhdCBhcmUgY2hlY2tlZCBhZ2FpbnN0IG9uIGV2ZXJ5IGNhbGwuXG4gICogT25seSBpbnB1dHMgdGhhdCBwYXNzIGFsbCBvZiB0aGUgcnVsZXMgd2lsbCBiZSBhbGxvd2VkLiBSZXR1cm5zIHVuaXF1ZSBydWxlXG4gICogaWQgdGhhdCBjYW4gYmUgcGFzc2VkIHRvIGByZW1vdmVSdWxlYC5cbiAgKiBAcGFyYW0ge29iamVjdH0gcnVsZSAgICBJbnB1dCBkaWN0aW9uYXJ5IGRlZmluaW5nIGNlcnRhaW4gYXR0cmlidXRlcyBhbmRcbiAgKiBydWxlcyBhc3NvY2lhdGVkIHdpdGggdGhlbS5cbiAgKiBFYWNoIGF0dHJpYnV0ZSdzIHZhbHVlIGNhbiBlaXRoZXIgYmUgYSB2YWx1ZSwgYSBmdW5jdGlvbiBvciBudWxsLiBBbGxcbiAgKiBmdW5jdGlvbnMgbXVzdCByZXR1cm4gYSBib29sZWFuIG9mIHdoZXRoZXIgdGhlIGlucHV0IGlzIG1hdGNoZWQgYnkgdGhhdFxuICAqIGF0dHJpYnV0ZSdzIHJ1bGUgb3Igbm90XG4gICogQHBhcmFtIHtpbnRlZ2VyfSBudW1SZXF1ZXN0c0FsbG93ZWQgT3B0aW9uYWwuIE51bWJlciBvZiBldmVudHMgYWxsb3dlZCBwZXJcbiAgKiBpbnRlcnZhbC4gRGVmYXVsdCA9IDEwLlxuICAqIEBwYXJhbSB7aW50ZWdlcn0gaW50ZXJ2YWxUaW1lIE9wdGlvbmFsLiBOdW1iZXIgb2YgbWlsbGlzZWNvbmRzIGJlZm9yZVxuICAqIHJ1bGUncyBjb3VudGVycyBhcmUgcmVzZXQuIERlZmF1bHQgPSAxMDAwLlxuICAqIEBwYXJhbSB7ZnVuY3Rpb259IGNhbGxiYWNrIE9wdGlvbmFsLiBGdW5jdGlvbiB0byBiZSBjYWxsZWQgYWZ0ZXIgYVxuICAqIHJ1bGUgaXMgZXhlY3V0ZWQuIFR3byBvYmplY3RzIHdpbGwgYmUgcGFzc2VkIHRvIHRoaXMgZnVuY3Rpb24uXG4gICogVGhlIGZpcnN0IG9uZSBpcyB0aGUgcmVzdWx0IG9mIFJhdGVMaW1pdGVyLnByb3RvdHlwZS5jaGVja1xuICAqIFRoZSBzZWNvbmQgaXMgdGhlIGlucHV0IG9iamVjdCBvZiB0aGUgcnVsZSwgaXQgaGFzIHRoZSBmb2xsb3dpbmcgc3RydWN0dXJlOlxuICAqIHtcbiAgKiAgICd0eXBlJzogc3RyaW5nIC0gZWl0aGVyICdtZXRob2QnIG9yICdzdWJzY3JpcHRpb24nXG4gICogICAnbmFtZSc6IHN0cmluZyAtIHRoZSBuYW1lIG9mIHRoZSBtZXRob2Qgb3Igc3Vic2NyaXB0aW9uIGJlaW5nIGNhbGxlZFxuICAqICAgJ3VzZXJJZCc6IHN0cmluZyAtIHRoZSB1c2VyIElEIGF0dGVtcHRpbmcgdGhlIG1ldGhvZCBvciBzdWJzY3JpcHRpb25cbiAgKiAgICdjb25uZWN0aW9uSWQnOiBzdHJpbmcgLSBhIHN0cmluZyByZXByZXNlbnRpbmcgdGhlIHVzZXIncyBERFAgY29ubmVjdGlvblxuICAqICAgJ2NsaWVudEFkZHJlc3MnOiBzdHJpbmcgLSB0aGUgSVAgYWRkcmVzcyBvZiB0aGUgdXNlclxuICAqIH1cbiAgKiBAcmV0dXJuIHtzdHJpbmd9IFJldHVybnMgdW5pcXVlIHJ1bGUgaWRcbiAgKi9cbiAgYWRkUnVsZShydWxlLCBudW1SZXF1ZXN0c0FsbG93ZWQsIGludGVydmFsVGltZSwgY2FsbGJhY2spIHtcbiAgICBjb25zdCBvcHRpb25zID0ge1xuICAgICAgbnVtUmVxdWVzdHNBbGxvd2VkOiBudW1SZXF1ZXN0c0FsbG93ZWQgfHwgREVGQVVMVF9SRVFVRVNUU19QRVJfSU5URVJWQUwsXG4gICAgICBpbnRlcnZhbFRpbWU6IGludGVydmFsVGltZSB8fCBERUZBVUxUX0lOVEVSVkFMX1RJTUVfSU5fTUlMTElTRUNPTkRTLFxuICAgICAgY2FsbGJhY2s6IGNhbGxiYWNrICYmIE1ldGVvci5iaW5kRW52aXJvbm1lbnQoY2FsbGJhY2spLFxuICAgIH07XG5cbiAgICBjb25zdCBuZXdSdWxlID0gbmV3IFJ1bGUob3B0aW9ucywgcnVsZSk7XG4gICAgdGhpcy5ydWxlc1tuZXdSdWxlLmlkXSA9IG5ld1J1bGU7XG4gICAgcmV0dXJuIG5ld1J1bGUuaWQ7XG4gIH1cblxuICAvKipcbiAgKiBJbmNyZW1lbnQgY291bnRlcnMgaW4gZXZlcnkgcnVsZSB0aGF0IG1hdGNoIHRvIHRoaXMgaW5wdXRcbiAgKiBAcGFyYW0gIHtvYmplY3R9IGlucHV0IERpY3Rpb25hcnkgb2JqZWN0IGNvbnRhaW5pbmcgYXR0cmlidXRlcyB0aGF0IG1heVxuICAqIG1hdGNoIHRvIHJ1bGVzXG4gICovXG4gIGluY3JlbWVudChpbnB1dCkge1xuICAgIC8vIE9ubHkgaW5jcmVtZW50IHJ1bGUgY291bnRlcnMgdGhhdCBtYXRjaCB0aGlzIGlucHV0XG4gICAgY29uc3QgbWF0Y2hlZFJ1bGVzID0gdGhpcy5fZmluZEFsbE1hdGNoaW5nUnVsZXMoaW5wdXQpO1xuICAgIG1hdGNoZWRSdWxlcy5mb3JFYWNoKChydWxlKSA9PiB7XG4gICAgICBjb25zdCBydWxlUmVzdWx0ID0gcnVsZS5hcHBseShpbnB1dCk7XG5cbiAgICAgIGlmIChydWxlUmVzdWx0LnRpbWVTaW5jZUxhc3RSZXNldCA+IHJ1bGUub3B0aW9ucy5pbnRlcnZhbFRpbWUpIHtcbiAgICAgICAgLy8gUmVzZXQgYWxsIHRoZSBjb3VudGVycyBzaW5jZSB0aGUgcnVsZSBoYXMgcmVzZXRcbiAgICAgICAgcnVsZS5yZXNldENvdW50ZXIoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgd2hldGhlciB0aGUga2V5IGV4aXN0cywgaW5jcmVtZW50aW5nIGl0IGlmIHNvIG9yIG90aGVyd2lzZVxuICAgICAgLy8gYWRkaW5nIHRoZSBrZXkgYW5kIHNldHRpbmcgaXRzIHZhbHVlIHRvIDFcbiAgICAgIGlmIChoYXNPd24uY2FsbChydWxlLmNvdW50ZXJzLCBydWxlUmVzdWx0LmtleSkpIHtcbiAgICAgICAgcnVsZS5jb3VudGVyc1tydWxlUmVzdWx0LmtleV0rKztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJ1bGUuY291bnRlcnNbcnVsZVJlc3VsdC5rZXldID0gMTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIC8vIFJldHVybnMgYW4gYXJyYXkgb2YgYWxsIHJ1bGVzIHRoYXQgYXBwbHkgdG8gcHJvdmlkZWQgaW5wdXRcbiAgX2ZpbmRBbGxNYXRjaGluZ1J1bGVzKGlucHV0KSB7XG4gICAgcmV0dXJuIE9iamVjdC52YWx1ZXModGhpcy5ydWxlcykuZmlsdGVyKHJ1bGUgPT4gcnVsZS5tYXRjaChpbnB1dCkpO1xuICB9XG5cbiAgLyoqXG4gICAqIFByb3ZpZGVzIGEgbWVjaGFuaXNtIHRvIHJlbW92ZSBydWxlcyBmcm9tIHRoZSByYXRlIGxpbWl0ZXIuIFJldHVybnMgYm9vbGVhblxuICAgKiBhYm91dCBzdWNjZXNzLlxuICAgKiBAcGFyYW0gIHtzdHJpbmd9IGlkIFJ1bGUgaWQgcmV0dXJuZWQgZnJvbSAjYWRkUnVsZVxuICAgKiBAcmV0dXJuIHtib29sZWFufSBSZXR1cm5zIHRydWUgaWYgcnVsZSB3YXMgZm91bmQgYW5kIGRlbGV0ZWQsIGVsc2UgZmFsc2UuXG4gICAqL1xuICByZW1vdmVSdWxlKGlkKSB7XG4gICAgaWYgKHRoaXMucnVsZXNbaWRdKSB7XG4gICAgICBkZWxldGUgdGhpcy5ydWxlc1tpZF07XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG59XG5cbmV4cG9ydCB7IFJhdGVMaW1pdGVyIH07XG4iXX0=
