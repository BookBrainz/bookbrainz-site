/*
 * TODO: the search helpers and the Bookshelf models are untyped, so the no-unsafe rules cannot hold here.
 * Replace the disables with proper types.
 */
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument */
import type {AdminLog} from '../common/types/admin-log';
import type {EditorSearchResult} from '../common/types/search';
import type {ORM} from 'bookbrainz-data';
import {getNextEnabledAndResultsArray} from '../common/helpers/utils';
import {isNil} from 'lodash';
import {searchByName} from '../common/helpers/search';


export async function getAdminLogsPage(orm: ORM, {from, size}: {from: number, size: number}) {
	// Fetch one more than required to know whether there is a next page
	const logs = await new orm.AdminLog().orderBy('time', 'DESC')
		.fetchPage({
			limit: size + 1,
			offset: from,
			withRelated: ['admin', 'targetUser']
		});
	const adminLogs: AdminLog[] = logs.toJSON();
	const {newResultsArray, nextEnabled} = getNextEnabledAndResultsArray(adminLogs, size);
	// The admin and the editor are editor rows, which hold their OAuth tokens
	const results = newResultsArray.map(({admin, targetUser, ...log}) => ({
		...log,
		admin: {id: admin.id, name: admin.name},
		targetUser: {id: targetUser.id, name: targetUser.name}
	}));
	return {nextEnabled, results};
}

export async function getEditorSearchPage(orm: ORM, {from, query, size}: {from: number, query: string, size: number}) {
	let initialResults: EditorSearchResult[] = [];
	if (query) {
		// Fetch one more result than required to know whether there is a next page
		const {results} = await searchByName(orm, query, 'Editor', size + 1, from);
		initialResults = results.filter((entity: unknown) => !isNil(entity));
	}
	const {newResultsArray, nextEnabled} = getNextEnabledAndResultsArray(initialResults, size);
	return {nextEnabled, results: newResultsArray};
}
