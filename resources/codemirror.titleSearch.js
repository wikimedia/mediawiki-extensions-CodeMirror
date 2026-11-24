let api;

/**
 * Search for pages whose titles start with the given text, as the search box of the wiki does.
 * A new search stops the search before it, so a slow request does not hold up the next one.
 *
 * @param {string} search
 * @param {number} [namespace=0]
 * @return {Promise<string[]>} The full page titles. The promise has an `abort()` method.
 * @internal
 * @ignore
 */
const searchTitles = ( search, namespace = 0 ) => {
	api = api || new mw.Api( { parameters: { formatversion: 2 } } );
	api.abort();
	const request = api.get( { action: 'opensearch', search, namespace, limit: 10 } );
	const titles = Promise.resolve( request ).then( ( response ) => response[ 1 ] );
	titles.abort = () => request.abort();
	return titles;
};

module.exports = searchTitles;
