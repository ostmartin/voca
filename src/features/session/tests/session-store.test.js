import { expect, test } from 'bun:test';
import { SESSION_MODE, SESSION_STORAGE_KEY, SPEAKER } from '../constants';
import { readSessions, writeSessions } from '../helpers/session-store';

test('restores stable keys for repeated legacy turns and preserves existing IDs', () => {
	const LEGACY_TURN = { speaker: SPEAKER.learner, text: 'I chose the simpler approach.' };
	const SESSION = {
		id: 'saved-session',
		topic: 'Explain a decision',
		mode: SESSION_MODE.demo,
		model: null,
		startedAt: 1,
		endedAt: 2,
		turns: [LEGACY_TURN, LEGACY_TURN, { ...LEGACY_TURN, id: 'existing-turn' }],
		feedback: null,
		replyLatencies: [],
		usage: [],
		callsWithoutUsage: 0,
	};
	const RECORDS = new Map([[SESSION_STORAGE_KEY, JSON.stringify({ active: SESSION, history: [SESSION] })]]);
	const ORIGINAL = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
	Object.defineProperty(globalThis, 'localStorage', {
		configurable: true,
		value: {
			getItem: (key) => RECORDS.get(key) ?? null,
			setItem: (key, value) => RECORDS.set(key, value),
		},
	});

	try {
		const RESTORED = readSessions();
		const TURNS = RESTORED.active?.turns;
		expect(TURNS?.map(({ id }) => id)).toEqual(['legacy-0', 'legacy-1', 'existing-turn']);
		expect(RESTORED.history[0]?.turns).toEqual(TURNS);
		expect(readSessions()).toEqual(RESTORED);
		expect(writeSessions(RESTORED)).toBe(true);
		expect(readSessions()).toEqual(RESTORED);
	} finally {
		if (ORIGINAL) Object.defineProperty(globalThis, 'localStorage', ORIGINAL);
		if (!ORIGINAL) Reflect.deleteProperty(globalThis, 'localStorage');
	}
});
