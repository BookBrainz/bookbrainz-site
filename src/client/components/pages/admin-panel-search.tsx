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

import AdminPanelSearchField from './parts/admin-panel-search-field';
import AdminPanelSearchResults from './parts/admin-panel-search-results';
import {Card} from 'react-bootstrap';
import type {EditorSearchResult} from '../../../common/types/search';
import Pagination from './parts/pagination';
import React from 'react';
import {useRevalidator} from 'react-router';


type Props = {
	from: number,
	nextEnabled: boolean,
	query: string,
	results: EditorSearchResult[],
	size: number
};

// The query and the page are in the address; the route's loader searches for them
export default function AdminPanelSearchPage({from, nextEnabled, query, results, size}: Props) {
	const revalidator = useRevalidator();

	return (
		<Card>
			<Card.Header as="h2">
				Admin Panel
			</Card.Header>
			<Card.Body>
				<div id="pageWithPagination">
					<h3>User search</h3>
					<AdminPanelSearchField query={query}/>
					<AdminPanelSearchResults
						results={results}
						// The privileges of an editor changed, so the results are loaded again
						updateResultsOnPrivsChange={revalidator.revalidate}
					/>
					<Pagination
						from={from}
						nextEnabled={nextEnabled}
						shown={results.length}
						size={size}
					/>
					<div className="text-center">
						{results.length === 0 && query.length !== 0 &&
						<div>
							<hr className="thin"/>
							<h2 style={{color: '#754e37'}}>
								No results found
							</h2>
						</div>}
					</div>
				</div>
			</Card.Body>
		</Card>
	);
}
