import {getAvailableLocales, loadTranslation, resolveConfiguredLocales} from '../../../../src/server/helpers/i18n';
import {restore, stub} from 'sinon';
import {expect} from 'chai';
import fs from 'fs';
import path from 'path';


const englishCatalog = path.join(process.cwd(), 'public', 'locales', 'en', 'translation.json');
const frenchCatalog = path.join(process.cwd(), 'public', 'locales', 'fr', 'translation.json');


describe('Configured UI languages', () => {
	let read;
	beforeEach(() => {
		read = stub(fs.promises, 'readFile').callThrough();
	});
	afterEach(() => restore());

	it('defaults to English and does not discover inactive catalogs', async () => {
		expect(await resolveConfiguredLocales()).to.deep.equal(['en']);
		expect(await getAvailableLocales()).to.deep.equal(['en']);
	});

	it('accepts deployed French, includes English and deduplicates configured locales', async () => {
		expect(await resolveConfiguredLocales(['fr', 'fr'])).to.deep.equal(['en', 'fr']);
	});

	[null, 'fr', []].forEach(value => {
		it(`uses English for configuration ${JSON.stringify(value)}`, async () => {
			expect(await resolveConfiguredLocales(value)).to.deep.equal(['en']);
			expect(read.calledOnceWithExactly(englishCatalog, 'utf8')).to.be.true;
		});
	});

	it('ignores invalid identifiers without reading their paths or disabling valid languages', async () => {
		expect(await resolveConfiguredLocales(['en/../../fr', 'fr', '../fr', '/fr', 'fr\\en', '', 42])).to.deep.equal(['en', 'fr']);
		expect(read.args).to.deep.equal([[englishCatalog, 'utf8'], [frenchCatalog, 'utf8']]);
	});

	it('accepts new configured locales with catalogs without source-code registration', async () => {
		const locales = ['es', 'pt-BR', 'zh-Hant', 'pt_BR'];
		for (const locale of locales) {
			read.withArgs(path.join(process.cwd(), 'public', 'locales', locale, 'translation.json'), 'utf8').resolves('{}');
		}
		expect(await resolveConfiguredLocales(locales)).to.deep.equal(['en', ...locales]);
	});

	it('skips missing configured catalogs', async () => {
		read.withArgs(frenchCatalog, 'utf8').rejects(new Error('ENOENT'));
		expect(await resolveConfiguredLocales(['en', 'fr'])).to.deep.equal(['en']);
	});

	['{', 'null', '[]', '"text"'].forEach(contents => {
		it(`skips invalid catalogs containing ${contents}`, async () => {
			read.withArgs(frenchCatalog, 'utf8').resolves(contents);
			expect(await resolveConfiguredLocales(['en', 'fr'])).to.deep.equal(['en']);
		});
	});

	it('keeps the fallback and loads empty resources when English is unavailable', async () => {
		read.rejects(new Error('ENOENT'));
		expect(await resolveConfiguredLocales(['fr'])).to.deep.equal(['en']);
		expect(await loadTranslation('en')).to.deep.equal({});
	});

	it('does not read inactive catalogs and returns independent locale lists', async () => {
		const locales = await getAvailableLocales();
		locales.push('fr');
		read.resetHistory();
		expect(await loadTranslation('fr')).to.deep.equal({});
		expect(await getAvailableLocales()).to.deep.equal(['en']);
		expect(read.called).to.be.false;
	});

	it('retries failed reads and reuses startup catalogs for concurrent production requests', async () => {
		stub(process, 'env').value({...process.env, NODE_ENV: 'production'});
		read.onFirstCall().rejects(new Error('ENOENT'));
		read.resolves('{"greeting":"Hello"}');
		expect(await resolveConfiguredLocales(['en'])).to.deep.equal(['en']);
		expect(await resolveConfiguredLocales(['en'])).to.deep.equal(['en']);
		expect(await Promise.all([loadTranslation('en'), loadTranslation('en')])).to.deep.equal([
			{greeting: 'Hello'}, {greeting: 'Hello'}
		]);
		expect(read.callCount).to.equal(2);
	});
});
