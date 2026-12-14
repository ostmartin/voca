import { Channel, isTauri } from '@tauri-apps/api/core';
import { commands as geminiCommands } from '@/ipc/gemini';
import { commands as sessionCommands } from '@/ipc/speaking-session';
import { SESSION_MODE, SESSION_STORAGE_KEY } from '../constants';
import { demoFeedback, demoReply } from '../helpers/demo-colleague';
import type { ColleagueReply, Session, SessionStore, TutorReview } from '../types';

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

export async function loadDesktopSessions(): Promise<{ store: SessionStore; warning: string }> {
	let legacy: string | null = null;
	let warning = '';
	try {
		legacy = localStorage.getItem(SESSION_STORAGE_KEY);
	} catch {
		warning = 'Could not read the previous session history.';
	}
	try {
		return { store: await sessionCommands.loadSessions(legacy), warning };
	} catch (error) {
		if (typeof error !== 'object' || !error || !('code' in error) || error.code !== 'session_import') throw error;
		return { store: await sessionCommands.loadSessions(null), warning: errorMessage(error) };
	}
}

export async function saveDesktopSession(session: Session | null): Promise<boolean> {
	try {
		await sessionCommands.saveActiveSession(session);
		return true;
	} catch {
		return false;
	}
}
