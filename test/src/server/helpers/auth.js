/*
 * Copyright (C) 2026 MetaBrainz Foundation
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

import {deserializeEditor, verifyMetaBrainzLogin} from '../../../../src/server/helpers/auth';
import chai from 'chai';
import orm from '../../../bookbrainz-data';


const {expect} = chai;

describe('auth helpers', () => {
	afterEach(truncateEntities);

	describe('deserializeEditor', () => {
		it('should fetch an active editor from a serialized editor ID', async () => {
			const editor = await createEditor(123456);

			const deserializedEditor = await deserializeEditor(orm, editor.id);

			expect(deserializedEditor.id).to.equal(editor.id);
			expect(deserializedEditor.name).to.equal(editor.get('name'));
		});

		it('should support legacy sessions serialized with full editor JSON', async () => {
			const editor = await createEditor(123456);

			const deserializedEditor = await deserializeEditor(orm, editor.toJSON());

			expect(deserializedEditor.id).to.equal(editor.id);
		});

		it('should reject missing editors', async () => {
			const deserializedEditor = await deserializeEditor(orm, 999999);

			expect(deserializedEditor).to.equal(false);
		});

		it('should reject deleted editors', async () => {
			const editor = await createEditor(123456);
			await editor.save({
				cachedMetabrainzName: '<deleted>',
				name: `Deleted Editor #${editor.id}`
			}, {patch: true});

			const deserializedEditor = await deserializeEditor(orm, editor.id);

			expect(deserializedEditor).to.equal(false);
		});
	});

	describe('verifyMetaBrainzLogin', () => {
		const verify = verifyMetaBrainzLogin(orm);

		function login(req, profile) {
			return new Promise((resolve, reject) => {
				// eslint-disable-next-line camelcase
				const params = {expires_in: 3600};
				verify(req, 'access-token', 'refresh-token', params, profile, (err, user, info) => {
					if (err) {
						return reject(err);
					}
					return resolve({info, user});
				});
			});
		}

		it('should take the arguments passport gives the token response to', () => {
			expect(verify).to.have.lengthOf(6);
		});

		it('should save the tokens of an existing editor apart from the editor row', async () => {
			const editor = await createEditor(123456);
			const metabrainzUserId = editor.get('metabrainzUserId');

			const {user} = await login({session: {}}, {name: 'renamed', sub: metabrainzUserId});

			expect(user.id).to.equal(editor.id);
			const token = await orm.func.externalServiceOauth.getOauthToken(editor.id, 'metabrainz', orm);
			expect(token.access_token).to.equal('access-token');
			expect(token.refresh_token).to.equal('refresh-token');
			expect(token.token_expires).to.be.a('string');
		});

		it('should keep a new user\'s tokens in the session, out of their profile, until they register', async () => {
			const req = {session: {}};

			const {user, info} = await login(req, {name: 'newcomer', sub: 424242});

			expect(user).to.equal(false);
			expect(info).to.deep.equal({name: 'newcomer', sub: 424242});
			expect(req.session.mbToken).to.deep.equal({
				accessToken: 'access-token', expiresIn: 3600, refreshToken: 'refresh-token'
			});
			const rows = await orm.bookshelf.knex('bookbrainz.external_service_oauth');
			expect(rows).to.be.empty;
		});
	});
});
