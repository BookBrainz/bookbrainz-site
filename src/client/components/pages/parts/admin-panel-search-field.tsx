/*
 * Copyright (C) 2023 Shivam Awasthi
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

import {Button, Col, Form, InputGroup, Row} from 'react-bootstrap';
import React, {useCallback, useEffect, useRef} from 'react';
import {Form as RouterForm, useSearchParams} from 'react-router';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faSearch} from '@fortawesome/free-solid-svg-icons';
import {useDebouncedSubmit} from '../../../hooks/use-debounced-submit';


// How long the field waits after typing before it searches
const SEARCH_DELAY = 1000;

// A search form for /admin-panel: pressing enter searches at once, typing searches after a pause
export default function AdminPanelSearchField({query}: {query: string}) {
	const [searchParams] = useSearchParams();
	const submitLater = useDebouncedSubmit(SEARCH_DELAY);
	const inputRef = useRef<HTMLInputElement>(null);
	const size = searchParams.get('size');

	// The input is uncontrolled so typing does not render the page; it follows the address on back and forward
	useEffect(() => {
		if (inputRef.current && inputRef.current.value !== query) {
			inputRef.current.value = query;
		}
	}, [query]);

	// Pressing enter searches at once, so a pending search is dropped
	const handleSubmit = submitLater.cancel;

	const handleTextChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
		const {form, value} = event.currentTarget;
		if (form && !value.match(/^ +$/)) {
			submitLater(form);
		}
	}, [submitLater]);

	return (
		<Row>
			<Col lg={{offset: 3, span: 6}}>
				<RouterForm
					action="/admin-panel"
					className="form-horizontal whole-page-form"
					method="get"
					role="search"
					onSubmit={handleSubmit}
				>
					<Form.Group>
						<InputGroup>
							<Form.Control
								aria-label="Search"
								defaultValue={query}
								name="q"
								ref={inputRef}
								type="text"
								onChange={handleTextChange}
							/>
							<InputGroup.Append>
								<Button
									block
									type="submit"
									variant="success"
								>
									<FontAwesomeIcon icon={faSearch}/>&nbsp;Search
								</Button>
							</InputGroup.Append>
						</InputGroup>
					</Form.Group>
					{size && <input name="size" type="hidden" value={size}/>}
				</RouterForm>
			</Col>
		</Row>
	);
}
