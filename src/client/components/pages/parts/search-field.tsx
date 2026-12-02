/*
 * Copyright (C) 2015  Ohm Patel
 *               2016  Sean Burke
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

import * as bootstrap from 'react-bootstrap';
import React, {useCallback, useEffect, useRef} from 'react';
import {Form as RouterForm, useSearchParams, useSubmit} from 'react-router';
import {camelCase, snakeCase} from 'lodash';
import {ENTITY_TYPES} from 'bookbrainz-data/lib/types/entity';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faSearch} from '@fortawesome/free-solid-svg-icons';
import {genEntityIconHTMLElement} from '../../../helpers/entity-icon';
import {useDebouncedSubmit} from '../../../hooks/use-debounced-submit';
import {useTranslation} from 'react-i18next';


const {Button, Col, Dropdown, DropdownButton, InputGroup, Form, Row} = bootstrap;

// How long the field waits after typing before it searches
const SEARCH_DELAY = 2000;

type Props = {
	query: string,
	type: string
};

// A search form for /search: pressing enter or choosing a type searches at once, typing searches after a pause
export default function SearchField({query, type}: Props) {
	const {t: translate} = useTranslation();
	const [searchParams] = useSearchParams();
	const submit = useSubmit();
	const submitLater = useDebouncedSubmit(SEARCH_DELAY);
	const formRef = useRef<HTMLFormElement>(null);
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

	// The hidden type input still holds the type of the address, so the chosen one replaces it in the submitted data
	const handleTypeSelect = useCallback((eventKey: string | null) => {
		if (formRef.current && eventKey) {
			const formData = new FormData(formRef.current);
			formData.set('type', snakeCase(eventKey));
			submitLater.cancel();
			submit(formData);
		}
	}, [submit, submitLater]);

	const dropdownTitle = !type || type === 'all_entities' ?
		translate('common.allEntities') :
		translate(`common.entityType.${camelCase(type)}`);

	return (
		<Row>
			<Col lg={{offset: 3, span: 6}}>
				<RouterForm
					action="/search"
					className="form-horizontal whole-page-form"
					method="get"
					ref={formRef}
					role="search"
					onSubmit={handleSubmit}
				>
					<Form.Group>
						<InputGroup>
							<Form.Control
								aria-label={translate('common.button.search')}
								defaultValue={query}
								name="q"
								ref={inputRef}
								type="text"
								onChange={handleTextChange}
							/>
							<InputGroup.Append>
								<DropdownButton
									as={InputGroup.Append}
									id="entity-type-select"
									title={dropdownTitle}
									variant="secondary"
									onSelect={handleTypeSelect}
								>
									{ENTITY_TYPES.map((entityType) => (
										<Dropdown.Item
											eventKey={entityType}
											key={entityType}
										>
											{genEntityIconHTMLElement(entityType)}
											{translate(`common.entityType.${camelCase(entityType)}`)}
										</Dropdown.Item>
									))}
									<Dropdown.Divider/>
									<Dropdown.Item
										eventKey="all_entities"
										key="allEntities"
									>
										{translate('common.allEntities')}
									</Dropdown.Item>

									<Dropdown.Divider/>
									<Dropdown.Item
										eventKey="editor"
										key="editor"
									>
										{genEntityIconHTMLElement('Editor')}
										{translate('common.entityType.editor')}
									</Dropdown.Item>
									<Dropdown.Item
										eventKey="collection"
										key="collection"
									>
										{genEntityIconHTMLElement('Collection')}
										{translate('common.entityType.collection')}
									</Dropdown.Item>
								</DropdownButton>
								<Button
									block
									type="submit"
									variant="success"
								>
									<FontAwesomeIcon icon={faSearch}/>&nbsp;{translate('common.button.search')}
								</Button>
							</InputGroup.Append>
						</InputGroup>
					</Form.Group>
					{type && <input name="type" type="hidden" value={snakeCase(type)}/>}
					{size && <input name="size" type="hidden" value={size}/>}
				</RouterForm>
			</Col>
		</Row>
	);
}
