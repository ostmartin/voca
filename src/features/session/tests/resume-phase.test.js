import { expect, test } from 'bun:test';
import { PHASE, SESSION_MODE, SPEAKER } from '../constants';
import { resumePhase } from '../helpers/resume-phase';

/** @type {import("../types").Session} */
const SESSION = {
	id: 'test-session',
	topic: 'Explain a decision',
	mode: SESSION_MODE.demo,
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
	expect(resumePhase(null)).toBe(PHASE.setup);
});

test('retries a reply when the session ends on a learner turn', () => {
	const RESTORED_SESSION = { ...SESSION, turns: [{ speaker: SPEAKER.learner, text: 'I chose the simpler approach.' }] };
	expect(resumePhase(RESTORED_SESSION)).toBe(PHASE.retryReply);
});

test("restores the learner's turn after a colleague reply", () => {
	const RESTORED_SESSION = { ...SESSION, turns: [{ speaker: SPEAKER.colleague, text: 'What did you choose?' }] };
	expect(resumePhase(RESTORED_SESSION)).toBe(PHASE.ready);
});

test('retries feedback for an ended session without a review', () => {
	expect(resumePhase({ ...SESSION, endedAt: 2 })).toBe(PHASE.retryReview);
});

test('restores a finished review', () => {
	const FEEDBACK = { corrections: [], alternatives: [], recommendation: 'Give one concrete example next time.' };
	expect(resumePhase({ ...SESSION, endedAt: 2, feedback: FEEDBACK })).toBe(PHASE.complete);
});
