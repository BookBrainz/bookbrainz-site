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

import chai from 'chai';
import {createI18n} from '../../../src/common/i18n/i18n';
import {createInstance} from 'i18next';
import {resolveActiveLocale} from '../../../src/common/i18n/languages';


const {expect} = chai;


describe('createI18n', () => {
	it('should default to English when no locale is provided', () => {
		// eslint-disable-next-line no-undefined
		const i18n = createI18n(undefined, {en: {translation: {}}});
		expect(i18n.language).to.equal('en');
	});

	it('should reject inactive locales even with pre-loaded resources', () => {
		const i18n = createI18n('fr', {fr: {translation: {common: {test: {key: 'Bonjour'}}}}});
		expect(i18n.language).to.equal('en');
		expect(i18n.t('common.test.key')).to.equal('common.test.key');
	});

	it('should keep inactive resources out of runtime language changes', async () => {
		const i18n = createI18n('en', {
			en: {translation: {greeting: 'Hello'}},
			fr: {translation: {greeting: 'Bonjour'}}
		});
		await i18n.changeLanguage('fr');
		expect(i18n.t('greeting')).to.equal('Hello');
		expect(i18n.languages).not.to.include('fr');
	});

	it('uses enabled French and English fallback from the same resources', () => {
		const resources = {
			en: {translation: {fallback: 'Fallback', greeting: 'Hello'}},
			fr: {translation: {greeting: 'Bonjour'}}
		};
		const enabled = createI18n('fr', resources, ['en', 'fr']);
		const disabled = createI18n('fr', resources, ['en']);
		expect(enabled.t('greeting')).to.equal('Bonjour');
		expect(enabled.t('fallback')).to.equal('Fallback');
		expect(disabled.t('greeting')).to.equal('Hello');
	});

	it('should use pre-loaded resources for translation', () => {
		const resources = {en: {translation: {common: {button: {submit: 'Submit'}}}}};
		const i18n = createI18n('en', resources);
		expect(i18n.t('common.button.submit')).to.equal('Submit');
	});

	it('should return the key when translation is missing', () => {
		const i18n = createI18n('en', {en: {translation: {}}});
		expect(i18n.t('common.nonexistent.key')).to.equal('common.nonexistent.key');
	});

	it('should initialize synchronously for SSR compatibility', () => {
		const mockBackend = {
			init: () => {
				// No-op (needed by i18next backend interface)
			},
			read: (lng, ns, callback) => {
				callback(null, {common: {sync: {test: 'Works'}}});
			},
			type: 'backend'
		};

		// When initAsync is true (default), translations load asynchronously
		// (deferred via setTimeout) and are not immediately available, returning the raw key
		const asyncInstance = createInstance();
		asyncInstance.use(mockBackend);
		asyncInstance.init({
			initAsync: true,
			lng: 'en',
			ns: ['translation']
		});
		expect(asyncInstance.t('common.sync.test')).to.equal('common.sync.test');

		// When initAsync is false, translations load synchronously and are immediately available
		const syncInstance = createInstance();
		syncInstance.use(mockBackend);
		syncInstance.init({
			initAsync: false,
			lng: 'en',
			ns: ['translation']
		});
		expect(syncInstance.t('common.sync.test')).to.equal('Works');

		// Verify our createI18n behaves synchronously
		const i18n = createI18n('en', {en: {translation: {common: {sync: {test: 'Works'}}}}});
		expect(i18n.t('common.sync.test')).to.equal('Works');
	});
});


describe('Active locale resolution', () => {
	it('prefers exact matches and otherwise resolves active parents', () => {
		expect(resolveActiveLocale('pt-BR', ['en', 'pt'])).to.equal('pt');
		expect(resolveActiveLocale('pt-BR', ['pt', 'pt-BR'])).to.equal('pt-BR');
		expect(resolveActiveLocale('PT-br', ['pt-BR'])).to.equal('pt-BR');
		expect(resolveActiveLocale('zh-Hant-TW', ['zh', 'zh-Hant'])).to.equal('zh-Hant');
		expect(resolveActiveLocale('pt-BR', ['en'])).to.be.undefined;
	});

	it('initializes with the active parent catalog', () => {
		const i18n = createI18n('pt-BR', {pt: {translation: {greeting: 'Olá'}}}, ['en', 'pt']);
		expect(i18n.language).to.equal('pt');
		expect(i18n.t('greeting')).to.equal('Olá');
	});
});
