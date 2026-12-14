import { Channel, isTauri } from '@tauri-apps/api/core';
import { commands as geminiCommands } from '@/ipc/gemini';
import { commands as sessionCommands } from '@/ipc/speaking-session';
import { SESSION_MODE } from '../constants';
import type { ColleagueReply, Session, TutorReview } from '../types';
import { demoFeedback, demoReply } from './demo-colleague';

function transcript(session: Session) {
	return session.turns.map(({ speaker, text }) => ({ speaker, text }));
}

export function isDesktop(): boolean {
	return isTauri();
}

export function geminiModel(): Promise<string> {
	return geminiCommands.geminiModel();
}

export async function getReply(session: Session, onText: (text: string) => void): Promise<ColleagueReply> {
	if (session.mode === SESSION_MODE.demo) {
		const TEXT = demoReply(session.topic, session.turns);
		onText(TEXT);
		return { text: TEXT, usage: null };
	}
	const DELTAS = new Channel<string>(onText);
	try {
		return await sessionCommands.colleagueReply(session.topic, transcript(session), DELTAS);
	} finally {
		DELTAS.onmessage = () => {};
	}
}

export function getFeedback(session: Session): Promise<TutorReview> {
	if (session.mode === SESSION_MODE.demo) {
		return Promise.resolve({ feedback: demoFeedback(session.turns), usage: null });
	}
	return sessionCommands.tutorFeedback(session.topic, transcript(session));
}

export function errorMessage(error: unknown): string {
	if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') {
		return error.message;
	}
	return 'Something interrupted the session. Please try again.';
}
