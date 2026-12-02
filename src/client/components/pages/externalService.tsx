/*
 * Copyright (C) 2022       Ansh Goyal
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
import type {CritiqueBrainzPermission} from '../../../backend/external-service';
import {useTranslation} from 'react-i18next';


const {Alert} = bootstrap;

type ServiceOptionProps = {
	checked: boolean,
	details: string,
	onChange: (event: React.ChangeEvent<HTMLInputElement>) => void,
	service: string,
	title: string,
	value: string
};

function ServiceOption({checked, details, onChange, service, title, value}: ServiceOptionProps) {
	return (
		<div
			className={`external-service-option ${value === 'disable' ? 'disable' : ''}`}
		>
			<input
				checked={checked}
				id={`${service}-${value}`}
				name={service}
				type="radio"
				value={value}
				onChange={onChange}
			/>
			<label htmlFor={`${service}-${value}`}>
				<div className="title">
					{title}
				</div>
				<div className="details">
					{details}
				</div>
			</label>
		</div>
	);
}

type Props = {
	alertDetails: string | null,
	alertType: string | null,
	cbPermission: CritiqueBrainzPermission
};

// The reply of POST /external-service/critiquebrainz/disconnect
type DisconnectReply = {alertDetails: string, alertType: 'danger' | 'success'};

export default function ExternalServices({alertDetails, alertType, cbPermission}: Props) {
	const {t: translate} = useTranslation();
	const [alert, setAlert] = useState({alertDetails, alertType});
	const [permission, setPermission] = useState(cbPermission);

	const handleChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
		const connect = event.target.value === 'review';
		const failed = {alertDetails: translate('common.somethingWentWrong'), alertType: 'danger'};
		try {
			const response = await fetch(`/external-service/critiquebrainz/${connect ? 'connect' : 'disconnect'}`, {method: 'POST'});
			if (!response.ok) {
				setAlert(failed);
				return;
			}
			if (connect) {
				// The reply is the CritiqueBrainz page where the editor allows the connection
				window.location.href = await response.text();
				return;
			}
			const reply: DisconnectReply = await response.json();
			setAlert(reply);
			setPermission('disable');
		}
		catch {
			setAlert(failed);
		}
	}, [translate]);

	return (
		<div>
			{(alert.alertType === 'success' || alert.alertType === 'danger') &&
				<Alert variant={alert.alertType}>
					<strong>{translate(alert.alertType === 'success' ? 'common.successLabel' : 'common.errorLabel')} {alert.alertDetails}</strong>
				</Alert>}
			<div className="page-header">
				<h1>{translate('pages.externalServices.heading')}</h1>
			</div>
			<div className="card">
				<div className="card-header">
					<h3 className="card-title">{translate('pages.entity.critiqueBrainz')}</h3>
				</div>
				<div className="card-body">
					<p>
						{translate('pages.externalServices.critiqueBrainzDescription')}
					</p>
					<br/>
					<ServiceOption
						checked={permission === 'review'}
						details={translate('pages.externalServices.reviewsEnabledDetail')}
						service="critiquebrainz"
						title={translate('pages.entity.reviews')}
						value="review"
						onChange={handleChange}
					/>
					<ServiceOption
						checked={permission === 'disable'}
						details={translate('pages.externalServices.reviewsDisabledDetail')}
						service="critiquebrainz"
						title={translate('pages.externalServices.disableTitle')}
						value="disable"
						onChange={handleChange}
					/>
				</div>
			</div>
		</div>
	);
}
