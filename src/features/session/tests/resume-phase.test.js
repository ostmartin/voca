import { expect, test } from 'bun:test';
import { PHASE, SESSION_MODE, SPEAKER } from '../constants';
import { resumePhase } from '../helpers/resume-phase';

/** @type {import("../types").Session} */
const SESSION = {
	id: 'test-session',
	topic: 'Explain a decision',
	mode: SESSION_MODE.DEMO,
	model: null,
	startedAt: 1,
	endedAt: null,
	turns: [],
	feedback: null,
	replyLatencies: [],
	usage: [],
	callsWithoutUsage: 0,
};

test('restores setup when there is no active session', () => {
	expect(resumePhase(null)).toBe(PHASE.SETUP);
});

test('retries a reply when the session ends on a learner turn', () => {
	const session = { ...SESSION, turns: [{ speaker: SPEAKER.LEARNER, text: 'I chose the simpler approach.' }] };
	expect(resumePhase(session)).toBe(PHASE.RETRY_REPLY);
});

test("restores the learner's turn after a colleague reply", () => {
	const session = { ...SESSION, turns: [{ speaker: SPEAKER.COLLEAGUE, text: 'What did you choose?' }] };
	expect(resumePhase(session)).toBe(PHASE.READY);
});

test('retries feedback for an ended session without a review', () => {
	expect(resumePhase({ ...SESSION, endedAt: 2 })).toBe(PHASE.RETRY_REVIEW);
});

test('restores a finished review', () => {
	const feedback = { corrections: [], alternatives: [], recommendation: 'Give one concrete example next time.' };
	expect(resumePhase({ ...SESSION, endedAt: 2, feedback })).toBe(PHASE.COMPLETE);
});
