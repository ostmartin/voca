import type { SESSION_MODE, SPEAKER, TURN_INPUT } from './constants';

export type Turn = { id: string; speaker: SPEAKER; text: string; input?: TURN_INPUT };

export type Usage = {
	promptTokenCount: number;
	candidatesTokenCount: number;
	thoughtsTokenCount: number;
	cachedContentTokenCount: number;
};

export type Alternative = { original: string; replacement: string };

export type Feedback = {
	corrections: (Alternative & { explanation: string })[];
	alternatives: Alternative[];
	recommendation: string;
};

export type Session = {
	id: string;
	topic: string;
	mode: SESSION_MODE;
	model: string | null;
	startedAt: number;
	endedAt: number | null;
	turns: Turn[];
	feedback: Feedback | null;
	replyLatencies: number[];
	usage: Usage[];
	callsWithoutUsage: number;
};

export type ColleagueReply = { text: string; usage: Usage | null };
export type TutorReview = { feedback: Feedback; usage: Usage | null };

export type SessionStore = { active: Session | null; history: Session[] };
