Package["core-runtime"].queue("reactive-dict",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var Tracker = Package.tracker.Tracker;
var Deps = Package.tracker.Deps;
var EJSON = Package.ejson.EJSON;
var ECMAScript = Package.ecmascript.ECMAScript;
var meteorInstall = Package.modules.meteorInstall;
var Promise = Package.promise.Promise;

/* Package-scope variables */
var ReactiveDict;

var require = meteorInstall({"node_modules":{"meteor":{"reactive-dict":{"migration.js":function module(require,exports,module){

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                 //
// packages/reactive-dict/migration.js                                                                             //
//                                                                                                                 //
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                   //
module.export({ReactiveDict:()=>ReactiveDict});let ReactiveDict;module.link('./reactive-dict',{ReactiveDict(v){ReactiveDict=v}},0);
const hasOwn = Object.prototype.hasOwnProperty;
ReactiveDict._migratedDictData = {}; // name -> data
ReactiveDict._dictsToMigrate = {}; // name -> ReactiveDict
ReactiveDict._loadMigratedDict = function(dictName) {
    if (hasOwn.call(ReactiveDict._migratedDictData, dictName)) {
        const data = ReactiveDict._migratedDictData[dictName];
        delete ReactiveDict._migratedDictData[dictName];
        return data;
    }
    return null;
};
ReactiveDict._registerDictForMigrate = function(dictName, dict) {
    if (hasOwn.call(ReactiveDict._dictsToMigrate, dictName)) throw new Error("Duplicate ReactiveDict name: " + dictName);
    ReactiveDict._dictsToMigrate[dictName] = dict;
};
if (Meteor.isClient && Package.reload) {
    // Put old migrated data into ReactiveDict._migratedDictData,
    // where it can be accessed by ReactiveDict._loadMigratedDict.
    var migrationData = Package.reload.Reload._migrationData('reactive-dict');
    if (migrationData && migrationData.dicts) ReactiveDict._migratedDictData = migrationData.dicts;
    // On migration, assemble the data from all the dicts that have been
    // registered.
    Package.reload.Reload._onMigrate('reactive-dict', function() {
        var dictsToMigrate = ReactiveDict._dictsToMigrate;
        var dataToMigrate = {};
        for(var dictName in dictsToMigrate)dataToMigrate[dictName] = dictsToMigrate[dictName]._getMigrationData();
        return [
            true,
            {
                dicts: dataToMigrate
            }
        ];
    });
}


/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

},"reactive-dict.js":function module(require,exports,module){

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                 //
// packages/reactive-dict/reactive-dict.js                                                                         //
//                                                                                                                 //
/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                   //
module.export({ReactiveDict:()=>ReactiveDict});const hasOwn = Object.prototype.hasOwnProperty;
// XXX come up with a serialization method which canonicalizes object key
// order, which would allow us to use objects as values for equals.
function stringify(value) {
    if (value === undefined) {
        return 'undefined';
    }
    return EJSON.stringify(value);
}
function parse(serialized) {
    if (serialized === undefined || serialized === 'undefined') {
        return undefined;
    }
    return EJSON.parse(serialized);
}
function changed(v) {
    v && v.changed();
}
// XXX COMPAT WITH 0.9.1 : accept migrationData instead of dictName
/**
 * @class
 * @instanceName ReactiveDict
 * @summary Constructor for a ReactiveDict, which represents a reactive dictionary of key/value pairs.
 * @locus Client
 * @param {String} [name] Optional.  When a name is passed, preserves contents across Hot Code Pushes
 * @param {Object} [initialValue] Optional.  The default values for the dictionary
 */ class ReactiveDict {
    // set() began as a key/value method, but we are now overloading it
    // to take an object of key/value pairs, similar to backbone
    // http://backbonejs.org/#Model-set
    /**
   * @summary Set a value for a key in the ReactiveDict. Notify any listeners
   * that the value has changed (eg: redraw templates, and rerun any
   * [`Tracker.autorun`](#tracker_autorun) computations, that called
   * [`ReactiveDict.get`](#ReactiveDict_get) on this `key`.)
   * @locus Client
   * @param {String} key The key to set, eg, `selectedItem`
   * @param {EJSONable | undefined} value The new value for `key`
   */ set(keyOrObject, value) {
        if (typeof keyOrObject === 'object' && value === undefined) {
            // Called as `dict.set({...})`
            this._setObject(keyOrObject);
            return;
        }
        // the input isn't an object, so it must be a key
        // and we resume with the rest of the function
        const key = keyOrObject;
        value = stringify(value);
        const keyExisted = hasOwn.call(this.keys, key);
        const oldSerializedValue = keyExisted ? this.keys[key] : 'undefined';
        const isNewValue = value !== oldSerializedValue;
        this.keys[key] = value;
        if (isNewValue || !keyExisted) {
            // Using the changed utility function here because this.allDeps might not exist yet,
            // when setting initial data from constructor
            changed(this.allDeps);
        }
        // Don't trigger changes when setting initial data from constructor,
        // this.KeyDeps is undefined in this case
        if (isNewValue && this.keyDeps) {
            changed(this.keyDeps[key]);
            if (this.keyValueDeps[key]) {
                changed(this.keyValueDeps[key][oldSerializedValue]);
                changed(this.keyValueDeps[key][value]);
            }
        }
    }
    /**
   * @summary Set a value for a key if it hasn't been set before.
   * Otherwise works exactly the same as [`ReactiveDict.set`](#ReactiveDict-set).
   * @locus Client
   * @param {String} key The key to set, eg, `selectedItem`
   * @param {EJSONable | undefined} value The new value for `key`
   */ setDefault(keyOrObject, value) {
        if (typeof keyOrObject === 'object' && value === undefined) {
            // Called as `dict.setDefault({...})`
            this._setDefaultObject(keyOrObject);
            return;
        }
        // the input isn't an object, so it must be a key
        // and we resume with the rest of the function
        const key = keyOrObject;
        if (!hasOwn.call(this.keys, key)) {
            this.set(key, value);
        }
    }
    /**
   * @summary Get the value assiciated with a key. If inside a [reactive
   * computation](#reactivity), invalidate the computation the next time the
   * value associated with this key is changed by
   * [`ReactiveDict.set`](#ReactiveDict-set).
   * This returns a clone of the value, so if it's an object or an array,
   * mutating the returned value has no effect on the value stored in the
   * ReactiveDict.
   * @locus Client
   * @param {String} key The key of the element to return
   */ get(key) {
        this._ensureKey(key);
        this.keyDeps[key].depend();
        return parse(this.keys[key]);
    }
    /**
   * @summary Test if the stored entry for a key is equal to a value. If inside a
   * [reactive computation](#reactivity), invalidate the computation the next
   * time the variable changes to or from the value.
   * @locus Client
   * @param {String} key The name of the session variable to test
   * @param {String | Number | Boolean | null | undefined} value The value to
   * test against
   */ equals(key, value) {
        // Mongo.ObjectID is in the 'mongo' package
        let ObjectID = null;
        if (Package.mongo) {
            ObjectID = Package.mongo.Mongo.ObjectID;
        }
        // We don't allow objects (or arrays that might include objects) for
        // .equals, because JSON.stringify doesn't canonicalize object key
        // order. (We can make equals have the right return value by parsing the
        // current value and using EJSON.equals, but we won't have a canonical
        // element of keyValueDeps[key] to store the dependency.) You can still use
        // "EJSON.equals(reactiveDict.get(key), value)".
        //
        // XXX we could allow arrays as long as we recursively check that there
        // are no objects
        if (typeof value !== 'string' && typeof value !== 'number' && typeof value !== 'boolean' && typeof value !== 'undefined' && !(value instanceof Date) && !(ObjectID && value instanceof ObjectID) && value !== null) {
            throw new Error("ReactiveDict.equals: value must be scalar");
        }
        const serializedValue = stringify(value);
        if (Tracker.active) {
            this._ensureKey(key);
            if (!hasOwn.call(this.keyValueDeps[key], serializedValue)) {
                this.keyValueDeps[key][serializedValue] = new Tracker.Dependency;
            }
            var isNew = this.keyValueDeps[key][serializedValue].depend();
            if (isNew) {
                Tracker.onInvalidate(()=>{
                    // clean up [key][serializedValue] if it's now empty, so we don't
                    // use O(n) memory for n = values seen ever
                    if (!this.keyValueDeps[key][serializedValue].hasDependents()) {
                        delete this.keyValueDeps[key][serializedValue];
                    }
                });
            }
        }
        let oldValue = undefined;
        if (hasOwn.call(this.keys, key)) {
            oldValue = parse(this.keys[key]);
        }
        return EJSON.equals(oldValue, value);
    }
    /**
   * @summary Get all key-value pairs as a plain object. If inside a [reactive
   * computation](#reactivity), invalidate the computation the next time the
   * value associated with any key is changed by
   * [`ReactiveDict.set`](#ReactiveDict-set).
   * This returns a clone of each value, so if it's an object or an array,
   * mutating the returned value has no effect on the value stored in the
   * ReactiveDict.
   * @locus Client
   */ all() {
        this.allDeps.depend();
        let ret = {};
        Object.keys(this.keys).forEach((key)=>{
            ret[key] = parse(this.keys[key]);
        });
        return ret;
    }
    /**
   * @summary remove all key-value pairs from the ReactiveDict. Notify any
   * listeners that the value has changed (eg: redraw templates, and rerun any
   * [`Tracker.autorun`](#tracker_autorun) computations, that called
   * [`ReactiveDict.get`](#ReactiveDict_get) on this `key`.)
   * @locus Client
   */ clear() {
        const oldKeys = this.keys;
        this.keys = {};
        this.allDeps.changed();
        Object.keys(oldKeys).forEach((key)=>{
            changed(this.keyDeps[key]);
            if (this.keyValueDeps[key]) {
                changed(this.keyValueDeps[key][oldKeys[key]]);
                changed(this.keyValueDeps[key]['undefined']);
            }
        });
    }
    /**
   * @summary remove a key-value pair from the ReactiveDict. Notify any listeners
   * that the value has changed (eg: redraw templates, and rerun any
   * [`Tracker.autorun`](#tracker_autorun) computations, that called
   * [`ReactiveDict.get`](#ReactiveDict_get) on this `key`.)
   * @locus Client
   * @param {String} key The key to delete, eg, `selectedItem`
   */ delete(key) {
        let didRemove = false;
        if (hasOwn.call(this.keys, key)) {
            const oldValue = this.keys[key];
            delete this.keys[key];
            changed(this.keyDeps[key]);
            if (this.keyValueDeps[key]) {
                changed(this.keyValueDeps[key][oldValue]);
                changed(this.keyValueDeps[key]['undefined']);
            }
            this.allDeps.changed();
            didRemove = true;
        }
        return didRemove;
    }
    /**
   * @summary Clear all values from the reactiveDict and prevent it from being
   * migrated on a Hot Code Pushes. Notify any listeners
   * that the value has changed (eg: redraw templates, and rerun any
   * [`Tracker.autorun`](#tracker_autorun) computations, that called
   * [`ReactiveDict.get`](#ReactiveDict_get) on this `key`.)
   * @locus Client
   */ destroy() {
        this.clear();
        if (this.name && hasOwn.call(ReactiveDict._dictsToMigrate, this.name)) {
            delete ReactiveDict._dictsToMigrate[this.name];
        }
    }
    _setObject(object) {
        Object.keys(object).forEach((key)=>{
            this.set(key, object[key]);
        });
    }
    _setDefaultObject(object) {
        Object.keys(object).forEach((key)=>{
            this.setDefault(key, object[key]);
        });
    }
    _ensureKey(key) {
        if (!(key in this.keyDeps)) {
            this.keyDeps[key] = new Tracker.Dependency;
            this.keyValueDeps[key] = {};
        }
    }
    // Get a JSON value that can be passed to the constructor to
    // create a new ReactiveDict with the same contents as this one
    _getMigrationData() {
        // XXX sanitize and make sure it's JSONible?
        return this.keys;
    }
    constructor(dictName, dictData){
        // this.keys: key -> value
        this.keys = {};
        if (dictName) {
            // name given; migration will be performed
            if (typeof dictName === 'string') {
                // the normal case, argument is a string name.
                // Only run migration logic on client, it will cause
                // duplicate name errors on server during reloads.
                // _registerDictForMigrate will throw an error on duplicate name.
                Meteor.isClient && ReactiveDict._registerDictForMigrate(dictName, this);
                const migratedData = Meteor.isClient && ReactiveDict._loadMigratedDict(dictName);
                if (migratedData) {
                    // Don't stringify migrated data
                    this.keys = migratedData;
                } else {
                    // Use _setObject to make sure values are stringified
                    this._setObject(dictData || {});
                }
                this.name = dictName;
            } else if (typeof dictName === 'object') {
                // back-compat case: dictName is actually migrationData
                // Use _setObject to make sure values are stringified
                this._setObject(dictName);
            } else {
                throw new Error("Invalid ReactiveDict argument: " + dictName);
            }
        } else if (typeof dictData === 'object') {
            this._setObject(dictData);
        }
        this.allDeps = new Tracker.Dependency;
        this.keyDeps = {}; // key -> Dependency
        this.keyValueDeps = {}; // key -> Dependency
    }
}

/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}}}}},{
  "extensions": [
    ".js",
    ".json"
  ]
});


/* Exports */
return {
  export: function () { return {
      ReactiveDict: ReactiveDict
    };},
  require: require,
  eagerModulePaths: [
    "/node_modules/meteor/reactive-dict/migration.js"
  ],
  mainModulePath: "/node_modules/meteor/reactive-dict/migration.js"
}});

//# sourceURL=meteor://💻app/packages/reactive-dict.js
//# sourceMappingURL=data:application/json;charset=utf8;base64,eyJ2ZXJzaW9uIjozLCJzb3VyY2VzIjpbIm1ldGVvcjovL/CfkrthcHAvcGFja2FnZXMvcmVhY3RpdmUtZGljdC9taWdyYXRpb24uanMiLCJtZXRlb3I6Ly/wn5K7YXBwL3BhY2thZ2VzL3JlYWN0aXZlLWRpY3QvcmVhY3RpdmUtZGljdC5qcyJdLCJuYW1lcyI6WyJSZWFjdGl2ZURpY3QiLCJoYXNPd24iLCJPYmplY3QiLCJwcm90b3R5cGUiLCJoYXNPd25Qcm9wZXJ0eSIsIl9taWdyYXRlZERpY3REYXRhIiwiX2RpY3RzVG9NaWdyYXRlIiwiX2xvYWRNaWdyYXRlZERpY3QiLCJkaWN0TmFtZSIsImNhbGwiLCJkYXRhIiwiX3JlZ2lzdGVyRGljdEZvck1pZ3JhdGUiLCJkaWN0IiwiRXJyb3IiLCJNZXRlb3IiLCJpc0NsaWVudCIsIlBhY2thZ2UiLCJyZWxvYWQiLCJtaWdyYXRpb25EYXRhIiwiUmVsb2FkIiwiX21pZ3JhdGlvbkRhdGEiLCJkaWN0cyIsIl9vbk1pZ3JhdGUiLCJkaWN0c1RvTWlncmF0ZSIsImRhdGFUb01pZ3JhdGUiLCJfZ2V0TWlncmF0aW9uRGF0YSIsInN0cmluZ2lmeSIsInZhbHVlIiwidW5kZWZpbmVkIiwiRUpTT04iLCJwYXJzZSIsInNlcmlhbGl6ZWQiLCJjaGFuZ2VkIiwidiIsInNldCIsImtleU9yT2JqZWN0IiwiX3NldE9iamVjdCIsImtleSIsImtleUV4aXN0ZWQiLCJrZXlzIiwib2xkU2VyaWFsaXplZFZhbHVlIiwiaXNOZXdWYWx1ZSIsImFsbERlcHMiLCJrZXlEZXBzIiwia2V5VmFsdWVEZXBzIiwic2V0RGVmYXVsdCIsIl9zZXREZWZhdWx0T2JqZWN0IiwiZ2V0IiwiX2Vuc3VyZUtleSIsImRlcGVuZCIsImVxdWFscyIsIk9iamVjdElEIiwibW9uZ28iLCJNb25nbyIsIkRhdGUiLCJzZXJpYWxpemVkVmFsdWUiLCJUcmFja2VyIiwiYWN0aXZlIiwiRGVwZW5kZW5jeSIsImlzTmV3Iiwib25JbnZhbGlkYXRlIiwiaGFzRGVwZW5kZW50cyIsIm9sZFZhbHVlIiwiYWxsIiwicmV0IiwiZm9yRWFjaCIsImNsZWFyIiwib2xkS2V5cyIsImRlbGV0ZSIsImRpZFJlbW92ZSIsImRlc3Ryb3kiLCJuYW1lIiwib2JqZWN0IiwiZGljdERhdGEiLCJtaWdyYXRlZERhdGEiXSwibWFwcGluZ3MiOiI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUEsU0FBU0EsWUFBWSxRQUFRLGtCQUFrQjtBQUUvQyxNQUFNQyxTQUFTQyxPQUFPQyxTQUFTLENBQUNDLGNBQWM7QUFFOUNKLGFBQWFLLGlCQUFpQixHQUFHLENBQUMsR0FBRyxlQUFlO0FBQ3BETCxhQUFhTSxlQUFlLEdBQUcsQ0FBQyxHQUFHLHVCQUF1QjtBQUUxRE4sYUFBYU8saUJBQWlCLEdBQUcsU0FBVUMsUUFBUTtJQUNqRCxJQUFJUCxPQUFPUSxJQUFJLENBQUNULGFBQWFLLGlCQUFpQixFQUFFRyxXQUFXO1FBQ3pELE1BQU1FLE9BQU9WLGFBQWFLLGlCQUFpQixDQUFDRyxTQUFTO1FBQ3JELE9BQU9SLGFBQWFLLGlCQUFpQixDQUFDRyxTQUFTO1FBQy9DLE9BQU9FO0lBQ1Q7SUFFQSxPQUFPO0FBQ1Q7QUFFQVYsYUFBYVcsdUJBQXVCLEdBQUcsU0FBVUgsUUFBUSxFQUFFSSxJQUFJO0lBQzdELElBQUlYLE9BQU9RLElBQUksQ0FBQ1QsYUFBYU0sZUFBZSxFQUFFRSxXQUM1QyxNQUFNLElBQUlLLE1BQU0sa0NBQWtDTDtJQUVwRFIsYUFBYU0sZUFBZSxDQUFDRSxTQUFTLEdBQUdJO0FBQzNDO0FBRUEsSUFBSUUsT0FBT0MsUUFBUSxJQUFJQyxRQUFRQyxNQUFNLEVBQUU7SUFDckMsNkRBQTZEO0lBQzdELDhEQUE4RDtJQUM5RCxJQUFJQyxnQkFBZ0JGLFFBQVFDLE1BQU0sQ0FBQ0UsTUFBTSxDQUFDQyxjQUFjLENBQUM7SUFDekQsSUFBSUYsaUJBQWlCQSxjQUFjRyxLQUFLLEVBQ3RDckIsYUFBYUssaUJBQWlCLEdBQUdhLGNBQWNHLEtBQUs7SUFFdEQsb0VBQW9FO0lBQ3BFLGNBQWM7SUFDZEwsUUFBUUMsTUFBTSxDQUFDRSxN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LElBQUksT0FBT2lFLGFBQWEsVUFBVTtZQUN2QyxJQUFJLENBQUNyQyxVQUFVLENBQUNxQztRQUNsQjtRQUVBLElBQUksQ0FBQy9CLE9BQU8sR0FBRyxJQUFJYyxRQUFRRSxVQUFVO1FBQ3JDLElBQUksQ0FBQ2YsT0FBTyxHQUFHLENBQUMsR0FBRyxvQkFBb0I7UUFDdkMsSUFBSSxDQUFDQyxZQUFZLEdBQUcsQ0FBQyxHQUFHLG9CQUFvQjtJQUM5QztBQStQRiIsImZpbGUiOiIvcGFja2FnZXMvcmVhY3RpdmUtZGljdC5qcyIsInNvdXJjZXNDb250ZW50IjpbImltcG9ydCB7IFJlYWN0aXZlRGljdCB9IGZyb20gJy4vcmVhY3RpdmUtZGljdCc7XG5cbmNvbnN0IGhhc093biA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHk7XG5cblJlYWN0aXZlRGljdC5fbWlncmF0ZWREaWN0RGF0YSA9IHt9OyAvLyBuYW1lIC0+IGRhdGFcblJlYWN0aXZlRGljdC5fZGljdHNUb01pZ3JhdGUgPSB7fTsgLy8gbmFtZSAtPiBSZWFjdGl2ZURpY3RcblxuUmVhY3RpdmVEaWN0Ll9sb2FkTWlncmF0ZWREaWN0ID0gZnVuY3Rpb24gKGRpY3ROYW1lKSB7XG4gIGlmIChoYXNPd24uY2FsbChSZWFjdGl2ZURpY3QuX21pZ3JhdGVkRGljdERhdGEsIGRpY3ROYW1lKSkge1xuICAgIGNvbnN0IGRhdGEgPSBSZWFjdGl2ZURpY3QuX21pZ3JhdGVkRGljdERhdGFbZGljdE5hbWVdO1xuICAgIGRlbGV0ZSBSZWFjdGl2ZURpY3QuX21pZ3JhdGVkRGljdERhdGFbZGljdE5hbWVdO1xuICAgIHJldHVybiBkYXRhO1xuICB9XG5cbiAgcmV0dXJuIG51bGw7XG59O1xuXG5SZWFjdGl2ZURpY3QuX3JlZ2lzdGVyRGljdEZvck1pZ3JhdGUgPSBmdW5jdGlvbiAoZGljdE5hbWUsIGRpY3QpIHtcbiAgaWYgKGhhc093bi5jYWxsKFJlYWN0aXZlRGljdC5fZGljdHNUb01pZ3JhdGUsIGRpY3ROYW1lKSlcbiAgICB0aHJvdyBuZXcgRXJyb3IoXCJEdXBsaWNhdGUgUmVhY3RpdmVEaWN0IG5hbWU6IFwiICsgZGljdE5hbWUpO1xuXG4gIFJlYWN0aXZlRGljdC5fZGljdHNUb01pZ3JhdGVbZGljdE5hbWVdID0gZGljdDtcbn07XG5cbmlmIChNZXRlb3IuaXNDbGllbnQgJiYgUGFja2FnZS5yZWxvYWQpIHtcbiAgLy8gUHV0IG9sZCBtaWdyYXRlZCBkYXRhIGludG8gUmVhY3RpdmVEaWN0Ll9taWdyYXRlZERpY3REYXRhLFxuICAvLyB3aGVyZSBpdCBjYW4gYmUgYWNjZXNzZWQgYnkgUmVhY3RpdmVEaWN0Ll9sb2FkTWlncmF0ZWREaWN0LlxuICB2YXIgbWlncmF0aW9uRGF0YSA9IFBhY2thZ2UucmVsb2FkLlJlbG9hZC5fbWlncmF0aW9uRGF0YSgncmVhY3RpdmUtZGljdCcpO1xuICBpZiAobWlncmF0aW9uRGF0YSAmJiBtaWdyYXRpb25EYXRhLmRpY3RzKVxuICAgIFJlYWN0aXZlRGljdC5fbWlncmF0ZWREaWN0RGF0YSA9IG1pZ3JhdGlvbkRhdGEuZGljdHM7XG5cbiAgLy8gT24gbWlncmF0aW9uLCBhc3NlbWJsZSB0aGUgZGF0YSBmcm9tIGFsbCB0aGUgZGljdHMgdGhhdCBoYXZlIGJlZW5cbiAgLy8gcmVnaXN0ZXJlZC5cbiAgUGFja2FnZS5yZWxvYWQuUmVsb2FkLl9vbk1pZ3JhdGUoJ3JlYWN0aXZlLWRpY3QnLCBmdW5jdGlvbiAoKSB7XG4gICAgdmFyIGRpY3RzVG9NaWdyYXRlID0gUmVhY3RpdmVEaWN0Ll9kaWN0c1RvTWlncmF0ZTtcbiAgICB2YXIgZGF0YVRvTWlncmF0ZSA9IHt9O1xuXG4gICAgZm9yICh2YXIgZGljdE5hbWUgaW4gZGljdHNUb01pZ3JhdGUpXG4gICAgICBkYXRhVG9NaWdyYXRlW2RpY3ROYW1lXSA9IGRpY3RzVG9NaWdyYXRlW2RpY3ROYW1lXS5fZ2V0TWlncmF0aW9uRGF0YSgpO1xuXG4gICAgcmV0dXJuIFt0cnVlLCB7ZGljdHM6IGRhdGFUb01pZ3JhdGV9XTtcbiAgfSk7XG59XG5cbmV4cG9ydCB7IFJlYWN0aXZlRGljdCB9O1xuIiwiY29uc3QgaGFzT3duID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eTtcblxuLy8gWFhYIGNvbWUgdXAgd2l0aCBhIHNlcmlhbGl6YXRpb24gbWV0aG9kIHdoaWNoIGNhbm9uaWNhbGl6ZXMgb2JqZWN0IGtleVxuLy8gb3JkZXIsIHdoaWNoIHdvdWxkIGFsbG93IHVzIHRvIHVzZSBvYmplY3RzIGFzIHZhbHVlcyBmb3IgZXF1YWxzLlxuZnVuY3Rpb24gc3RyaW5naWZ5KHZhbHVlKSB7XG4gIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgcmV0dXJuICd1bmRlZmluZWQnO1xuICB9XG4gIHJldHVybiBFSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xufVxuXG5mdW5jdGlvbiBwYXJzZShzZXJpYWxpemVkKSB7XG4gIGlmIChzZXJpYWxpemVkID09PSB1bmRlZmluZWQgfHwgc2VyaWFsaXplZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICByZXR1cm4gdW5kZWZpbmVkO1xuICB9XG4gIHJldHVybiBFSlNPTi5wYXJzZShzZXJpYWxpemVkKTtcbn1cblxuZnVuY3Rpb24gY2hhbmdlZCh2KSB7XG4gIHYgJiYgdi5jaGFuZ2VkKCk7XG59XG5cbi8vIFhYWCBDT01QQVQgV0lUSCAwLjkuMSA6IGFjY2VwdCBtaWdyYXRpb25EYXRhIGluc3RlYWQgb2YgZGljdE5hbWVcbi8qKlxuICogQGNsYXNzXG4gKiBAaW5zdGFuY2VOYW1lIFJlYWN0aXZlRGljdFxuICogQHN1bW1hcnkgQ29uc3RydWN0b3IgZm9yIGEgUmVhY3RpdmVEaWN0LCB3aGljaCByZXByZXNlbnRzIGEgcmVhY3RpdmUgZGljdGlvbmFyeSBvZiBrZXkvdmFsdWUgcGFpcnMuXG4gKiBAbG9jdXMgQ2xpZW50XG4gKiBAcGFyYW0ge1N0cmluZ30gW25hbWVdIE9wdGlvbmFsLiAgV2hlbiBhIG5hbWUgaXMgcGFzc2VkLCBwcmVzZXJ2ZXMgY29udGVudHMgYWNyb3NzIEhvdCBDb2RlIFB1c2hlc1xuICogQHBhcmFtIHtPYmplY3R9IFtpbml0aWFsVmFsdWVdIE9wdGlvbmFsLiAgVGhlIGRlZmF1bHQgdmFsdWVzIGZvciB0aGUgZGljdGlvbmFyeVxuICovXG5leHBvcnQgY2xhc3MgUmVhY3RpdmVEaWN0IHtcbiAgY29uc3RydWN0b3IoZGljdE5hbWUsIGRpY3REYXRhKSB7XG4gICAgLy8gdGhpcy5rZXlzOiBrZXkgLT4gdmFsdWVcbiAgICB0aGlzLmtleXMgPSB7fTtcblxuICAgIGlmIChkaWN0TmFtZSkge1xuICAgICAgLy8gbmFtZSBnaXZlbjsgbWlncmF0aW9uIHdpbGwgYmUgcGVyZm9ybWVkXG4gICAgICBpZiAodHlwZW9mIGRpY3ROYW1lID09PSAnc3RyaW5nJykge1xuICAgICAgICAvLyB0aGUgbm9ybWFsIGNhc2UsIGFyZ3VtZW50IGlzIGEgc3RyaW5nIG5hbWUuXG5cbiAgICAgICAgLy8gT25seSBydW4gbWlncmF0aW9uIGxvZ2ljIG9uIGNsaWVudCwgaXQgd2lsbCBjYXVzZVxuICAgICAgICAvLyBkdXBsaWNhdGUgbmFtZSBlcnJvcnMgb24gc2VydmVyIGR1cmluZyByZWxvYWRzLlxuICAgICAgICAvLyBfcmVnaXN0ZXJEaWN0Rm9yTWlncmF0ZSB3aWxsIHRocm93IGFuIGVycm9yIG9uIGR1cGxpY2F0ZSBuYW1lLlxuICAgICAgICBNZXRlb3IuaXNDbGllbnQgJiYgUmVhY3RpdmVEaWN0Ll9yZWdpc3RlckRpY3RGb3JNaWdyYXRlKGRpY3ROYW1lLCB0aGlzKTtcbiAgICAgICAgY29uc3QgbWlncmF0ZWREYXRhID0gTWV0ZW9yLmlzQ2xpZW50ICYmIFJlYWN0aXZlRGljdC5fbG9hZE1pZ3JhdGVkRGljdChkaWN0TmFtZSk7XG5cbiAgICAgICAgaWYgKG1pZ3JhdGVkRGF0YSkge1xuICAgICAgICAgIC8vIERvbid0IHN0cmluZ2lmeSBtaWdyYXRlZCBkYXRhXG4gICAgICAgICAgdGhpcy5rZXlzID0gbWlncmF0ZWREYXRhO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFVzZSBfc2V0T2JqZWN0IHRvIG1ha2Ugc3VyZSB2YWx1ZXMgYXJlIHN0cmluZ2lmaWVkXG4gICAgICAgICAgdGhpcy5fc2V0T2JqZWN0KGRpY3REYXRhIHx8IHt9KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLm5hbWUgPSBkaWN0TmFtZTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIGRpY3ROYW1lID09PSAnb2JqZWN0Jykge1xuICAgICAgICAvLyBiYWNrLWNvbXBhdCBjYXNlOiBkaWN0TmFtZSBpcyBhY3R1YWxseSBtaWdyYXRpb25EYXRhXG4gICAgICAgIC8vIFVzZSBfc2V0T2JqZWN0IHRvIG1ha2Ugc3VyZSB2YWx1ZXMgYXJlIHN0cmluZ2lmaWVkXG4gICAgICAgIHRoaXMuX3NldE9iamVjdChkaWN0TmFtZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aHJvdyBuZXcgRXJyb3IoXCJJbnZhbGlkIFJlYWN0aXZlRGljdCBhcmd1bWVudDogXCIgKyBkaWN0TmFtZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0eXBlb2YgZGljdERhdGEgPT09ICdvYmplY3QnKSB7XG4gICAgICB0aGlzLl9zZXRPYmplY3QoZGljdERhdGEpO1xuICAgIH1cblxuICAgIHRoaXMuYWxsRGVwcyA9IG5ldyBUcmFja2VyLkRlcGVuZGVuY3k7XG4gICAgdGhpcy5rZXlEZXBzID0ge307IC8vIGtleSAtPiBEZXBlbmRlbmN5XG4gICAgdGhpcy5rZXlWYWx1ZURlcHMgPSB7fTsgLy8ga2V5IC0+IERlcGVuZGVuY3lcbiAgfVxuXG4gIC8vIHNldCgpIGJlZ2FuIGFzIGEga2V5L3ZhbHVlIG1ldGhvZCwgYnV0IHdlIGFyZSBub3cgb3ZlcmxvYWRpbmcgaXRcbiAgLy8gdG8gdGFrZSBhbiBvYmplY3Qgb2Yga2V5L3ZhbHVlIHBhaXJzLCBzaW1pbGFyIHRvIGJhY2tib25lXG4gIC8vIGh0dHA6Ly9iYWNrYm9uZWpzLm9yZy8jTW9kZWwtc2V0XG4gIC8qKlxuICAgKiBAc3VtbWFyeSBTZXQgYSB2YWx1ZSBmb3IgYSBrZXkgaW4gdGhlIFJlYWN0aXZlRGljdC4gTm90aWZ5IGFueSBsaXN0ZW5lcnNcbiAgICogdGhhdCB0aGUgdmFsdWUgaGFzIGNoYW5nZWQgKGVnOiByZWRyYXcgdGVtcGxhdGVzLCBhbmQgcmVydW4gYW55XG4gICAqIFtgVHJhY2tlci5hdXRvcnVuYF0oI3RyYWNrZXJfYXV0b3J1bikgY29tcHV0YXRpb25zLCB0aGF0IGNhbGxlZFxuICAgKiBbYFJlYWN0aXZlRGljdC5nZXRgXSgjUmVhY3RpdmVEaWN0X2dldCkgb24gdGhpcyBga2V5YC4pXG4gICAqIEBsb2N1cyBDbGllbnRcbiAgICogQHBhcmFtIHtTdHJpbmd9IGtleSBUaGUga2V5IHRvIHNldCwgZWcsIGBzZWxlY3RlZEl0ZW1gXG4gICAqIEBwYXJhbSB7RUpTT05hYmxlIHwgdW5kZWZpbmVkfSB2YWx1ZSBUaGUgbmV3IHZhbHVlIGZvciBga2V5YFxuICAgKi9cbiAgc2V0KGtleU9yT2JqZWN0LCB2YWx1ZSkge1xuICAgIGlmICgodHlwZW9mIGtleU9yT2JqZWN0ID09PSAnb2JqZWN0JykgJiYgKHZhbHVlID09PSB1bmRlZmluZWQpKSB7XG4gICAgICAvLyBDYWxsZWQgYXMgYGRpY3Quc2V0KHsuLi59KWBcbiAgICAgIHRoaXMuX3NldE9iamVjdChrZXlPck9iamVjdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIC8vIHRoZSBpbnB1dCBpc24ndCBhbiBvYmplY3QsIHNvIGl0IG11c3QgYmUgYSBrZXlcbiAgICAvLyBhbmQgd2UgcmVzdW1lIHdpdGggdGhlIHJlc3Qgb2YgdGhlIGZ1bmN0aW9uXG4gICAgY29uc3Qga2V5ID0ga2V5T3JPYmplY3Q7XG5cbiAgICB2YWx1ZSA9IHN0cmluZ2lmeSh2YWx1ZSk7XG5cbiAgICBjb25zdCBrZXlFeGlzdGVkID0gaGFzT3duLmNhbGwodGhpcy5rZXlzLCBrZXkpO1xuICAgIGNvbnN0IG9sZFNlcmlhbGl6ZWRWYWx1ZSA9IGtleUV4aXN0ZWQgPyB0aGlzLmtleXNba2V5XSA6ICd1bmRlZmluZWQnO1xuICAgIGNvbnN0IGlzTmV3VmFsdWUgPSAodmFsdWUgIT09IG9sZFNlcmlhbGl6ZWRWYWx1ZSk7XG5cbiAgICB0aGlzLmtleXNba2V5XSA9IHZhbHVlO1xuXG4gICAgaWYgKGlzTmV3VmFsdWUgfHwgIWtleUV4aXN0ZWQpIHtcbiAgICAgIC8vIFVzaW5nIHRoZSBjaGFuZ2VkIHV0aWxpdHkgZnVuY3Rpb24gaGVyZSBiZWNhdXNlIHRoaXMuYWxsRGVwcyBtaWdodCBub3QgZXhpc3QgeWV0LFxuICAgICAgLy8gd2hlbiBzZXR0aW5nIGluaXRpYWwgZGF0YSBmcm9tIGNvbnN0cnVjdG9yXG4gICAgICBjaGFuZ2VkKHRoaXMuYWxsRGVwcyk7XG4gICAgfVxuXG4gICAgLy8gRG9uJ3QgdHJpZ2dlciBjaGFuZ2VzIHdoZW4gc2V0dGluZyBpbml0aWFsIGRhdGEgZnJvbSBjb25zdHJ1Y3RvcixcbiAgICAvLyB0aGlzLktleURlcHMgaXMgdW5kZWZpbmVkIGluIHRoaXMgY2FzZVxuICAgIGlmIChpc05ld1ZhbHVlICYmIHRoaXMua2V5RGVwcykge1xuICAgICAgY2hhbmdlZCh0aGlzLmtleURlcHNba2V5XSk7XG4gICAgICBpZiAodGhpcy5rZXlWYWx1ZURlcHNba2V5XSkge1xuICAgICAgICBjaGFuZ2VkKHRoaXMua2V5VmFsdWVEZXBzW2tleV1bb2xkU2VyaWFsaXplZFZhbHVlXSk7XG4gICAgICAgIGNoYW5nZWQodGhpcy5rZXlWYWx1ZURlcHNba2V5XVt2YWx1ZV0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBAc3VtbWFyeSBTZXQgYSB2YWx1ZSBmb3IgYSBrZXkgaWYgaXQgaGFzbid0IGJlZW4gc2V0IGJlZm9yZS5cbiAgICogT3RoZXJ3aXNlIHdvcmtzIGV4YWN0bHkgdGhlIHNhbWUgYXMgW2BSZWFjdGl2ZURpY3Quc2V0YF0oI1JlYWN0aXZlRGljdC1zZXQpLlxuICAgKiBAbG9jdXMgQ2xpZW50XG4gICAqIEBwYXJhbSB7U3RyaW5nfSBrZXkgVGhlIGtleSB0byBzZXQsIGVnLCBgc2VsZWN0ZWRJdGVtYFxuICAgKiBAcGFyYW0ge0VKU09OYWJsZSB8IHVuZGVmaW5lZH0gdmFsdWUgVGhlIG5ldyB2YWx1ZSBmb3IgYGtleWBcbiAgICovXG4gIHNldERlZmF1bHQoa2V5T3JPYmplY3QsIHZhbHVlKSB7XG4gICAgaWYgKCh0eXBlb2Yga2V5T3JPYmplY3QgPT09ICdvYmplY3QnKSAmJiAodmFsdWUgPT09IHVuZGVmaW5lZCkpIHtcbiAgICAgIC8vIENhbGxlZCBhcyBgZGljdC5zZXREZWZhdWx0KHsuLi59KWBcbiAgICAgIHRoaXMuX3NldERlZmF1bHRPYmplY3Qoa2V5T3JPYmplY3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICAvLyB0aGUgaW5wdXQgaXNuJ3QgYW4gb2JqZWN0LCBzbyBpdCBtdXN0IGJlIGEga2V5XG4gICAgLy8gYW5kIHdlIHJlc3VtZSB3aXRoIHRoZSByZXN0IG9mIHRoZSBmdW5jdGlvblxuICAgIGNvbnN0IGtleSA9IGtleU9yT2JqZWN0O1xuXG4gICAgaWYgKCEgaGFzT3duLmNhbGwodGhpcy5rZXlzLCBrZXkpKSB7XG4gICAgICB0aGlzLnNldChrZXksIHZhbHVlKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogQHN1bW1hcnkgR2V0IHRoZSB2YWx1ZSBhc3NpY2lhdGVkIHdpdGggYSBrZXkuIElmIGluc2lkZSBhIFtyZWFjdGl2ZVxuICAgKiBjb21wdXRhdGlvbl0oI3JlYWN0aXZpdHkpLCBpbnZhbGlkYXRlIHRoZSBjb21wdXRhdGlvbiB0aGUgbmV4dCB0aW1lIHRoZVxuICAgKiB2YWx1ZSBhc3NvY2lhdGVkIHdpdGggdGhpcyBrZXkgaXMgY2hhbmdlZCBieVxuICAgKiBbYFJlYWN0aXZlRGljdC5zZXRgXSgjUmVhY3RpdmVEaWN0LXNldCkuXG4gICAqIFRoaXMgcmV0dXJucyBhIGNsb25lIG9mIHRoZSB2YWx1ZSwgc28gaWYgaXQncyBhbiBvYmplY3Qgb3IgYW4gYXJyYXksXG4gICAqIG11dGF0aW5nIHRoZSByZXR1cm5lZCB2YWx1ZSBoYXMgbm8gZWZmZWN0IG9uIHRoZSB2YWx1ZSBzdG9yZWQgaW4gdGhlXG4gICAqIFJlYWN0aXZlRGljdC5cbiAgICogQGxvY3VzIENsaWVudFxuICAgKiBAcGFyYW0ge1N0cmluZ30ga2V5IFRoZSBrZXkgb2YgdGhlIGVsZW1lbnQgdG8gcmV0dXJuXG4gICAqL1xuICBnZXQoa2V5KSB7XG4gICAgdGhpcy5fZW5zdXJlS2V5KGtleSk7XG4gICAgdGhpcy5rZXlEZXBzW2tleV0uZGVwZW5kKCk7XG4gICAgcmV0dXJuIHBhcnNlKHRoaXMua2V5c1trZXldKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBAc3VtbWFyeSBUZXN0IGlmIHRoZSBzdG9yZWQgZW50cnkgZm9yIGEga2V5IGlzIGVxdWFsIHRvIGEgdmFsdWUuIElmIGluc2lkZSBhXG4gICAqIFtyZWFjdGl2ZSBjb21wdXRhdGlvbl0oI3JlYWN0aXZpdHkpLCBpbnZhbGlkYXRlIHRoZSBjb21wdXRhdGlvbiB0aGUgbmV4dFxuICAgKiB0aW1lIHRoZSB2YXJpYWJsZSBjaGFuZ2VzIHRvIG9yIGZyb20gdGhlIHZhbHVlLlxuICAgKiBAbG9jdXMgQ2xpZW50XG4gICAqIEBwYXJhbSB7U3RyaW5nfSBrZXkgVGhlIG5hbWUgb2YgdGhlIHNlc3Npb24gdmFyaWFibGUgdG8gdGVzdFxuICAgKiBAcGFyYW0ge1N0cmluZyB8IE51bWJlciB8IEJvb2xlYW4gfCBudWxsIHwgdW5kZWZpbmVkfSB2YWx1ZSBUaGUgdmFsdWUgdG9cbiAgICogdGVzdCBhZ2FpbnN0XG4gICAqL1xuICBlcXVhbHMoa2V5LCB2YWx1ZSkge1xuICAgIC8vIE1vbmdvLk9iamVjdElEIGlzIGluIHRoZSAnbW9uZ28nIHBhY2thZ2VcbiAgICBsZXQgT2JqZWN0SUQgPSBudWxsO1xuICAgIGlmIChQYWNrYWdlLm1vbmdvKSB7XG4gICAgICBPYmplY3RJRCA9IFBhY2thZ2UubW9uZ28uTW9uZ28uT2JqZWN0SUQ7XG4gICAgfVxuICAgIC8vIFdlIGRvbid0IGFsbG93IG9iamVjdHMgKG9yIGFycmF5cyB0aGF0IG1pZ2h0IGluY2x1ZGUgb2JqZWN0cykgZm9yXG4gICAgLy8gLmVxdWFscywgYmVjYXVzZSBKU09OLnN0cmluZ2lmeSBkb2Vzbid0IGNhbm9uaWNhbGl6ZSBvYmplY3Qga2V5XG4gICAgLy8gb3JkZXIuIChXZSBjYW4gbWFrZSBlcXVhbHMgaGF2ZSB0aGUgcmlnaHQgcmV0dXJuIHZhbHVlIGJ5IHBhcnNpbmcgdGhlXG4gICAgLy8gY3VycmVudCB2YWx1ZSBhbmQgdXNpbmcgRUpTT04uZXF1YWxzLCBidXQgd2Ugd29uJ3QgaGF2ZSBhIGNhbm9uaWNhbFxuICAgIC8vIGVsZW1lbnQgb2Yga2V5VmFsdWVEZXBzW2tleV0gdG8gc3RvcmUgdGhlIGRlcGVuZGVuY3kuKSBZb3UgY2FuIHN0aWxsIHVzZVxuICAgIC8vIFwiRUpTT04uZXF1YWxzKHJlYWN0aXZlRGljdC5nZXQoa2V5KSwgdmFsdWUpXCIuXG4gICAgLy9cbiAgICAvLyBYWFggd2UgY291bGQgYWxsb3cgYXJyYXlzIGFzIGxvbmcgYXMgd2UgcmVjdXJzaXZlbHkgY2hlY2sgdGhhdCB0aGVyZVxuICAgIC8vIGFyZSBubyBvYmplY3RzXG4gICAgaWYgKHR5cGVvZiB2YWx1ZSAhPT0gJ3N0cmluZycgJiZcbiAgICAgICAgdHlwZW9mIHZhbHVlICE9PSAnbnVtYmVyJyAmJlxuICAgICAgICB0eXBlb2YgdmFsdWUgIT09ICdib29sZWFuJyAmJlxuICAgICAgICB0eXBlb2YgdmFsdWUgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICAgICEodmFsdWUgaW5zdGFuY2VvZiBEYXRlKSAmJlxuICAgICAgICAhKE9iamVjdElEICYmIHZhbHVlIGluc3RhbmNlb2YgT2JqZWN0SUQpICYmXG4gICAgICAgIHZhbHVlICE9PSBudWxsKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJSZWFjdGl2ZURpY3QuZXF1YWxzOiB2YWx1ZSBtdXN0IGJlIHNjYWxhclwiKTtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZFZhbHVlID0gc3RyaW5naWZ5KHZhbHVlKTtcblxuICAgIGlmIChUcmFja2VyLmFjdGl2ZSkge1xuICAgICAgdGhpcy5fZW5zdXJlS2V5KGtleSk7XG5cbiAgICAgIGlmICghIGhhc093bi5jYWxsKHRoaXMua2V5VmFsdWVEZXBzW2tleV0sIHNlcmlhbGl6ZWRWYWx1ZSkpIHtcbiAgICAgICAgdGhpcy5rZXlWYWx1ZURlcHNba2V5XVtzZXJpYWxpemVkVmFsdWVdID0gbmV3IFRyYWNrZXIuRGVwZW5kZW5jeTtcbiAgICAgIH1cblxuICAgICAgdmFyIGlzTmV3ID0gdGhpcy5rZXlWYWx1ZURlcHNba2V5XVtzZXJpYWxpemVkVmFsdWVdLmRlcGVuZCgpO1xuICAgICAgaWYgKGlzTmV3KSB7XG4gICAgICAgIFRyYWNrZXIub25JbnZhbGlkYXRlKCgpID0+IHtcbiAgICAgICAgICAvLyBjbGVhbiB1cCBba2V5XVtzZXJpYWxpemVkVmFsdWVdIGlmIGl0J3Mgbm93IGVtcHR5LCBzbyB3ZSBkb24ndFxuICAgICAgICAgIC8vIHVzZSBPKG4pIG1lbW9yeSBmb3IgbiA9IHZhbHVlcyBzZWVuIGV2ZXJcbiAgICAgICAgICBpZiAoISB0aGlzLmtleVZhbHVlRGVwc1trZXldW3NlcmlhbGl6ZWRWYWx1ZV0uaGFzRGVwZW5kZW50cygpKSB7XG4gICAgICAgICAgICBkZWxldGUgdGhpcy5rZXlWYWx1ZURlcHNba2V5XVtzZXJpYWxpemVkVmFsdWVdO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgbGV0IG9sZFZhbHVlID0gdW5kZWZpbmVkO1xuICAgIGlmIChoYXNPd24uY2FsbCh0aGlzLmtleXMsIGtleSkpIHtcbiAgICAgIG9sZFZhbHVlID0gcGFyc2UodGhpcy5rZXlzW2tleV0pO1xuICAgIH1cbiAgICByZXR1cm4gRUpTT04uZXF1YWxzKG9sZFZhbHVlLCB2YWx1ZSk7XG4gIH1cblxuICAvKipcbiAgICogQHN1bW1hcnkgR2V0IGFsbCBrZXktdmFsdWUgcGFpcnMgYXMgYSBwbGFpbiBvYmplY3QuIElmIGluc2lkZSBhIFtyZWFjdGl2ZVxuICAgKiBjb21wdXRhdGlvbl0oI3JlYWN0aXZpdHkpLCBpbnZhbGlkYXRlIHRoZSBjb21wdXRhdGlvbiB0aGUgbmV4dCB0aW1lIHRoZVxuICAgKiB2YWx1ZSBhc3NvY2lhdGVkIHdpdGggYW55IGtleSBpcyBjaGFuZ2VkIGJ5XG4gICAqIFtgUmVhY3RpdmVEaWN0LnNldGBdKCNSZWFjdGl2ZURpY3Qtc2V0KS5cbiAgICogVGhpcyByZXR1cm5zIGEgY2xvbmUgb2YgZWFjaCB2YWx1ZSwgc28gaWYgaXQncyBhbiBvYmplY3Qgb3IgYW4gYXJyYXksXG4gICAqIG11dGF0aW5nIHRoZSByZXR1cm5lZCB2YWx1ZSBoYXMgbm8gZWZmZWN0IG9uIHRoZSB2YWx1ZSBzdG9yZWQgaW4gdGhlXG4gICAqIFJlYWN0aXZlRGljdC5cbiAgICogQGxvY3VzIENsaWVudFxuICAgKi9cbiAgYWxsKCkge1xuICAgIHRoaXMuYWxsRGVwcy5kZXBlbmQoKTtcbiAgICBsZXQgcmV0ID0ge307XG4gICAgT2JqZWN0LmtleXModGhpcy5rZXlzKS5mb3JFYWNoKGtleSA9PiB7XG4gICAgICByZXRba2V5XSA9IHBhcnNlKHRoaXMua2V5c1trZXldKTtcbiAgICB9KTtcbiAgICByZXR1cm4gcmV0O1xuICB9XG5cbiAgLyoqXG4gICAqIEBzdW1tYXJ5IHJlbW92ZSBhbGwga2V5LXZhbHVlIHBhaXJzIGZyb20gdGhlIFJlYWN0aXZlRGljdC4gTm90aWZ5IGFueVxuICAgKiBsaXN0ZW5lcnMgdGhhdCB0aGUgdmFsdWUgaGFzIGNoYW5nZWQgKGVnOiByZWRyYXcgdGVtcGxhdGVzLCBhbmQgcmVydW4gYW55XG4gICAqIFtgVHJhY2tlci5hdXRvcnVuYF0oI3RyYWNrZXJfYXV0b3J1bikgY29tcHV0YXRpb25zLCB0aGF0IGNhbGxlZFxuICAgKiBbYFJlYWN0aXZlRGljdC5nZXRgXSgjUmVhY3RpdmVEaWN0X2dldCkgb24gdGhpcyBga2V5YC4pXG4gICAqIEBsb2N1cyBDbGllbnRcbiAgICovXG4gIGNsZWFyKCkge1xuICAgIGNvbnN0IG9sZEtleXMgPSB0aGlzLmtleXM7XG4gICAgdGhpcy5rZXlzID0ge307XG5cbiAgICB0aGlzLmFsbERlcHMuY2hhbmdlZCgpO1xuXG4gICAgT2JqZWN0LmtleXMob2xkS2V5cykuZm9yRWFjaChrZXkgPT4ge1xuICAgICAgY2hhbmdlZCh0aGlzLmtleURlcHNba2V5XSk7XG4gICAgICBpZiAodGhpcy5rZXlWYWx1ZURlcHNba2V5XSkge1xuICAgICAgICBjaGFuZ2VkKHRoaXMua2V5VmFsdWVEZXBzW2tleV1bb2xkS2V5c1trZXldXSk7XG4gICAgICAgIGNoYW5nZWQodGhpcy5rZXlWYWx1ZURlcHNba2V5XVsndW5kZWZpbmVkJ10pO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgLyoqXG4gICAqIEBzdW1tYXJ5IHJlbW92ZSBhIGtleS12YWx1ZSBwYWlyIGZyb20gdGhlIFJlYWN0aXZlRGljdC4gTm90aWZ5IGFueSBsaXN0ZW5lcnNcbiAgICogdGhhdCB0aGUgdmFsdWUgaGFzIGNoYW5nZWQgKGVnOiByZWRyYXcgdGVtcGxhdGVzLCBhbmQgcmVydW4gYW55XG4gICAqIFtgVHJhY2tlci5hdXRvcnVuYF0oI3RyYWNrZXJfYXV0b3J1bikgY29tcHV0YXRpb25zLCB0aGF0IGNhbGxlZFxuICAgKiBbYFJlYWN0aXZlRGljdC5nZXRgXSgjUmVhY3RpdmVEaWN0X2dldCkgb24gdGhpcyBga2V5YC4pXG4gICAqIEBsb2N1cyBDbGllbnRcbiAgICogQHBhcmFtIHtTdHJpbmd9IGtleSBUaGUga2V5IHRvIGRlbGV0ZSwgZWcsIGBzZWxlY3RlZEl0ZW1gXG4gICAqL1xuICBkZWxldGUoa2V5KSB7XG4gICAgbGV0IGRpZFJlbW92ZSA9IGZhbHNlO1xuXG4gICAgaWYgKGhhc093bi5jYWxsKHRoaXMua2V5cywga2V5KSkge1xuICAgICAgY29uc3Qgb2xkVmFsdWUgPSB0aGlzLmtleXNba2V5XTtcbiAgICAgIGRlbGV0ZSB0aGlzLmtleXNba2V5XTtcbiAgICAgIGNoYW5nZWQodGhpcy5rZXlEZXBzW2tleV0pO1xuICAgICAgaWYgKHRoaXMua2V5VmFsdWVEZXBzW2tleV0pIHtcbiAgICAgICAgY2hhbmdlZCh0aGlzLmtleVZhbHVlRGVwc1trZXldW29sZFZhbHVlXSk7XG4gICAgICAgIGNoYW5nZWQodGhpcy5rZXlWYWx1ZURlcHNba2V5XVsndW5kZWZpbmVkJ10pO1xuICAgICAgfVxuICAgICAgdGhpcy5hbGxEZXBzLmNoYW5nZWQoKTtcbiAgICAgIGRpZFJlbW92ZSA9IHRydWU7XG4gICAgfVxuICAgIHJldHVybiBkaWRSZW1vdmU7XG4gIH1cblxuICAvKipcbiAgICogQHN1bW1hcnkgQ2xlYXIgYWxsIHZhbHVlcyBmcm9tIHRoZSByZWFjdGl2ZURpY3QgYW5kIHByZXZlbnQgaXQgZnJvbSBiZWluZ1xuICAgKiBtaWdyYXRlZCBvbiBhIEhvdCBDb2RlIFB1c2hlcy4gTm90aWZ5IGFueSBsaXN0ZW5lcnNcbiAgICogdGhhdCB0aGUgdmFsdWUgaGFzIGNoYW5nZWQgKGVnOiByZWRyYXcgdGVtcGxhdGVzLCBhbmQgcmVydW4gYW55XG4gICAqIFtgVHJhY2tlci5hdXRvcnVuYF0oI3RyYWNrZXJfYXV0b3J1bikgY29tcHV0YXRpb25zLCB0aGF0IGNhbGxlZFxuICAgKiBbYFJlYWN0aXZlRGljdC5nZXRgXSgjUmVhY3RpdmVEaWN0X2dldCkgb24gdGhpcyBga2V5YC4pXG4gICAqIEBsb2N1cyBDbGllbnRcbiAgICovXG4gIGRlc3Ryb3koKSB7XG4gICAgdGhpcy5jbGVhcigpO1xuICAgIGlmICh0aGlzLm5hbWUgJiYgaGFzT3duLmNhbGwoUmVhY3RpdmVEaWN0Ll9kaWN0c1RvTWlncmF0ZSwgdGhpcy5uYW1lKSkge1xuICAgICAgZGVsZXRlIFJlYWN0aXZlRGljdC5fZGljdHNUb01pZ3JhdGVbdGhpcy5uYW1lXTtcbiAgICB9XG4gIH1cblxuICBfc2V0T2JqZWN0KG9iamVjdCkge1xuICAgIE9iamVjdC5rZXlzKG9iamVjdCkuZm9yRWFjaChrZXkgPT4ge1xuICAgICAgdGhpcy5zZXQoa2V5LCBvYmplY3Rba2V5XSk7XG4gICAgfSk7XG4gIH1cblxuICBfc2V0RGVmYXVsdE9iamVjdChvYmplY3QpIHtcbiAgICBPYmplY3Qua2V5cyhvYmplY3QpLmZvckVhY2goa2V5ID0+IHtcbiAgICAgIHRoaXMuc2V0RGVmYXVsdChrZXksIG9iamVjdFtrZXldKTtcbiAgICB9KTtcbiAgfVxuXG4gIF9lbnN1cmVLZXkoa2V5KSB7XG4gICAgaWYgKCEoa2V5IGluIHRoaXMua2V5RGVwcykpIHtcbiAgICAgIHRoaXMua2V5RGVwc1trZXldID0gbmV3IFRyYWNrZXIuRGVwZW5kZW5jeTtcbiAgICAgIHRoaXMua2V5VmFsdWVEZXBzW2tleV0gPSB7fTtcbiAgICB9XG4gIH1cblxuICAvLyBHZXQgYSBKU09OIHZhbHVlIHRoYXQgY2FuIGJlIHBhc3NlZCB0byB0aGUgY29uc3RydWN0b3IgdG9cbiAgLy8gY3JlYXRlIGEgbmV3IFJlYWN0aXZlRGljdCB3aXRoIHRoZSBzYW1lIGNvbnRlbnRzIGFzIHRoaXMgb25lXG4gIF9nZXRNaWdyYXRpb25EYXRhKCkge1xuICAgIC8vIFhYWCBzYW5pdGl6ZSBhbmQgbWFrZSBzdXJlIGl0J3MgSlNPTmlibGU/XG4gICAgcmV0dXJuIHRoaXMua2V5cztcbiAgfVxufVxuIl19
