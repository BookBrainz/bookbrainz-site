import type {EntityTypeString} from 'bookbrainz-data/lib/types/entity';


// Editors, areas and collections get their name as the default alias
type Named = {defaultAlias: {name: string}};

// What the search index returns for each kind: entities have a bbid, editors and collections an id, and areas both (the bbid is their MusicBrainz gid)
export type EntitySearchResult = {
	aliasSet?: {aliases?: Array<{id: number, name: string}>},
	authors?: string[],
	bbid: string,
	defaultAlias?: {id: number, name: string},
	disambiguation?: {comment: string},
	type: EntityTypeString
};
export type EditorSearchResult = Named & {id: number, name: string, privs: number, type: 'Editor'};
type AreaSearchResult = Named & {bbid: string, disambiguation: {comment: string}, id: number, type: 'Area'};
type CollectionSearchResult = Named & {id: string, type: 'Collection'};
export type SearchResult = EntitySearchResult | EditorSearchResult | AreaSearchResult | CollectionSearchResult;
