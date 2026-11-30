export enum SESSION_MODE {
	GEMINI = 'gemini',
	DEMO = 'demo',
}

export enum SPEAKER {
	LEARNER = 'learner',
	COLLEAGUE = 'colleague',
}

export enum TURN_INPUT {
	VOICE = 'voice',
	TEXT = 'text',
}

export enum PHASE {
	SETUP = 'setup',
	THINKING = 'thinking',
	SPEAKING = 'speaking',
	READY = 'ready',
	PERMISSION = 'permission',
	RECORDING = 'recording',
	TRANSCRIBING = 'transcribing',
	RETRY_REPLY = 'retry-reply',
	REVIEWING = 'reviewing',
	RETRY_REVIEW = 'retry-review',
	COMPLETE = 'complete',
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
	[PHASE.SETUP]: 'Ready to start',
	[PHASE.THINKING]: 'Colleague is thinking',
	[PHASE.SPEAKING]: 'Colleague is speaking',
	[PHASE.READY]: 'Your turn',
	[PHASE.PERMISSION]: 'Waiting for microphone access',
	[PHASE.RECORDING]: 'Recording your reply',
	[PHASE.TRANSCRIBING]: 'Transcribing your reply',
	[PHASE.RETRY_REPLY]: 'Reply interrupted',
	[PHASE.REVIEWING]: 'Preparing your feedback',
	[PHASE.RETRY_REVIEW]: 'Feedback interrupted',
	[PHASE.COMPLETE]: 'Session complete',
};

export const RECORDING_LIMIT_MS = 55_000;
export const SESSION_STORAGE_KEY = 'voca.sessions.v1';
