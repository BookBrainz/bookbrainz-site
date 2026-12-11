/* eslint-disable camelcase -- Database column names use snake_case. */
import chai, {expect} from 'chai';
import {createEditor, truncateEntities} from '../../../test-helpers/create-entities';
import editorRouter, {updateAchievementRanks} from '../../../../src/server/routes/editor';
import chaiHttp from 'chai-http';
import express from 'express';
import orm from '../../../bookbrainz-data';
import {stub} from 'sinon';


chai.use(chaiHttp);

describe('achievement profile ranks', () => {
	let editorId;
	let achievementIds;
	function table() {
		return orm.bookshelf.knex('bookbrainz.achievement_unlock');
	}

	function makeApp(userId) {
		const app = express();
		app.locals.orm = orm;
		app.use(express.urlencoded({extended: false}));
		app.use((req, res, next) => {
			req.user = {id: Number(userId)};
			req.isAuthenticated = () => true;
			next();
		});
		app.use('/editor', editorRouter);
		// eslint-disable-next-line @typescript-eslint/no-unused-vars -- Express requires four arguments.
		app.use((err, req, res, next) => res.status(err.status || 500).send({message: err.message}));
		return app;
	}

	beforeEach(async () => {
		const editor = await createEditor();
		editorId = editor.id;
		const achievements = await orm.bookshelf.knex('bookbrainz.achievement_type')
			.insert([
				{description: 'Test achievement', name: 'Rank test A'},
				{description: 'Test achievement', name: 'Rank test B'}
			]).returning('id');
		achievementIds = achievements.map(achievement => achievement.id);
		await table().insert(achievementIds.map((achievementId, index) => ({
			achievement_id: achievementId,
			editor_id: editorId,
			profile_rank: index + 1
		})));
	});

	afterEach(async () => {
		await truncateEntities();
		if (achievementIds) {
			await orm.bookshelf.knex('bookbrainz.achievement_type').whereIn('id', achievementIds).del();
		}
	});

	it('swaps achievements without losing either selection', async () => {
		await updateAchievementRanks(orm, editorId, [String(achievementIds[1]), String(achievementIds[0]), '']);
		const rows = await table().where('editor_id', editorId).orderBy('achievement_id');
		expect(rows.map(row => row.profile_rank)).to.deep.equal([2, 1]);
	});

	it('clears all ranks when all slots are empty', async () => {
		await updateAchievementRanks(orm, editorId, ['', '', '']);
		const rows = await table().where('editor_id', editorId);
		expect(rows.every(row => row.profile_rank === null)).to.equal(true);
	});

	it('rejects an unearned achievement without changing existing ranks', async () => {
		let caught;
		try {
			await updateAchievementRanks(orm, editorId, [String(achievementIds[1]), '999999999', '']);
		}
		catch (err) {
			caught = err;
		}
		expect(caught).to.have.property('status', 400);
		const rows = await table().where('editor_id', editorId).orderBy('achievement_id');
		expect(rows.map(row => row.profile_rank)).to.deep.equal([1, 2]);
	});

	it('rejects selecting the same achievement twice', async () => {
		let caught;
		try {
			await updateAchievementRanks(orm, editorId, [String(achievementIds[0]), String(achievementIds[0]), '']);
		}
		catch (err) {
			caught = err;
		}
		expect(caught).to.have.property('status', 400);
		const rows = await table().where('editor_id', editorId).orderBy('achievement_id');
		expect(rows.map(row => row.profile_rank)).to.deep.equal([1, 2]);
	});

	it('keeps concurrent updates consistent', async () => {
		await Promise.all([
			updateAchievementRanks(orm, editorId, [String(achievementIds[1]), String(achievementIds[0]), '']),
			updateAchievementRanks(orm, editorId, [String(achievementIds[0]), '', ''])
		]);
		const rows = await table().where('editor_id', editorId).orderBy('achievement_id');
		const ranks = rows.map(row => row.profile_rank);
		expect([[2, 1], [1, null]]).to.deep.include(ranks);
	});

	it('rolls back earlier changes if a database write fails', async () => {
		const save = stub(orm.AchievementUnlock.prototype, 'save');
		save.onFirstCall().callThrough();
		save.onSecondCall().rejects(new Error('Simulated database failure'));
		let caught;
		try {
			await updateAchievementRanks(orm, editorId, [String(achievementIds[1]), String(achievementIds[0]), '']);
		}
		catch (err) {
			caught = err;
		}
		finally {
			save.restore();
		}
		expect(caught).to.have.property('message', 'Simulated database failure');
		const rows = await table().where('editor_id', editorId).orderBy('achievement_id');
		expect(rows.map(row => row.profile_rank)).to.deep.equal([1, 2]);
	});

	it('returns a client error for an invalid form without changing ranks', async () => {
		const response = await chai.request(makeApp(editorId)).post(`/editor/${editorId}/achievements/`)
			.type('form').send({rank1: String(achievementIds[1]), rank2: '999999999', rank3: ''});
		expect(response).to.have.status(400);
		const rows = await table().where('editor_id', editorId).orderBy('achievement_id');
		expect(rows.map(row => row.profile_rank)).to.deep.equal([1, 2]);
	});

	it('redirects after a valid update', async () => {
		const response = await chai.request(makeApp(editorId)).post(`/editor/${editorId}/achievements/`)
			.redirects(0).type('form').send({rank1: String(achievementIds[1]), rank2: '', rank3: ''});
		expect(response).to.have.status(302);
		expect(response).to.redirectTo(`/editor/${editorId}`);
		const rows = await table().where('editor_id', editorId).orderBy('achievement_id');
		expect(rows.map(row => row.profile_rank)).to.deep.equal([null, 1]);
	});

	it('does not let another editor change the ranks', async () => {
		const response = await chai.request(makeApp(Number(editorId) + 1)).post(`/editor/${editorId}/achievements/`)
			.type('form').send({rank1: '', rank2: '', rank3: ''});
		expect(response).to.have.status(401);
		const rows = await table().where('editor_id', editorId).orderBy('achievement_id');
		expect(rows.map(row => row.profile_rank)).to.deep.equal([1, 2]);
	});
});
