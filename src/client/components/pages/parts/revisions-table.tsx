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

import {formatDate, stringToHTMLWithLinks} from '../../../helpers/utils';
import {genEntityIconHTMLElement, getEntityLabel, getEntityUrl} from '../../../helpers/entity';
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import React from 'react';
import type {Revision} from '../../../../common/types/revision';
import {Table} from 'react-bootstrap';
import {faCodeBranch} from '@fortawesome/free-solid-svg-icons';
import {useTranslation} from 'react-i18next';


type Props = {
	results: Revision[],
	showEntities?: boolean,
	showRevisionEditor?: boolean,
	showRevisionNote?: boolean,
	tableHeading?: string
};

export default function RevisionsTable({
	results,
	showEntities = false,
	showRevisionNote = false,
	showRevisionEditor = false,
	tableHeading = 'Recent Activity'
}: Props) {
	const {t: translate} = useTranslation();
	return (
		<div>
			<div>
				<h1 className="text-center">{tableHeading}</h1>
			</div>
			<hr className="thin"/>
			{
				results.length > 0 ?
					<Table
						borderless
						responsive
						striped
					>
						<thead>
							<tr>
								<th style={{width: '16%'}}>{translate('pages.revisions.headerId')}</th>
								{
									showEntities ?
										<th style={{width: '42%'}}>{translate('pages.revisions.headerModifiedEntities')}</th> : null
								}
								{
									showRevisionEditor ?
										<th style={{width: '25%'}}>{translate('pages.revisions.headerUser')}</th> : null
								}
								{
									showRevisionNote ?
										<th style={{width: '16%'}}>{translate('common.note')}</th> : null
								}
								<th style={{width: '16%'}}>{translate('common.date')}</th>
							</tr>
						</thead>

						<tbody>
							{
								results.map((revision) => (
									<tr key={revision.revisionId}>
										<td>
											<a
												href={`/revision/${revision.revisionId}`}
												title={`${revision.isMerge ? translate('pages.revisions.titleMerge') :
													translate('pages.revisions.titleNormal')} ${revision.revisionId}`}
											>
												#{revision.revisionId}
												{revision.isMerge &&
													<span
														className="round-color-icon"
														style={{marginLeft: '0.5em'}}
													>
														<FontAwesomeIcon
															flip="vertical" icon={faCodeBranch}
															transform="shrink-4"
														/>
													</span>
												}
											</a>
										</td>
										{
											showEntities ?
												<td>
													{revision.entities.map(entity => (
														<div key={`${revision.revisionId}-${entity.bbid}`}>
															<a href={getEntityUrl(entity)} >
																{genEntityIconHTMLElement(entity.type)}
																{getEntityLabel(entity)}
															</a>
														</div>
													))}
												</td> : null
										}
										{
											showRevisionEditor ?
												<td>
													<a href={`/editor/${revision.editor.id}`} >
														{revision.editor.name}
													</a>
												</td> : null
										}
										{
											showRevisionNote ?
												<td>
													{
														revision.notes?.map(note => (
															<div className="revision-note clearfix" key={note.id}>
																<span className="note-content">
																	{stringToHTMLWithLinks(note.content)}
																	<a
																		className="note-author float-right"
																		href={`/editor/${note.author.id}`}
																	>
																		—{note.author.name}
																	</a>
																</span>
															</div>
														))
													}
												</td> : null
										}
										<td>{formatDate(new Date(revision.createdAt), true)}</td>
									</tr>
								))
							}
						</tbody>
					</Table> :

					<div>
						<h4> {translate('pages.revisions.noRevisions')}</h4>
						<hr className="wide"/>
					</div>
			}
		</div>

	);
}
