/*
 * Copyright (C) 2015       Ben Ockmore
 *               2015-2016  Sean Burke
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

import * as error from '../../common/helpers/error';

import {DELETED_EDITOR_CACHED_METABRAINZ_NAME} from './editor';
import OAuth2Strategy from 'passport-oauth2';
import type {ORM} from 'bookbrainz-data';
import {PrivilegeType} from '../../common/helpers/privileges-utils';
import StrategyMock from './mock-passport-strategy';
import _ from 'lodash';
import config from '../../common/helpers/config';
import log from 'log';
import passport from 'passport';
import request from 'superagent';
import status from 'http-status';


declare module 'express-serve-static-core' {
	interface Request {
		user: any;
	}
}

class MetaBrainzOAuth2Strategy extends OAuth2Strategy {
	userProfile(accessToken:string, done:OAuth2Strategy.VerifyCallback) {
		const {oAuthBaseURL} = config.musicbrainz;
		const introspectUrl = `${oAuthBaseURL}/introspect`;

		request
			.post(introspectUrl.toString())
			.type('form')
			.send({
				/* eslint-disable camelcase */
				client_id: config.musicbrainz.clientID,
				client_secret: config.musicbrainz.clientSecret,
				token: accessToken,
				token_type_hint: 'access_token'
				/* eslint-enable camelcase */
			})
			.then((response) => {
				if (!response?.body?.active) {
					return done(new Error('Access token is not active'));
				}
				return done(null, response.body);
			})
			.catch((err) => {
				if (err.status) {
					return done(new Error(`Introspection request failed with status ${err.status}`));
				}

				return done(err);
			});
	}
}

export const METABRAINZ_SCOPES = ['profile'];

export type MetaBrainzToken = {
	accessToken: string,
	expiresIn?: number,
	refreshToken: string
};

export function saveMetaBrainzToken(orm: ORM, editorId: number, token: MetaBrainzToken) {
	const expires = token.expiresIn ? Math.floor(Date.now() / 1000) + token.expiresIn : null;
	return orm.func.externalServiceOauth.saveOauthToken(
		editorId, 'metabrainz', token.accessToken, token.refreshToken, expires, METABRAINZ_SCOPES, orm
	);
}

async function _updateMetaBrainzUser(orm:ORM, bbUserJSON, mbUserJSON) {
	const {Editor} = orm;
	const bbUserId = _.get(bbUserJSON, 'id');
	let fetchedEditor;
	if (bbUserId) {
		fetchedEditor = await new Editor({id: bbUserJSON.id})
			.fetch({require: true});
	}
	else {
		fetchedEditor = await new Editor({metabrainzUserId: mbUserJSON.sub})
			.fetch({require: false});
		if (!fetchedEditor) {
			return null;
		}
	}
	return fetchedEditor.save({
		cachedMetabrainzName: mbUserJSON.name,
		metabrainzUserId: mbUserJSON.sub
	}, {patch: true});
}

function getSerializedUserId(user) {
	return _.isObject(user) ? _.get(user, 'id') : user;
}

export async function deserializeEditor(orm: ORM, serializedUser) {
	const editorId = getSerializedUserId(serializedUser);
	if (!editorId) {
		return false;
	}

	const {Editor} = orm;
	const editor = await new Editor({id: editorId}).fetch({require: false});
	if (!editor) {
		return false;
	}

	const editorJSON = editor.toJSON();
	if (editorJSON.cachedMetabrainzName === DELETED_EDITOR_CACHED_METABRAINZ_NAME) {
		return false;
	}

	return editorJSON;
}

export function verifyMetaBrainzLogin(orm: ORM) {
	return async (
		req: any, accessToken: string, refreshToken: string, params, profile, done: OAuth2Strategy.VerifyCallback
	) => {
		const token: MetaBrainzToken = {accessToken, expiresIn: params?.expires_in, refreshToken};
		try {
			const updatedUser = await _updateMetaBrainzUser(orm, req.user, profile);
			if (!updatedUser) {
				req.session.mbToken = token;
				return done(null, false, profile);
			}
			await saveMetaBrainzToken(orm, updatedUser.id, token);
			return done(null, updatedUser.toJSON());
		}
		catch (err) {
			return done(err, false, profile);
		}
	};
}

export function init(app) {
	const {orm} = app.locals as {orm: ORM};
	try {
		let strategy;
		// eslint-disable-next-line node/no-process-env
		if (process.env.NODE_ENV === 'test') {
			strategy = new StrategyMock({userId: 123456},
				async (user, done) => {
					try {
						const linkedUser = await new orm.Editor({id: user.id})
							.fetch({require: true});

						// Logged in, associate
						return done(null, linkedUser.toJSON());
					}
					catch (err) {
						return done(err, false);
					}
				});
		}
		else {
			const {oAuthBaseURL} = config.musicbrainz;
			const {clientID, clientSecret, callbackURL} = config.musicbrainz;

			const options:OAuth2Strategy.StrategyOptionsWithRequest = {
				authorizationURL: `${oAuthBaseURL}/authorize`,
				callbackURL,
				clientID,
				clientSecret,
				passReqToCallback: true,
				scope: METABRAINZ_SCOPES,
				tokenURL: `${oAuthBaseURL}/token`
			};
			strategy = new MetaBrainzOAuth2Strategy(options, verifyMetaBrainzLogin(orm));
		}
		passport.use(strategy);

		passport.serializeUser((user, done) => {
			const userId = getSerializedUserId(user);
			if (!userId) {
				return done(new Error('Cannot serialize user without an editor ID'));
			}
			return done(null, userId);
		});

		passport.deserializeUser((serializedUser, done) => {
			deserializeEditor(orm, serializedUser)
				.then(user => done(null, user))
				.catch(err => done(err));
		});

		app.use(passport.initialize());
		app.use(passport.session());
		return true;
	}
	catch (strategyError) {
		log.error('Error setting up OAuth strategy %s. You will not be able to log in', strategyError.message);
		return null;
	}
}

export function isAuthenticated(req, res, next) {
	if (req.isAuthenticated()) {
		return next();
	}

	req.session.redirectTo = req.originalUrl;

	return res.redirect(status.SEE_OTHER, '/auth');
}

export function isAuthenticatedForHandler(req, res, next) {
	if (req.isAuthenticated()) {
		return next();
	}

	return error.sendErrorAsJSON(res, new error.NotAuthenticatedError());
}

export function isCollectionOwner(req, res, next) {
	if (req.user.id === res.locals.collection.ownerId) {
		return next();
	}

	throw new error.PermissionDeniedError(
		'You do not have permission to edit/delete this collection', req
	);
}

export function isCollectionOwnerOrCollaborator(req, res, next) {
	const {collection} = res.locals;
	if (req.user.id === collection.ownerId ||
		collection.collaborators.filter(collaborator => collaborator.id === req.user.id).length) {
		return next();
	}

	throw new error.PermissionDeniedError(
		'You do not have permission to edit this collection', req
	);
}

export function isAuthenticatedForCollectionView(req, res, next) {
	const {collection} = res.locals;
	if (collection.public) {
		return next();
	}
	if (req.user) {
		return isCollectionOwnerOrCollaborator(req, res, next);
	}
	throw new error.PermissionDeniedError(
		'You do not have permission to view this collection', req
	);
}

export function isAuthorized(priv: PrivilegeType) {
	return async (req, res, next) => {
		try {
			const {Editor} = req.app.locals.orm;
			const editor = await Editor.query({where: {id: req.user.id}})
				.fetch({require: true});
			/* eslint-disable no-bitwise */
			if (editor.get('privs') & priv) {
				return next();
			}
			throw new error.NotAuthorizedError(
				'You do not have the privilege to access this route', req
			);
		}
		catch (err) {
			return next(err);
		}
	};
}
