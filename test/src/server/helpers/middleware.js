/*
 * Copyright (C) 2026  MetaBrainz Foundation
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

import * as i18nHelpers from '../../../../src/server/helpers/i18n';
import chai from 'chai';
import {i18nMiddleware} from '../../../../src/server/helpers/middleware';
import {stub} from 'sinon';


const {expect} = chai;


describe('i18nMiddleware', () => {
	function createMockReq(cookies = '', acceptLanguage = 'en') {
		return {
			headers: {
				'accept-language': acceptLanguage,
				cookie: cookies
			}
		};
	}

	function createMockRes() {
		return {
			locals: {}
		};
	}

	for (const [source, cookie, header] of [
		['cookie', 'bb_lang=pt-BR', 'en'],
		['browser', '', 'pt-BR,en;q=0.8']
	]) {
		it(`loads an active parent catalog for a regional ${source} preference`, async () => {
			const availableLocales = stub(i18nHelpers, 'getAvailableLocales').resolves(['en', 'pt']);
			const loadTranslation = stub(i18nHelpers, 'loadTranslation').resolves({greeting: 'Olá'});
			try {
				const res = createMockRes();
				await i18nMiddleware(createMockReq(cookie, header), res, () => { /* Middleware continuation */ });
				expect(res.locals.locale).to.equal('pt');
				expect(res.locals.i18nResources.pt.translation.greeting).to.equal('Olá');
				expect(loadTranslation.calledWith('pt')).to.be.true;
				expect(loadTranslation.calledWith('pt-BR')).to.be.false;
			}
			finally {
				loadTranslation.restore();
				availableLocales.restore();
			}
		});
	}

	for (const [cookie, header] of [['bb_lang=fr', 'en'], ['', 'fr-FR,en;q=0.8']]) {
		it('uses French from cookies or browser preferences when enabled', async () => {
			const availableLocales = stub(i18nHelpers, 'getAvailableLocales').resolves(['en', 'fr']);
			const loadTranslation = stub(i18nHelpers, 'loadTranslation').resolves({greeting: 'Bonjour'});
			try {
				const res = createMockRes();
				await i18nMiddleware(createMockReq(cookie, header), res, () => { /* Middleware continuation */ });
				expect(res.locals.locale).to.equal('fr');
				expect(res.locals.availableLocales).to.deep.equal(['en', 'fr']);
				expect(loadTranslation.calledWith('fr')).to.be.true;
				expect(loadTranslation.calledWith('en')).to.be.true;
			}
			finally {
				loadTranslation.restore();
				availableLocales.restore();
			}
		});
	}

	it('should set locale to "en" by default', async () => {
		const req = createMockReq();
		const res = createMockRes();
		let nextCalled = false;

		function next() {
			nextCalled = true;
		}

		await i18nMiddleware(req, res, next);

		expect(res.locals.locale).to.equal('en');
		expect(res.locals.currentLocale).to.equal('en');
		expect(nextCalled).to.be.true;
	});

	it('should reject an inactive language from a cookie', async () => {
		const req = createMockReq('bb_lang=fr');
		const res = createMockRes();
		let nextCalled = false;

		function next() {
			nextCalled = true;
		}

		await i18nMiddleware(req, res, next);

		expect(res.locals.locale).to.equal('en');
		expect(res.locals.currentLocale).to.equal('en');
		expect(nextCalled).to.be.true;
	});

	it('should reject an inactive browser language even when its catalog exists', async () => {
		const res = createMockRes();
		await i18nMiddleware(createMockReq('', 'fr-FR,fr;q=0.9,en;q=0.8'), res, () => { /* Middleware continuation */ });
		expect(res.locals.locale).to.equal('en');
		expect(res.locals.availableLocales).to.deep.equal(['en']);
		expect(res.locals.i18nResources).not.to.have.property('fr');
	});

	it('should fall back to en for unsupported locale', async () => {
		const req = createMockReq('bb_lang=xyz');
		const res = createMockRes();
		let nextCalled = false;

		function next() {
			nextCalled = true;
		}

		await i18nMiddleware(req, res, next);

		expect(res.locals.locale).to.equal('en');
		expect(res.locals.currentLocale).to.equal('en');
		expect(nextCalled).to.be.true;
	});

	it('should set i18nResources as a plain object', async () => {
		const req = createMockReq();
		const res = createMockRes();
		let nextCalled = false;

		function next() {
			nextCalled = true;
		}

		await i18nMiddleware(req, res, next);

		expect(res.locals.i18nResources).to.be.an('object');
		expect(res.locals.i18nResources).to.not.be.null;
		expect(nextCalled).to.be.true;
	});

	it('should set availableLocales array', async () => {
		const req = createMockReq();
		const res = createMockRes();
		let nextCalled = false;

		function next() {
			nextCalled = true;
		}

		await i18nMiddleware(req, res, next);

		expect(res.locals.availableLocales).to.be.an('array');
		expect(res.locals.availableLocales).to.include('en');
		expect(nextCalled).to.be.true;
	});
});
