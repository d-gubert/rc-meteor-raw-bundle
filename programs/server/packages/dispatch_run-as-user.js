Package["core-runtime"].queue("dispatch:run-as-user",function () {/* Imports */
var Meteor = Package.meteor.Meteor;
var global = Package.meteor.global;
var meteorEnv = Package.meteor.meteorEnv;
var EmitterPromise = Package.meteor.EmitterPromise;
var check = Package.check.check;
var Match = Package.check.Match;
var _ = Package.underscore._;
var MongoInternals = Package.mongo.MongoInternals;
var Mongo = Package.mongo.Mongo;
var CollectionExtensions = Package.mongo.CollectionExtensions;
var DDP = Package['ddp-client'].DDP;
var DDPServer = Package['ddp-server'].DDPServer;
var LocalCollection = Package.minimongo.LocalCollection;
var Minimongo = Package.minimongo.Minimongo;

(function(){

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                //
// packages/dispatch_run-as-user/lib/common.js                                                                    //
//                                                                                                                //
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                  //
/**
 * Run as a user
 * @param  {String} userId The id of user to run as
 * @param  {Function} f      Function to run as user
 * @return {Any} Returns function result
 */
Meteor.runAsUser = function (userId, f) {
	var currentInvocation = DDP._CurrentInvocation.get();

	// Create a new method invocation
	var invocation = new DDPCommon.MethodInvocation(
		currentInvocation
			? currentInvocation
			: {
					connection: null,
				},
	);

	// Now run as user on this invocation
	invocation.setUserId(userId);

	return DDP._CurrentInvocation.withValue(invocation, function () {
		return f.apply(invocation, [userId]);
	});
};

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}).call(this);






(function(){

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
//                                                                                                                //
// packages/dispatch_run-as-user/lib/collection.overwrites.js                                                     //
//                                                                                                                //
////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
                                                                                                                  //
// TODO: Remove this after meteor fixes the issue
// This override fixes a recent issue introduced after the update to Meteor 3.0
// MinimongoCollection.remove(query) where `query` has `_id: { $in: Array }` removes only the first found record.
LocalCollection.prototype['_eachPossiblyMatchingDocAsync'] = async function (selector, fn) {
	const specificIds = LocalCollection._idsMatchedBySelector(selector);

	if (specificIds) {
		for (const id of specificIds) {
			const doc = this._docs.get(id);

			if (doc && (await fn(doc, id)) === false) {
				// Changed from `!fn(doc,id)`
				break;
			}
		}
	} else {
		await this._docs.forEachAsync(fn);
	}
};

LocalCollection.prototype['_eachPossiblyMatchingDocSync'] = function (selector, fn) {
	const specificIds = LocalCollection._idsMatchedBySelector(selector);

	if (specificIds) {
		for (const id of specificIds) {
			const doc = this._docs.get(id);

			if (doc && fn(doc, id) === false) {
				// Changed from `!fn(doc,id)`
				break;
			}
		}
	} else {
		this._docs.forEach(fn);
	}
};

////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

}).call(this);


/* Exports */
return {

}});
