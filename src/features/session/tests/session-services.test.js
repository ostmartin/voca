import { expect, test } from 'bun:test';
import { mockIPC } from '@tauri-apps/api/mocks';
import { getDesktopReply } from '../services/session-services';

test('sends desktop reply actions and renders the saved state and streamed text returned by Rust', async () => {
	const SUBMIT = {
		kind: 'submit',
		sessionId: 'session',
		previousTurnId: 'opening',
		text: 'A local database.',
		input: 'text',
	};
	const RETRY = { kind: 'retry', sessionId: 'session', previousTurnId: 'learner' };
	const DELTA = { kind: 'delta', value: 'What trade-off did you make?' };
	const PENDING = {
		session: { id: 'session', turns: [{ id: 'learner', speaker: 'learner', text: SUBMIT.text }] },
		phase: 'retry-reply',
	};
	const SAVED = { kind: 'session', value: PENDING };
	const ERROR = { code: 'network', message: 'The provider was interrupted.' };
	const RECEIVED = [];
	const ORIGINAL_WINDOW = globalThis.window;
	globalThis.window = { crypto: globalThis.crypto };
	try {
		mockIPC((command, { action, events }) => {
			expect(command).toBe('session_reply');
			expect(action).toEqual(SUBMIT);
			window.__TAURI_INTERNALS__.runCallback(events.id, { index: 0, message: SAVED });
			return { state: PENDING, replyText: null, error: ERROR };
		});
		await expect(getDesktopReply(SUBMIT, (event) => RECEIVED.push(event))).resolves.toEqual({
			state: PENDING,
			replyText: null,
			error: ERROR,
		});

		mockIPC((command, { action, events }) => {
			expect(command).toBe('session_reply');
			expect(action).toEqual(RETRY);
			window.__TAURI_INTERNALS__.runCallback(events.id, { index: 0, message: DELTA });
			return { state: { ...PENDING, phase: 'ready' }, replyText: DELTA.value, error: null };
		});
		const REPLY = await getDesktopReply(RETRY, (event) => RECEIVED.push(event));
		expect(REPLY.state.phase).toBe('ready');
		expect(RECEIVED).toEqual([SAVED, DELTA]);
	} finally {
		globalThis.window = ORIGINAL_WINDOW;
	}
});
