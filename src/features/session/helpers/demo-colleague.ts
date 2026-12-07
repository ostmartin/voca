import { SPEAKER } from '../constants';
import type { Feedback, Turn } from '../types';

const EXCERPT_WORD_LIMIT = 8;

export function demoReply(topic: string, turns: Turn[]): string {
	const LEARNER_TURNS = turns.filter((turn) => turn.speaker === SPEAKER.learner);
	const LAST_REPLY = LEARNER_TURNS.at(-1);
	if (!LAST_REPLY) {
		return `Let's talk about ${topic}. Can you walk me through a specific example from your work?`;
	}

	const EXCERPT = LAST_REPLY.text
		.split(/\s+/)
		.slice(0, EXCERPT_WORD_LIMIT)
		.join(' ')
		.replace(/[.!?]+$/, '');
	const QUESTIONS = [
		'What trade-off did you have to make?',
		'How did you communicate that to your team?',
		'What would you do differently next time?',
	];
	return `You mentioned “${EXCERPT}”. ${QUESTIONS[(LEARNER_TURNS.length - 1) % QUESTIONS.length]}`;
}

export function demoFeedback(turns: Turn[]): Feedback {
	const EXPRESSIONS = [
		{ original: 'make a decision', replacement: 'decide on an approach' },
		{ original: 'talk with my team', replacement: 'discuss it with my team' },
		{ original: 'fix the problem', replacement: 'resolve the issue' },
	];
	const LEARNER_TURNS = turns.filter((turn) => turn.speaker === SPEAKER.learner);
	return {
		corrections: [],
		alternatives: EXPRESSIONS.filter(({ original }) => LEARNER_TURNS.some(({ text }) => text.includes(original))),
		recommendation:
			'In your next session, explain one decision in three steps: the context, the trade-off, and the outcome.',
	};
}
