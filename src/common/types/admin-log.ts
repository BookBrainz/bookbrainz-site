import type {AdminActionType} from '../helpers/privileges-utils';
import type {EditorRef} from './site';


// An admin log as the admin logs page reads it, with the admin and the editor it concerns
export type AdminLog = {
	actionType: AdminActionType,
	admin: EditorRef,
	adminId: number,
	id: number,
	newPrivs: number | null,
	note: string,
	oldPrivs: number | null,
	targetUser: EditorRef,
	targetUserId: number,
	time: Date
};
