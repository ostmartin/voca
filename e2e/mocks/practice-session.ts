import type { Session_Serialize } from '../../src/ipc/speaking-session';

export const SAVED_PRACTICE_SESSION = {
	id: 'deployment-decision',
	topic: 'Explain a deployment decision',
	model: null,
	startedAt: Date.parse('2026-01-01T10:00:00Z'),
	endedAt: Date.parse('2026-01-01T10:02:00Z'),
	turns: [{ id: 'learner-reply', speaker: 'learner', input: 'text', text: 'I chose a phased deployment.' }],
	feedback: { corrections: [], alternatives: [], recommendation: 'Describe the trade-off.' },
	replyLatencies: [],
	usage: [],
	callsWithoutUsage: 0,
} satisfies Session_Serialize;
