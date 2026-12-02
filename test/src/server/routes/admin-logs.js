/*
 * Copyright (C) 2026  Ansh Goyal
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


import {createEditor, truncateEntities} from '../../../test-helpers/create-entities';
import {AdminActionType} from '../../../../src/common/helpers/privileges-utils';
import {app} from '../../../fixtures/server';
import chai from 'chai';
import chaiHttp from 'chai-http';
import orm from '../../../bookbrainz-data';


chai.use(chaiHttp);
const {expect} = chai;
const {AdminLog} = orm;

const adminId = 123456;


describe('GET /admin-logs', () => {
	let admin;
	let agent;
	let targetUser;
	before(async () => {
		admin = await createEditor(adminId, 16);
		targetUser = await createEditor();
		await admin.save({metabrainzOauthAccessToken: 'secret-access-token'}, {patch: true});
		await targetUser.save({metabrainzOauthAccessToken: 'secret-access-token'}, {patch: true});
		await new AdminLog({
			actionType: AdminActionType.CHANGE_PRIV, adminId, newPrivs: 3, note: 'A note', oldPrivs: 1, targetUserId: targetUser.get('id')
		}).save(null, {method: 'insert'});
		agent = await chai.request.agent(app);
		await agent.get('/cb');
	});
	after(async () => {
		agent.close();
		await truncateEntities();
	});

	async function expectOnlyNames(path) {
		const res = await agent.get(path);
		expect(res).to.have.status(200);
		expect(res.text).to.include(admin.get('name'));
		expect(res.text).to.include(targetUser.get('name'));
		expect(res.text).to.not.include('metabrainzOauthAccessToken');
		expect(res.text).to.not.include('secret-access-token');
	}

	it('should show only the names of the admin and the editor', () => expectOnlyNames('/admin-logs'));

	it('should send only the names of the admin and the editor as data', () => expectOnlyNames('/admin-logs.data'));
});
