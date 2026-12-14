import { expect, test } from 'bun:test';
import { mockIPC } from '@tauri-apps/api/mocks';
import { SESSION_MODE, SPEAKER } from '../constants';
import { errorMessage, getReply } from '../services/session-services';

test('streams reply deltas and preserves structured IPC rejections', async () => {
	const SESSION = {
		mode: SESSION_MODE.gemini,
		topic: 'Explain a decision',
		turns: [{ id: 'turn-1', speaker: SPEAKER.learner, text: 'I chose the simpler approach.' }],
	};
	const REJECTION = { code: 'response', message: 'Gemini could not complete its response.' };
	const RECEIVED = [];
	const ORIGINAL_WINDOW = globalThis.window;
	globalThis.window = { crypto: globalThis.crypto };
	try {
		mockIPC((command, { topic, turns, deltas }) => {
			expect(command).toBe('colleague_reply');
			expect(topic).toBe(SESSION.topic);
			expect(turns).toEqual([{ speaker: SPEAKER.learner, text: SESSION.turns[0].text }]);
			window.__TAURI_INTERNALS__.runCallback(deltas.id, { index: 0, message: 'What did' });
			window.__TAURI_INTERNALS__.runCallback(deltas.id, { index: 1, message: ' you choose?' });
			return { text: 'What did you choose?', usage: null };
		});
		await expect(getReply(SESSION, (text) => RECEIVED.push(text))).resolves.toEqual({
			text: 'What did you choose?',
			usage: null,
		});
		expect(RECEIVED).toEqual(['What did', ' you choose?']);

		mockIPC(() => Promise.reject(REJECTION));
		const FAILED_REPLY = getReply(SESSION, () => {});
		await expect(FAILED_REPLY).rejects.toBe(REJECTION);
		expect(await FAILED_REPLY.catch(errorMessage)).toBe(REJECTION.message);
	} finally {
		globalThis.window = ORIGINAL_WINDOW;
	}
});
