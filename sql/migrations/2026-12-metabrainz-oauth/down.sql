BEGIN;

ALTER TABLE bookbrainz.editor
	ADD COLUMN metabrainz_oauth_access_token TEXT,
	ADD COLUMN metabrainz_oauth_refresh_token TEXT;

UPDATE bookbrainz.editor e
	SET metabrainz_oauth_access_token = o.access_token,
		metabrainz_oauth_refresh_token = o.refresh_token
	FROM bookbrainz.external_service_oauth o
	WHERE o.editor_id = e.id AND o.service = 'metabrainz';

DELETE FROM bookbrainz.external_service_oauth WHERE service = 'metabrainz';

COMMIT;
