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
import {app} from '../../../fixtures/server';
import chai from 'chai';
import chaiHttp from 'chai-http';
import orm from '../../../bookbrainz-data';


chai.use(chaiHttp);
const {expect} = chai;
const {Editor} = orm;

describe('GET /statistics', () => {
	const accessToken = 'secret-access-token';
	const refreshToken = 'secret-refresh-token';
	let editorName;

	before(async () => {
		const editor = await createEditor();
		editorName = editor.get('name');
		await new Editor({id: editor.get('id')}).save(
			{metabrainzOauthAccessToken: accessToken, metabrainzOauthRefreshToken: refreshToken},
			{patch: true}
		);
	});

	after(truncateEntities);

	it('should list the top editors without their OAuth tokens', async () => {
		const res = await chai.request(app).get('/statistics');
		expect(res).to.have.status(200);
		expect(res.text).to.include(editorName);
		expect(res.text).to.not.include(accessToken);
		expect(res.text).to.not.include(refreshToken);
	});
});
