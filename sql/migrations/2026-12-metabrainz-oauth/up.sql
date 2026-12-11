ALTER TYPE bookbrainz.external_service_oauth_type ADD VALUE IF NOT EXISTS 'metabrainz';

BEGIN;

INSERT INTO bookbrainz.external_service_oauth (editor_id, service, access_token, refresh_token, scopes)
	SELECT id, 'metabrainz', metabrainz_oauth_access_token, metabrainz_oauth_refresh_token, '{profile}'
	FROM bookbrainz.editor
	WHERE metabrainz_oauth_access_token IS NOT NULL
ON CONFLICT (editor_id, service) DO NOTHING;

ALTER TABLE bookbrainz.editor
	DROP COLUMN metabrainz_oauth_access_token,
	DROP COLUMN metabrainz_oauth_refresh_token;

COMMIT;
