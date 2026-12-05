const CodeMirrorWorker = require( '../../resources/workers/codemirror.worker.js' );

describe( 'CodeMirrorWorker', () => {
	it( 'runs a callback once when it creates the worker during dequeue', async () => {
		const worker = new CodeMirrorWorker( 'queue-worker-creation' );
		const callback = jest.fn( ( instance ) => {
			instance.setConfig( {} );
		} );
		worker.onload( callback );
		await worker.dequeue();
		expect( callback ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'waits for the active callback and processes callbacks added while waiting', async () => {
		const worker = new CodeMirrorWorker( 'queue-waiting' );
		let release;
		const pending = new Promise( ( resolve ) => {
			release = resolve;
		} );
		const first = jest.fn( () => pending );
		const added = jest.fn();
		worker.onload( first );
		expect( worker.worker ).toBeDefined();
		await Promise.resolve();
		const draining = worker.dequeue();
		const finished = jest.fn();
		draining.then( finished );
		await Promise.resolve();
		expect( finished ).not.toHaveBeenCalled();
		worker.onload( added );
		release();
		await draining;
		expect( first ).toHaveBeenCalledTimes( 1 );
		expect( added ).toHaveBeenCalledTimes( 1 );
		expect( finished ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'continues after a callback throws', async () => {
		const worker = new CodeMirrorWorker( 'queue-error' );
		const error = new Error( 'callback failed' );
		const next = jest.fn();
		worker.onload( () => {
			throw error;
		} );
		worker.onload( next );
		expect( worker.worker ).toBeDefined();
		await worker.dequeue();
		expect( mw.log.error ).toHaveBeenCalledWith( error );
		expect( next ).toHaveBeenCalledTimes( 1 );
	} );

	it( 'stays busy while a callback that creates the worker is waiting', async () => {
		const worker = new CodeMirrorWorker( 'queue-reentry' );
		let release;
		const pending = new Promise( ( resolve ) => {
			release = resolve;
		} );
		const first = jest.fn( async ( instance ) => {
			instance.setConfig( {} );
			await pending;
		} );
		const second = jest.fn();
		worker.onload( first );
		worker.onload( second );
		const draining = worker.dequeue();
		await new Promise( ( resolve ) => {
			setTimeout( resolve );
		} );
		expect( worker.dequeueing ).toBeTruthy();
		const finished = jest.fn();
		draining.then( finished );
		await new Promise( ( resolve ) => {
			setTimeout( resolve );
		} );
		expect( finished ).not.toHaveBeenCalled();
		release();
		await draining;
		expect( finished ).toHaveBeenCalledTimes( 1 );
		expect( first ).toHaveBeenCalledTimes( 1 );
		expect( second ).toHaveBeenCalledTimes( 1 );
	} );
} );
