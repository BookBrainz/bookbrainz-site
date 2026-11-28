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


import * as cbHelper from '../../../../src/server/helpers/critiquebrainz';
import {createEditor, truncateEntities} from '../../../test-helpers/create-entities';
import {app} from '../../../fixtures/server';
import chai from 'chai';
import chaiHttp from 'chai-http';
import orm from '../../../bookbrainz-data';
import {stub} from 'sinon';


chai.use(chaiHttp);
const {expect} = chai;
const {getOauthToken, saveOauthToken} = orm.func.externalServiceOauth;

const editorId = 123456;
const authURL = 'https://critiquebrainz.org/oauth/authorize?client_id=test';


describe('POST /external-service/critiquebrainz/connect', () => {
	let agent;
	let getAuthURL;
	before(async () => {
		await createEditor(editorId);
		agent = await chai.request.agent(app);
		await agent.get('/cb');
		// The test configuration has no CritiqueBrainz client
		getAuthURL = stub(cbHelper, 'getAuthURL').returns(authURL);
	});
	after(async () => {
		getAuthURL.restore();
		agent.close();
		await truncateEntities();
	});

	it('should send the CritiqueBrainz address where the editor allows the connection', async () => {
		const res = await agent.post('/external-service/critiquebrainz/connect');
		expect(res).to.have.status(200);
		expect(res.text).to.equal(authURL);
	});

	it('should not connect an editor who is not signed in', async () => {
		const res = await chai.request(app).post('/external-service/critiquebrainz/connect').redirects(0);
		expect(res).to.have.status(401);
		expect(res.text).to.include('You are not currently authenticated');
	});
});

describe('POST /external-service/critiquebrainz/disconnect', () => {
	let agent;
	before(async () => {
		await createEditor(editorId);
		await saveOauthToken(editorId, 'critiquebrainz', 'access-token', 'refresh-token', 3600, ['review'], orm);
		agent = await chai.request.agent(app);
		await agent.get('/cb');
	});
	after(async () => {
		agent.close();
		await truncateEntities();
	});

	it('should not disconnect an editor who is not signed in', async () => {
		const res = await chai.request(app).post('/external-service/critiquebrainz/disconnect').redirects(0);
		expect(res).to.have.status(401);
		expect(res.text).to.include('You are not currently authenticated');
		expect(await getOauthToken(editorId, 'critiquebrainz', orm)).to.exist;
	});

	it('should delete the token and send the alert', async () => {
		const res = await agent.post('/external-service/critiquebrainz/disconnect');
		expect(res).to.have.status(200);
		expect(res.body).to.deep.equal({
			alertDetails: 'You have successfully disconnected your account with CritiqueBrainz.',
			alertType: 'success'
		});
		expect(await getOauthToken(editorId, 'critiquebrainz', orm)).to.not.exist;
	});

	it('should show the alert of the address', async () => {
		const res = await agent.get('/external-service?alertDetails=Disconnected.&alertType=success');
		expect(res).to.have.status(200);
		expect(res.text).to.include('Disconnected.');
		expect(res.text).to.include('alert-success');
	});
});
