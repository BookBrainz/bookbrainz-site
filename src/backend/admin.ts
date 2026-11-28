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


/**
 * Fetches Admin logs for Show All Admin Logs page
 * Fetches the last 'size' number of admin logs with offset 'from'
 *
 * @param {number} from - the offset value
 * @param {number} size - no. of last logs required
 * @param {object} orm - the BookBrainz ORM, initialized during app setup
 * @returns {array} - orderedLogs
 */
export async function getOrderedAdminLogs(from: number, size: number, orm: ORM) {
	const logs = await new orm.AdminLog().orderBy('time', 'DESC')
		.fetchPage({
			limit: size,
			offset: from,
			withRelated: ['admin', 'targetUser']
		});
	const adminLogs: AdminLog[] = logs.toJSON();
	// The admin and the editor are editor rows, which hold their OAuth tokens
	return adminLogs.map(({admin, targetUser, ...log}) => ({
		...log,
		admin: {id: admin.id, name: admin.name},
		targetUser: {id: targetUser.id, name: targetUser.name}
	}));
}

export async function getAdminLogsPage(orm: ORM, {from, size}: {from: number, size: number}) {
	// Fetch one more than required to know whether there is a next page
	const logs = await getOrderedAdminLogs(from, size + 1, orm);
	const {newResultsArray, nextEnabled} = getNextEnabledAndResultsArray(logs, size);
	return {nextEnabled, results: newResultsArray};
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
