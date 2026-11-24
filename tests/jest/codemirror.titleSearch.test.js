const searchTitles = require( '../../resources/codemirror.titleSearch.js' );

describe( 'searchTitles', () => {
	let get;
	const mockResponse = ( response ) => {
		const request = Promise.resolve( response );
		request.abort = jest.fn();
		get.mockReturnValue( request );
		return request;
	};

	beforeEach( () => {
		get = jest.spyOn( mw.Api.prototype, 'get' );
	} );

	afterEach( () => {
		get.mockRestore();
	} );

	it( 'should use opensearch', async () => {
		mockResponse( [ '', [ 'Foo', 'Foobar' ] ] );
		expect( await searchTitles( 'Foo' ) ).toStrictEqual( [ 'Foo', 'Foobar' ] );
		expect( get ).toHaveBeenCalledWith(
			{ action: 'opensearch', search: 'Foo', namespace: 0, limit: 10 }
		);
	} );

	it( 'should stop the previous search and let the caller stop this one', () => {
		const request = mockResponse( [ '', [] ] );
		mw.Api.prototype.abort.mockClear();
		const titles = searchTitles( 'Foo' );
		expect( mw.Api.prototype.abort ).toHaveBeenCalledTimes( 1 );
		titles.abort();
		expect( request.abort ).toHaveBeenCalledTimes( 1 );
	} );
} );
