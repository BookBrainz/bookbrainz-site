/*
 * Copyright (C) 2026  Ansh Goyal
 *
 * This program is free software; you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation; either version 2 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License along
 * with this program; if not, write to the Free Software Foundation, Inc.,
 * 51 Franklin Street, Fifth Floor, Boston, MA 02110-1301 USA.
 */

import {RouterProvider, createMemoryRouter} from 'react-router';
import {act, render, waitFor} from '@testing-library/react';
import React from 'react';
import {expect} from 'chai';
import {spy} from 'sinon';
import {useDebouncedSubmit} from '../../../../src/client/hooks/use-debounced-submit';


const DELAY = 50;
let submitLater;

function SearchForm() {
	submitLater = useDebouncedSubmit(DELAY);
	return <form action="/search" method="get"><input defaultValue="tolkien" name="q"/></form>;
}

function renderForm() {
	const loader = spy(() => null);
	const router = createMemoryRouter([{element: <SearchForm/>, id: 'search', loader, path: '/search'}], {
		hydrationData: {loaderData: {search: null}}, initialEntries: ['/search']
	});
	const view = render(<RouterProvider router={router}/>);
	return {form: view.container.querySelector('form'), loader, router, unmount: view.unmount};
}

function pause() {
	return new Promise((resolve) => {
		setTimeout(resolve, DELAY * 2);
	});
}

describe('useDebouncedSubmit', () => {
	it('submits the given form once after the pause, replacing the history entry', async () => {
		const {form, loader, router} = renderForm();
		act(() => {
			submitLater(form);
			submitLater(form);
		});
		expect(loader.called).to.be.false;
		await waitFor(() => expect(router.state.location.search).to.equal('?q=tolkien'));
		await act(pause);
		expect(loader.calledOnce).to.be.true;
		expect(router.state.historyAction).to.equal('REPLACE');
	});

	it('drops a pending submit on unmount', async () => {
		const {form, loader, router, unmount} = renderForm();
		act(() => {
			submitLater(form);
		});
		unmount();
		await pause();
		expect(loader.called).to.be.false;
		expect(router.state.location.search).to.equal('');
	});
});
