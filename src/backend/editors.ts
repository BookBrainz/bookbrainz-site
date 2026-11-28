/*
 * TODO: the Bookshelf models are untyped, so the no-unsafe rules cannot hold in the queries below.
 * Replace the disables with proper ORM types.
 */
/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return */
import type {EditorProfile, Gender, TitleUnlock} from '../common/types/site';
import type {ORM} from 'bookbrainz-data';
import {pick} from 'lodash';


type ProfileEditData = {
	editor: EditorProfile,
	genders: Gender[],
	titles: TitleUnlock[]
};

// The editor row also holds the OAuth tokens of the editor, so the form gets only the fields it reads
const profileFields: Array<keyof EditorProfile> = ['area', 'bio', 'gender', 'id', 'name', 'titleUnlockId'];

// Null when the editor does not exist
export async function getProfileEditData(orm: ORM, {editorId}: {editorId: number}): Promise<ProfileEditData | null> {
	const {Editor} = orm;
	const [editorModel, titleUnlockModel, genderModel] = await Promise.all([
		new Editor({id: editorId}).fetch({require: false, withRelated: ['area', 'gender']}),
		new orm.TitleUnlock().where('editor_id', editorId).fetchAll({require: false, withRelated: ['title']}),
		new orm.Gender().fetchAll({require: false})
	]);
	if (!editorModel) {
		return null;
	}
	const editor: EditorProfile = editorModel.toJSON();
	return {
		editor: pick(editor, profileFields),
		genders: genderModel ? genderModel.toJSON() : [],
		titles: titleUnlockModel ? titleUnlockModel.toJSON() : []
	};
}

export async function getGenders(orm: ORM): Promise<Gender[]> {
	const genders = await new orm.Gender().orderBy('id').fetchAll();
	return genders.toJSON();
}
