/*
 * Copyright (C) 2015       Ben Ockmore
 *               2015-2016  Sean Burke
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
import type {EditorProfile, Gender, TitleUnlock} from '../../../common/types/site';
import React, {useCallback, useState} from 'react';
import LoadingSpinner from '../loading-spinner';
import ReactSelect from 'react-select';
import SearchSelect from '../../entity-editor/common/entity-search-field-option';
import ValidationLabel from '../../entity-editor/common/validation-label';
import {entityToOption} from '../../helpers/entity';
import {injectDefaultAliasName} from '../../helpers/utils';
import {postJSON} from '../../helpers/post-json';
import {useTranslation} from 'react-i18next';


const {Alert, Button, Col, Card, Form, Row} = bootstrap;

type Props = {
	editor: EditorProfile,
	genders: Gender[],
	titles: TitleUnlock[]
};

function getTitleLabel(option: TitleUnlock) {
	return option.title.title;
}

function getTitleValue(option: TitleUnlock) {
	return String(option.id);
}

function getGenderLabel(option: Gender) {
	return option.name;
}

function getGenderValue(option: Gender) {
	return String(option.id);
}

export default function ProfileForm({editor, genders, titles}: Props) {
	const {t: translate} = useTranslation();
	const [name, setName] = useState(editor.name);
	const [bio, setBio] = useState(editor.bio);
	const [areaId, setAreaId] = useState(editor.area?.id ?? null);
	const [genderId, setGenderId] = useState(editor.gender?.id ?? null);
	const [titleId, setTitleId] = useState(editor.titleUnlockId);
	const [error, setError] = useState<string | null>(null);
	const [waiting, setWaiting] = useState(false);

	const valid = name.trim().length > 0;
	const hasChanged = (editor.area?.id ?? null) !== areaId ||
		editor.bio !== bio ||
		(editor.gender?.id ?? null) !== genderId ||
		editor.name !== name ||
		editor.titleUnlockId !== titleId;

	const handleSubmit = useCallback(async (event: React.FormEvent) => {
		event.preventDefault();
		if (!valid || !hasChanged) {
			return;
		}
		const data = {
			areaId,
			bio: bio.trim(),
			genderId,
			id: editor.id,
			name: name.trim(),
			title: titleId
		};
		setError(null);
		setWaiting(true);
		const result = await postJSON('/editor/edit/handler', data);
		if (result.ok) {
			window.location.href = `/editor/${editor.id}`;
			return;
		}
		setError(result.error ?? translate('common.somethingWentWrong'));
		setWaiting(false);
	}, [areaId, bio, editor.id, genderId, hasChanged, name, titleId, translate, valid]);

	const handleNameChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
		setName(event.target.value);
	}, []);

	const handleBioChange = useCallback((event: React.ChangeEvent<HTMLTextAreaElement>) => {
		setBio(event.target.value);
	}, []);

	const handleGenderChange = useCallback((option: Gender | null) => {
		setGenderId(option?.id ?? null);
	}, []);

	const handleTitleChange = useCallback((option: TitleUnlock | null) => {
		setTitleId(option?.id ?? null);
	}, []);

	const handleAreaChange = useCallback((option: Record<string, unknown> | Record<string, unknown>[] | null) => {
		const id = option && !Array.isArray(option) ? option.id : null;
		setAreaId(typeof id === 'number' ? id : null);
	}, []);

	const transformedArea = injectDefaultAliasName(editor.area ?? null);

	return (
		<div>
			<Row className="margin-top-2">
				{waiting && <LoadingSpinner/>}
				<Col lg={{offset: 2, span: 8}}>
					<form onSubmit={handleSubmit}>
						<Card>
							<Card.Header as="h3">
								{translate('pages.profile.editHeading')}
							</Card.Header>
							<Card.Body>
								<Form.Group>
									<Form.Label>
										<ValidationLabel error={!valid}>
											{translate('common.displayName')}
										</ValidationLabel>
									</Form.Label>
									<Form.Control
										name="name"
										type="text"
										value={name}
										onChange={handleNameChange}
									/>
									<Form.Text muted>{translate('common.required')}</Form.Text>
								</Form.Group>
								<Form.Group>
									<Form.Label>{translate('common.bio')}</Form.Label>
									<Form.Control
										as="textarea"
										name="bio"
										value={bio}
										onChange={handleBioChange}
									/>
								</Form.Group>
								{titles.length > 0 &&
									<Form.Group>
										<Form.Label>{translate('common.title')}</Form.Label>
										<ReactSelect
											classNamePrefix="react-select"
											getOptionLabel={getTitleLabel}
											getOptionValue={getTitleValue}
											instanceId="title"
											options={titles}
											placeholder={translate('pages.profile.selectTitlePlaceholder')}
											value={titles.filter((option) => option.id === titleId)}
											onChange={handleTitleChange}
										/>
									</Form.Group>
								}
								<SearchSelect
									defaultValue={entityToOption(transformedArea, translate)}
									label={translate('common.area')}
									placeholder={translate('pages.profile.selectAreaPlaceholder')}
									type="area"
									onChange={handleAreaChange}
								/>
								<Form.Group>
									<Form.Label>{translate('common.gender')}</Form.Label>
									<ReactSelect
										classNamePrefix="react-select"
										getOptionLabel={getGenderLabel}
										getOptionValue={getGenderValue}
										options={genders}
										placeholder={translate('pages.profile.selectGenderPlaceholder')}
										value={genders.filter((option) => option.id === genderId)}
										onChange={handleGenderChange}
									/>
								</Form.Group>
								{error && <Alert variant="danger">{error}</Alert>}
							</Card.Body>
							<Card.Footer>
								<Button
									disabled={!valid || !hasChanged || waiting}
									type="submit"
									variant="success"
								>
									{translate('common.button.saveChanges')}
								</Button>
							</Card.Footer>
						</Card>
					</form>
				</Col>
			</Row>
		</div>
	);
}
