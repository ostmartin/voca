import { expect, test } from 'bun:test';
import { SESSION_MODE, SESSION_STORAGE_KEY, SPEAKER } from '../constants';
import { readSessions, writeSessions } from '../helpers/session-store';

test('restores stable keys for repeated legacy turns and preserves existing IDs', () => {
	const legacyTurn = { speaker: SPEAKER.LEARNER, text: 'I chose the simpler approach.' };
	const session = {
		id: 'saved-session',
		topic: 'Explain a decision',
		mode: SESSION_MODE.DEMO,
		model: null,
		startedAt: 1,
		endedAt: 2,
		turns: [legacyTurn, legacyTurn, { ...legacyTurn, id: 'existing-turn' }],
		feedback: null,
		replyLatencies: [],
		usage: [],
		callsWithoutUsage: 0,
	};
	const records = new Map([[SESSION_STORAGE_KEY, JSON.stringify({ active: session, history: [session] })]]);
	const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
	Object.defineProperty(globalThis, 'localStorage', {
		configurable: true,
		value: {
			getItem: (key) => records.get(key) ?? null,
			setItem: (key, value) => records.set(key, value),
		},
	});

	try {
		const restored = readSessions();
		const turns = restored.active?.turns;
		expect(turns?.map(({ id }) => id)).toEqual(['legacy-0', 'legacy-1', 'existing-turn']);
		expect(restored.history[0]?.turns).toEqual(turns);
		expect(readSessions()).toEqual(restored);
		expect(writeSessions(restored)).toBe(true);
		expect(readSessions()).toEqual(restored);
	} finally {
		if (original) Object.defineProperty(globalThis, 'localStorage', original);
		if (!original) Reflect.deleteProperty(globalThis, 'localStorage');
	}
});
