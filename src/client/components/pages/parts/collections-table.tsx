/*
 * Copyright (C) 2020 Prabal Singh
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
import type {EditorCollection, PublicCollection} from '../../../../common/types/collection';
import {type EntityIconType, genEntityIconHTMLElement} from '../../../helpers/entity-icon';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import React from 'react';
import type {SiteUser} from '../../../../common/types/site';
import {camelCase} from 'lodash';
import {faPlus} from '@fortawesome/free-solid-svg-icons';
import {formatDate} from '../../../helpers/utils';
import {useTranslation} from 'react-i18next';


const {Button, ButtonGroup, Dropdown, DropdownButton, Table} = bootstrap;

type Props = {
	entityTypes: EntityIconType[],
	onTypeChange: (type: string | null) => void,
	ownerId: number | null,
	results: PublicCollection[] | EditorCollection[],
	showIfOwnerOrCollaborator: boolean,
	showLastModified: boolean,
	showOwner: boolean,
	showPrivacy: boolean,
	tableHeading: React.ReactNode,
	type: string | null,
	user: SiteUser | null
};

export default function CollectionsTable({
	entityTypes,
	onTypeChange,
	ownerId,
	results,
	showIfOwnerOrCollaborator,
	showLastModified,
	showOwner,
	showPrivacy,
	tableHeading,
	type,
	user
}: Props) {
	const {t: translate} = useTranslation();
	const entityTypeSelect = (
		<DropdownButton
			className="margin-bottom-d5"
			id="entity-type-select"
			title={type ? translate(`common.entityType.${camelCase(type)}`) : translate('common.type')}
			variant="primary"
			onSelect={onTypeChange}
		>
			{entityTypes.map((entityType) => (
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
				eventKey=""
				key="allTypes"
			>
				{translate('pages.collections.allTypes')}
			</Dropdown.Item>
		</DropdownButton>
	);

	// The public collections page has no owner
	const isPublicPage = !ownerId;
	const isOwnPage = user?.id === ownerId;

	let newCollectionButton;
	if (user && (isOwnPage || isPublicPage)) {
		newCollectionButton = (
			<Button
				className="margin-bottom-d5"
				href="/collection/create"
				variant="warning"
			>
				<FontAwesomeIcon icon={faPlus}/>
				&nbsp;{translate('pages.collections.createButton')}
			</Button>
		);
	}

	let myCollectionButton;
	if (user && !isOwnPage) {
		myCollectionButton = (
			<Button
				className="margin-bottom-d5"
				href={`/editor/${user.id}/collections`}
				variant="success"
			>
				{translate('pages.collections.myCollectionsButton')}
			</Button>
		);
	}

	return (
		<div>
			<div>
				<h1 className="text-center">
					{tableHeading}
				</h1>
				<div className="collection-page-buttons">
					<ButtonGroup>
						{myCollectionButton}
						{newCollectionButton}
						{entityTypeSelect}
					</ButtonGroup>
				</div>
			</div>
			<hr className="thin"/>
			{
				results.length > 0 ?
					<Table
						responsive
						className="table table-striped"
					>
						<thead>
							<tr>
								<th style={{width: '16%'}}>{translate('common.name')}</th>
								<th style={{width: '33%'}}>{translate('common.description')}</th>
								<th style={{width: '16%'}}>{translate('common.entityTypeLabel')}</th>
								<th style={{width: '16%'}}>{translate('common.entities')}</th>
								{
									showPrivacy ?
										<th style={{width: '16%'}}>{translate('common.privacy')}</th> : null
								}
								{
									showIfOwnerOrCollaborator ?
										<th style={{width: '16%'}}>{translate('common.role')}</th> : null
								}
								{
									showOwner ?
										<th style={{width: '16%'}}>{translate('common.owner')}</th> : null

								}
								{
									showLastModified ?
										<th style={{width: '16%'}}>{translate('common.lastModified')}</th> : null
								}
							</tr>
						</thead>

						<tbody>
							{
								results.map((collection) => (
									<tr key={collection.id}>
										<td>
											<a
												href={`/collection/${collection.id}`}
											>
												{collection.name}
											</a>
										</td>
										<td>{collection.description}</td>
										<td>{translate(`common.entityType.${camelCase(collection.entityType)}`)}</td>
										<td>{collection.itemCount}</td>
										{
											showPrivacy ?
												<td>{collection.public ? translate('common.public') : translate('common.private')}</td> : null
										}
										{
											showIfOwnerOrCollaborator ?
												<td>
													{'isOwner' in collection && collection.isOwner ? translate('common.owner') : translate('common.collaborator_one')}
												</td> : null
										}
										{
											showOwner ?
												<td>{'owner' in collection && collection.owner.name}</td> : null

										}
										{
											showLastModified ?
												<td>{formatDate(new Date(collection.lastModified), true)}</td> : null
										}
									</tr>
								))
							}
						</tbody>
					</Table> :

					<div>
						<h4> {translate('pages.collections.noCollections')}</h4>
						<hr className="wide"/>
					</div>
			}
		</div>

	);
}
