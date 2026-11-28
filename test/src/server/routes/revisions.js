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
const {Revision} = orm;


describe('GET /revisions', () => {
	let editor;
	before(async () => {
		editor = await createEditor();
		await editor.save({metabrainzOauthAccessToken: 'secret-access-token'}, {patch: true});
		await new Revision({authorId: editor.get('id')}).save(null, {method: 'insert'});
	});
	after(truncateEntities);

	async function expectOnlyName(path) {
		const res = await chai.request(app).get(path);
		expect(res).to.have.status(200);
		expect(res.text).to.include(editor.get('name'));
		expect(res.text).to.not.include('metabrainzOauthAccessToken');
		expect(res.text).to.not.include('secret-access-token');
	}

	it('should show only the name of the editor of a revision', () => expectOnlyName('/revisions'));

	it('should send only the name of the editor of a revision as data', () => expectOnlyName('/revisions.data'));
});
