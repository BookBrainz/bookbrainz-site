import type {EditorRef} from './site';
import type {EntityTypeString} from 'bookbrainz-data/lib/types/entity';


type CollectionBase = {
	description: string,
	entityType: EntityTypeString,
	id: string,
	// A count from PostgreSQL comes as a string
	itemCount: number | string,
	// A string once the page has fetched more collections as JSON, and on the Express pages
	lastModified: Date | string,
	name: string,
	public: boolean
};

// A collection of the public collections, with its owner
export type PublicCollection = CollectionBase & {owner: EditorRef};

// A collection of an editor's collections, which the editor owns or helps with
export type EditorCollection = CollectionBase & {isOwner: boolean};
