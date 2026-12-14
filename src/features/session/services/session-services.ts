import { Channel, isTauri } from '@tauri-apps/api/core';
import { commands as geminiCommands } from '@/ipc/gemini';
import {
	commands,
	type ReplyAction_Deserialize,
	type ReplyEvent_Deserialize,
	type ReplyEvent_Serialize,
} from '@/ipc/speaking-session';
import { SESSION_STORAGE_KEY } from '../constants';

export { isTauri as isDesktop };

export function geminiModel() {
	return geminiCommands.geminiModel();
}
export const { finishSession, recordReplyLatency, selectSession } = commands;

export async function loadDesktopSessions(importLegacy = false) {
	let legacy: string | null = null;
	let warning = '';
	if (importLegacy) {
		try {
			legacy = localStorage.getItem(SESSION_STORAGE_KEY);
		} catch {
			warning = 'Could not read the previous session history.';
		}
	}
	try {
		return { store: await commands.loadSessions(legacy), warning };
	} catch (error) {
		if (typeof error !== 'object' || !error || !('code' in error) || error.code !== 'session_import') throw error;
		return { store: await commands.loadSessions(null), warning: errorMessage(error) };
	}
}

export async function getDesktopReply(action: ReplyAction_Deserialize, onEvent: (event: ReplyEvent_Serialize) => void) {
	const EVENTS = new Channel<ReplyEvent_Deserialize>((event) => {
		// biome-ignore lint/nursery/noUnsafeTypeAssertion: Specta uses the command input type for channel data serialized by Rust.
		onEvent(event as ReplyEvent_Serialize);
	});
	try {
		return await commands.sessionReply(action, EVENTS);
	} finally {
		EVENTS.onmessage = () => {};
	}
}

export function errorMessage(error: unknown): string {
	if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') {
		return error.message;
	}
	return 'Something interrupted the session. Please try again.';
}
