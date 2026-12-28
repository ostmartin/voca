import { Channel } from '@tauri-apps/api/core';
import {
	commands,
	type ReplyAction_Deserialize,
	type ReplyEvent_Deserialize,
	type ReplyEvent_Serialize,
} from '@/ipc/speaking-session';

export const { finishSession, loadSessions, recordReplyLatency, selectSession } = commands;

export async function getSessionReply(action: ReplyAction_Deserialize, onEvent: (event: ReplyEvent_Serialize) => void) {
	const events = new Channel<ReplyEvent_Deserialize>((event) => {
		// biome-ignore lint/nursery/noUnsafeTypeAssertion: Specta uses the command input type for channel data serialized by Rust.
		onEvent(event as ReplyEvent_Serialize);
	});
	try {
		return await commands.sessionReply(action, events);
	} finally {
		events.onmessage = () => {};
	}
}

export function errorMessage(error: unknown): string {
	if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string') {
		return error.message;
	}
	return 'Something interrupted the session. Please try again.';
}
