export enum SESSION_MODE {
	gemini = 'gemini',
	demo = 'demo',
}

export enum SPEAKER {
	learner = 'learner',
	colleague = 'colleague',
}

export enum TURN_INPUT {
	voice = 'voice',
	text = 'text',
}

export enum PHASE {
	setup = 'setup',
	thinking = 'thinking',
	speaking = 'speaking',
	ready = 'ready',
	permission = 'permission',
	recording = 'recording',
	transcribing = 'transcribing',
	retryReply = 'retry-reply',
	reviewing = 'reviewing',
	retryReview = 'retry-review',
	complete = 'complete',
}

export const TOPICS = [
	'Explaining a technical decision',
	'Handling a production incident',
	'Giving feedback in a code review',
];
export const TARGET_SECONDS = 600;
export const MILLISECONDS_PER_SECOND = 1000;
export const STANDARD_TEXT_MODEL = 'gemini-3.1-flash-lite';
export const TOKENS_PER_MILLION = 1_000_000;
export const STANDARD_TEXT_RATES = { input: 0.25, cached: 0.025, output: 1.5 };
export const STATUS: Record<PHASE, string> = {
	[PHASE.setup]: 'Ready to start',
	[PHASE.thinking]: 'Colleague is thinking',
	[PHASE.speaking]: 'Colleague is speaking',
	[PHASE.ready]: 'Your turn',
	[PHASE.permission]: 'Waiting for microphone access',
	[PHASE.recording]: 'Recording your reply',
	[PHASE.transcribing]: 'Transcribing your reply',
	[PHASE.retryReply]: 'Reply interrupted',
	[PHASE.reviewing]: 'Preparing your feedback',
	[PHASE.retryReview]: 'Feedback interrupted',
	[PHASE.complete]: 'Session complete',
};

export const RECORDING_LIMIT_MS = 55_000;
export const SESSION_STORAGE_KEY = 'voca.sessions.v1';
