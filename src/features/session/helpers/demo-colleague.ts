import { SPEAKER } from '../constants';
import type { Feedback, Turn } from '../types';

const EXCERPT_WORD_LIMIT = 8;

export function demoReply(topic: string, turns: Turn[]): string {
	const learnerTurns = turns.filter((turn) => turn.speaker === SPEAKER.LEARNER);
	const lastReply = learnerTurns.at(-1);
	if (!lastReply) {
		return `Let's talk about ${topic}. Can you walk me through a specific example from your work?`;
	}

	const excerpt = lastReply.text
		.split(/\s+/)
		.slice(0, EXCERPT_WORD_LIMIT)
		.join(' ')
		.replace(/[.!?]+$/, '');
	const questions = [
		'What trade-off did you have to make?',
		'How did you communicate that to your team?',
		'What would you do differently next time?',
	];
	return `You mentioned “${excerpt}”. ${questions[(learnerTurns.length - 1) % questions.length]}`;
}

export function demoFeedback(turns: Turn[]): Feedback {
	const expressions = [
		{ original: 'make a decision', replacement: 'decide on an approach' },
		{ original: 'talk with my team', replacement: 'discuss it with my team' },
		{ original: 'fix the problem', replacement: 'resolve the issue' },
	];
	const learnerTurns = turns.filter((turn) => turn.speaker === SPEAKER.LEARNER);
	return {
		corrections: [],
		alternatives: expressions.filter(({ original }) => learnerTurns.some(({ text }) => text.includes(original))),
		recommendation:
			'In your next session, explain one decision in three steps: the context, the trade-off, and the outcome.',
	};
}
