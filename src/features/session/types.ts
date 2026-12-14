import type { Feedback, Session_Serialize, Usage_Serialize } from '@/ipc/speaking-session';

export type {
	Feedback,
	Session_Serialize as Session,
	SessionTurn_Serialize as Turn,
	Usage_Serialize as Usage,
} from '@/ipc/speaking-session';

export type SessionStore = { active: Session_Serialize | null; history: Session_Serialize[] };

export type ColleagueReply = { text: string; usage: Usage_Serialize | null };
export type TutorReview = { feedback: Feedback; usage: Usage_Serialize | null };
