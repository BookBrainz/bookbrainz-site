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

import type {AdminLog} from '../../../../common/types/admin-log';
import AdminLogStatement from './admin-log-statement';
import React from 'react';
import {Table} from 'react-bootstrap';
import {formatDate} from '../../../helpers/utils';
import {useTranslation} from 'react-i18next';


export default function AdminLogsTable({results}: {results: AdminLog[]}) {
	const {t: translate} = useTranslation();
	return (
		<div>
			<div>
				<h1 className="text-center">{translate('common.nav.adminLogs')}</h1>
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
								<th style={{width: '85%'}}>{translate('common.action')}</th>
								<th style={{width: '15%'}}>{translate('common.date')}</th>
							</tr>
						</thead>

						<tbody>
							{
								results.map((logData) => (
									<tr key={logData.id}>
										<td>
											<AdminLogStatement logData={logData}/>
										</td>
										<td>
											{formatDate(new Date(logData.time), true)}
										</td>
									</tr>
								))
							}
						</tbody>
					</Table> :

					<div>
						<h4>{translate('pages.adminLogs.noLogs')}</h4>
						<hr className="wide"/>
					</div>
			}
		</div>

	);
}
