/*
 * Copyright (C) 2015  Annie Zhou
 *               2016  Sean Burke
 *               2016  Ben Ockmore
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
import React, {useCallback, useState} from 'react';
import type {Gender} from '../../../common/types/site';
import LoadingSpinner from '../loading-spinner';
import ReactSelect from 'react-select';
import {postJSON} from '../../helpers/post-json';
import {useTranslation} from 'react-i18next';


const {Alert, Button, Col, Form, Row} = bootstrap;

type Props = {
	gender?: Gender,
	genders: Gender[],
	name?: string
};

function getGenderLabel(option: Gender) {
	return option.name;
}

function getGenderValue(option: Gender) {
	return String(option.id);
}

// The state starts from the missing name and gender, so they need no defaults
// eslint-disable-next-line react/require-default-props
export default function RegistrationForm({gender, genders, name}: Props) {
	const {t: translate} = useTranslation();
	const [displayName, setDisplayName] = useState(name ?? '');
	const [selectedGender, setSelectedGender] = useState(gender ?? null);
	const [error, setError] = useState<string | null>(null);
	const [waiting, setWaiting] = useState(false);

	const handleNameChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
		setDisplayName(event.target.value);
	}, []);

	const handleSubmit = useCallback(async (event: React.FormEvent) => {
		event.preventDefault();
		setError(null);
		setWaiting(true);
		const result = await postJSON('/register/handler', {displayName, gender: selectedGender?.id ?? null});
		if (result.ok) {
			window.location.href = '/auth';
			return;
		}
		setError(result.error ?? translate('common.somethingWentWrong'));
		setWaiting(false);
	}, [displayName, selectedGender, translate]);

	return (
		<div>
			<div className="page-header"><h1>{translate('pages.registration.heading')}</h1></div>
			<div>
				{translate('pages.registration.introText')}
			</div>
			<Row>
				{waiting && <LoadingSpinner/>}
				<Col lg={{offset: 3, span: 6}}>
					<form
						className="whole-page-form form-horizontal"
						onSubmit={handleSubmit}
					>
						<p>
							{translate('pages.registration.displayNameIntro')}
						</p>
						<Form.Group className="row" controlId="displayName">
							<Form.Label className="col-lg-4 col-form-label">
								{translate('common.displayName')}
							</Form.Label>
							<div className="col-lg-4">
								<Form.Control
									placeholder={translate('common.displayName')}
									type="text"
									value={displayName}
									onChange={handleNameChange}
								/>
							</div>
						</Form.Group>
						<p>
							{translate('pages.registration.genderIntro')}
						</p>
						<Form.Group className="row">
							<Form.Label className="col-lg-4 col-form-label" htmlFor="gender">{translate('common.gender')}</Form.Label>
							<div className="col-lg-4">
								<ReactSelect
									isClearable
									getOptionLabel={getGenderLabel}
									getOptionValue={getGenderValue}
									inputId="gender"
									instanceId="gender"
									options={genders}
									placeholder={translate('pages.registration.genderPlaceholder')}
									value={selectedGender}
									onChange={setSelectedGender}
								/>
							</div>
						</Form.Group>
						<hr/>
						{error && <Alert variant="danger">{error}</Alert>}
						<div className="text-center">
							<Button
								disabled={waiting || !displayName.trim()}
								size="lg"
								type="submit"
								variant="primary"
							>
								{translate('pages.registration.submitButton')}
							</Button>
						</div>
					</form>
				</Col>
			</Row>
		</div>
	);
}
