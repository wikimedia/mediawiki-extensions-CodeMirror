/* eslint-disable-next-line n/no-missing-require */
const { foldedRanges } = require( 'ext.CodeMirror.lib' );
const CodeMirror = require( '../../../resources/codemirror.js' );
const { mediawiki } = require( '../../../resources/modes/mediawiki/codemirror.mediawiki.js' );

describe( 'CodeMirrorMediaWiki code folding', () => {
	it( 'folds all with Ctrl-Alt-[ when a folded tag is inside another', () => {
		const textarea = document.createElement( 'textarea' );
		document.body.appendChild( textarea );
		const cm = new CodeMirror( textarea, mediawiki() );
		cm.initialize();
		cm.textSelection.setContents(
			'{{foo|1={{bar|<p>{{baz|[[link]]}}}}}}<nowiki>plain text</nowiki><ref><nowiki>&lt;</nowiki></ref>'
		);
		const event = new KeyboardEvent( 'keydown', {
			key: '[',
			keyCode: 219,
			ctrlKey: true,
			altKey: true,
			bubbles: true,
			cancelable: true
		} );
		cm.view.contentDOM.dispatchEvent( event );
		const ranges = [];
		foldedRanges( cm.view.state ).between( 0, cm.view.state.doc.length, ( from, to ) => {
			ranges.push( [ from, to ] );
		} );
		expect( event.defaultPrevented ).toBe( true );
		expect( ranges ).toEqual( [ [ 6, 35 ], [ 45, 55 ], [ 69, 90 ], [ 77, 81 ] ] );
	} );
} );
