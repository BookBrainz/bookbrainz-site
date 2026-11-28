export type SiteUser = {
	id: number,
	name: string,
	privs: number
};

// An editor as the pages name and link them: never the whole row, which holds the editor's OAuth tokens
export type EditorRef = {
	id: number,
	name: string
};

export type Gender = {
	id: number,
	name: string
};

export type EditorProfile = {
	// Missing when the editor has not set one
	area?: {id: number, name: string},
	bio: string,
	gender?: Gender,
	id: number,
	name: string,
	titleUnlockId: number | null
};

export type TitleUnlock = {
	id: number,
	title: {title: string}
};

export type Alert = {
	level: 'danger' | 'info' | 'success' | 'warning',
	message: string
};

export type MergeEntity = {
	bbid: string,
	type: string
};

export type MergeQueue = {
	entityType: string,
	mergingEntities: Record<string, MergeEntity>,
	seriesEntityType: string | null
};

// What the MetaBrainz login reported about someone who has no BookBrainz account yet
export type MetaBrainzProfile = {
	gender?: string,
	username?: string
};

export type SiteSession = {
	mbProfile?: MetaBrainzProfile,
	mergeQueue?: MergeQueue | null,
	redirectTo?: string
};
