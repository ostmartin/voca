import { expect, test } from 'bun:test';
import { mockIPC } from '@tauri-apps/api/mocks';
import { getSessionReply } from '../services/session-services';

test('sends session reply actions and renders the saved state and streamed text returned by Rust', async () => {
	const submit = {
		kind: 'submit',
		sessionId: 'session',
		previousTurnId: 'opening',
		text: 'A local database.',
		input: 'text',
	};
	const retry = { kind: 'retry', sessionId: 'session', previousTurnId: 'learner' };
	const delta = { kind: 'delta', value: 'What trade-off did you make?' };
	const pending = {
		session: { id: 'session', turns: [{ id: 'learner', speaker: 'learner', text: submit.text }] },
		phase: 'retry-reply',
	};
	const saved = { kind: 'session', value: pending };
	const error = { code: 'network', message: 'The provider was interrupted.' };
	const received = [];
	const originalWindow = globalThis.window;
	globalThis.window = { crypto: globalThis.crypto };
	try {
		mockIPC((command, { action, events }) => {
			expect(command).toBe('session_reply');
			expect(action).toEqual(submit);
			window.__TAURI_INTERNALS__.runCallback(events.id, { index: 0, message: saved });
			return { state: pending, replyText: null, error: error };
		});
		await expect(getSessionReply(submit, (event) => received.push(event))).resolves.toEqual({
			state: pending,
			replyText: null,
			error: error,
		});

		mockIPC((command, { action, events }) => {
			expect(command).toBe('session_reply');
			expect(action).toEqual(retry);
			window.__TAURI_INTERNALS__.runCallback(events.id, { index: 0, message: delta });
			return { state: { ...pending, phase: 'ready' }, replyText: delta.value, error: null };
		});
		const reply = await getSessionReply(retry, (event) => received.push(event));
		expect(reply.state.phase).toBe('ready');
		expect(received).toEqual([saved, delta]);
	} finally {
		globalThis.window = originalWindow;
	}
});
