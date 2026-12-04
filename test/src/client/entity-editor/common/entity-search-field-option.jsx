// eslint-disable-next-line import/no-unassigned-import
import '../../../../test-helpers/setup';
import {act, cleanup, fireEvent, render, screen} from '@testing-library/react';
import {restore, spy, stub, useFakeTimers} from 'sinon';
import EntitySearchFieldOption from '../../../../../src/client/entity-editor/common/entity-search-field-option';
import React from 'react';
import {RecentlyUsed} from '../../../../../src/client/unified-form/common/recently-used';
import {expect} from 'chai';
import request from 'superagent';


describe('EntitySearchFieldOption', () => {
	const bbid = '936ee998-8e46-4710-970b-06d2ef409248';
	const editionGroup = {
		aliasSet: {aliases: [{name: 'Alternate Title'}]},
		bbid,
		defaultAlias: {name: 'Original Title'},
		type: 'EditionGroup'
	};
	let clock;
	let get;
	let onChange;

	beforeEach(() => {
		clock = useFakeTimers({toFake: ['Date', 'setTimeout', 'clearTimeout']});
		get = stub(request, 'get');
		stub(RecentlyUsed, 'addItem');
		onChange = spy();
		render(<EntitySearchFieldOption type={['EditionGroup']} onChange={onChange}/>);
	});

	afterEach(() => {
		cleanup();
		restore();
	});

	async function searchFor(value) {
		const input = screen.getByRole('textbox');
		fireEvent.focus(input);
		fireEvent.change(input, {target: {value}});
		await act(() => clock.tickAsync(1000));
	}

	it('selects an edition group from its BookBrainz URL', async () => {
		get.withArgs(`/search/entity/${bbid}`).resolves({body: editionGroup});
		get.withArgs('/search/autocomplete').returns({query: stub().resolves({body: []})});

		await searchFor(`https://bookbrainz.org/edition-group/${bbid}`);

		expect(onChange.calledOnce).to.be.true;
		expect(onChange.firstCall.args[0]).to.include({id: bbid, text: 'Original Title', type: 'EditionGroup'});
	});

	it('lets users select a result found by an alternate title', async () => {
		const autocomplete = stub().resolves({body: []});
		autocomplete.withArgs({q: 'Alternate Title', type: ['EditionGroup']}).resolves({body: [editionGroup]});
		get.withArgs('/search/autocomplete').returns({query: autocomplete});

		await searchFor('Alternate Title');
		fireEvent.click(screen.getByText('Original Title'));

		expect(onChange.calledOnce).to.be.true;
		expect(onChange.firstCall.args[0]).to.include({id: bbid, text: 'Original Title', type: 'EditionGroup'});
	});
});
