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

import {bbidFromBookBrainzURL} from '../../../../src/common/helpers/utils';
import chai from 'chai';


const {expect} = chai;
const BBID = 'd573ae49-7a1b-4521-bb89-29d2a7fc9536';

describe('bbidFromBookBrainzURL', () => {
	it('should extract a BBID from a beta author URL', () => {
		expect(bbidFromBookBrainzURL(
			`https://beta.bookbrainz.org/author/${BBID}`
		)).to.equal(BBID);
	});

	it('should extract a BBID when the URL has a trailing hash', () => {
		expect(bbidFromBookBrainzURL(
			`https://beta.bookbrainz.org/author/${BBID}#`
		)).to.equal(BBID);
	});

	it('should extract a BBID from a hash fragment', () => {
		expect(bbidFromBookBrainzURL(
			`https://beta.bookbrainz.org/author/${BBID}#relationships`
		)).to.equal(BBID);
	});

	it('should extract a BBID from an aliases subpage', () => {
		expect(bbidFromBookBrainzURL(
			`https://beta.bookbrainz.org/author/${BBID}/aliases`
		)).to.equal(BBID);
	});

	it('should extract a BBID from a relationships subpage', () => {
		expect(bbidFromBookBrainzURL(
			`https://beta.bookbrainz.org/author/${BBID}/relationships`
		)).to.equal(BBID);
	});

	it('should extract a BBID from a production URL', () => {
		expect(bbidFromBookBrainzURL(
			`https://bookbrainz.org/author/${BBID}`
		)).to.equal(BBID);
	});

	it('should extract a BBID from a www URL', () => {
		expect(bbidFromBookBrainzURL(
			`https://www.bookbrainz.org/author/${BBID}`
		)).to.equal(BBID);
	});

	it('should extract a BBID when the URL has a query string', () => {
		expect(bbidFromBookBrainzURL(
			`https://bookbrainz.org/author/${BBID}?revision=1`
		)).to.equal(BBID);
	});

	it('should extract a BBID when the URL has a trailing slash', () => {
		expect(bbidFromBookBrainzURL(
			`https://bookbrainz.org/author/${BBID}/`
		)).to.equal(BBID);
	});

	it('should extract a BBID from an edition-group URL', () => {
		expect(bbidFromBookBrainzURL(
			`https://bookbrainz.org/edition-group/${BBID}`
		)).to.equal(BBID);
	});

	it('should ignore surrounding whitespace', () => {
		expect(bbidFromBookBrainzURL(
			`  https://beta.bookbrainz.org/author/${BBID}#  `
		)).to.equal(BBID);
	});

	it('should return the same BBID on a later paste', () => {
		const url = `https://beta.bookbrainz.org/author/${BBID}#`;
		expect(bbidFromBookBrainzURL(url)).to.equal(BBID);
		expect(bbidFromBookBrainzURL(url)).to.equal(BBID);
	});

	it('should return null for a plain name', () => {
		expect(bbidFromBookBrainzURL('Jane Austen')).to.equal(null);
	});

	it('should return null for a bare BBID', () => {
		expect(bbidFromBookBrainzURL(BBID)).to.equal(null);
	});
});
