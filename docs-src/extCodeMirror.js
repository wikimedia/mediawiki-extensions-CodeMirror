'use strict';

/**
 * Stand-in for the ext.CodeMirror module. The wikitext mode only takes the title search from it.
 */
module.exports = {
	searchTitles: require( '../resources/codemirror.titleSearch.js' )
};
