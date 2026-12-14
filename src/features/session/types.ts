import type { Session_Serialize } from '@/ipc/speaking-session';

export type {
	Feedback,
	Session_Serialize as Session,
	SessionTurn_Serialize as Turn,
} from '@/ipc/speaking-session';

export type SessionStore = { active: Session_Serialize | null; history: Session_Serialize[] };
