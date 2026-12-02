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

import type {AdminLog} from '../../../common/types/admin-log';
import AdminLogsTable from './parts/admin-logs-table';
import Pagination from './parts/pagination';
import React from 'react';


type Props = {
	from: number,
	nextEnabled: boolean,
	results: AdminLog[],
	size: number
};

// The page of logs is in the address; the route's loader reads it
export default function AdminLogsPage({from, nextEnabled, results, size}: Props) {
	return (
		<div id="pageWithPagination">
			<AdminLogsTable results={results}/>
			<Pagination
				from={from}
				nextEnabled={nextEnabled}
				shown={results.length}
				size={size}
			/>
		</div>
	);
}
