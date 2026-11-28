import type {EditorRef} from './site';
import type {EntityTypeString} from 'bookbrainz-data/lib/types/entity';


export type RevisionEntity = {
	bbid: string,
	defaultAlias?: {name: string},
	parentAlias?: {name: string},
	type: EntityTypeString
};

export type RevisionNote = {
	author: EditorRef,
	content: string,
	id: number
};

export type Revision = {
	// A string on the Express pages, which get the revisions as JSON
	createdAt: Date | string,
	editor: EditorRef,
	entities: RevisionEntity[],
	isMerge: boolean,
	notes?: RevisionNote[],
	revisionId: number
};
