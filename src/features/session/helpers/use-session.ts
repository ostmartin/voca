import { useEffect, useRef, useState } from 'react';
import { PHASE, SESSION_MODE, SPEAKER, TURN_INPUT } from '../constants';
import {
	errorMessage,
	geminiModel,
	getFeedback,
	getReply,
	isDesktop,
	loadDesktopSessions,
	saveDesktopSession,
} from '../services/session-services';
import type { Session, SessionStore, Usage } from '../types';
import { resumePhase } from './resume-phase';
import { readSessions, writeSessions } from './session-store';
import { createStreamPlayback } from './stream-playback';
import { useRecording } from './use-recording';

function addUsage(session: Session, usage: Usage | null): Session {
	if (usage) return { ...session, usage: [...session.usage, usage] };
	if (session.mode === SESSION_MODE.demo) return session;
	return { ...session, callsWithoutUsage: session.callsWithoutUsage + 1 };
}

export function useSession() {
	const DESKTOP = isDesktop();
	const [STORE, SET_STORE] = useState<SessionStore>(() => (DESKTOP ? { active: null, history: [] } : readSessions()));
	const [STORAGE_READY, SET_STORAGE_READY] = useState(!DESKTOP);
	const PENDING_SAVE = useRef(Promise.resolve());
	const [CURRENT_PHASE, SET_PHASE] = useState(() => resumePhase(STORE.active));
	const [PARTIAL, SET_PARTIAL] = useState('');
	const [ERROR, SET_ERROR] = useState('');
	const [STORAGE_ERROR, SET_STORAGE_ERROR] = useState(false);
	const RECORDING = useRecording();
	const [MODEL, SET_MODEL] = useState<string | null>(null);
	const ACTIVE = STORE.active;

	useEffect(() => {
		if (!DESKTOP) return;
		let subscribed = true;
		loadDesktopSessions()
			.then(({ store, warning }) => {
				if (!subscribed) return;
				SET_STORE(store);
				SET_PHASE(resumePhase(store.active));
				if (warning) SET_ERROR(warning);
				SET_STORAGE_READY(true);
			})
			.catch((failure: unknown) => {
				if (subscribed) SET_ERROR(errorMessage(failure));
			});
		geminiModel()
			.then((name) => {
				if (subscribed) SET_MODEL(name);
			})
			.catch(() => {
				if (subscribed) SET_ERROR('Could not load the desktop model settings.');
			});
		return () => {
			subscribed = false;
		};
	}, [DESKTOP]);

	function save(session: Session | null) {
		const HISTORY = session?.feedback
			? [session, ...STORE.history.filter(({ id }) => id !== session.id)].sort((a, b) => b.startedAt - a.startedAt)
			: STORE.history;
		const NEXT = { active: session, history: HISTORY };
		SET_STORE(NEXT);
		if (DESKTOP) {
			PENDING_SAVE.current = PENDING_SAVE.current.then(async () => {
				SET_STORAGE_ERROR(!(await saveDesktopSession(session)));
			});
		} else {
			SET_STORAGE_ERROR(!writeSessions(NEXT));
		}
	}

	async function requestReply(session: Session, stoppedAt?: number) {
		SET_PHASE(PHASE.thinking);
		SET_ERROR('');
		let displayed = '';
		const PLAYBACK = createStreamPlayback(DESKTOP, () => SET_PHASE(PHASE.speaking));
		try {
			await PENDING_SAVE.current;
			const REPLY = await getReply(session, (delta) => {
				displayed += delta;
				SET_PARTIAL(displayed);
				PLAYBACK.append(delta);
			});
			const RESPONSE = {
				...addUsage(session, REPLY.usage),
				turns: [...session.turns, { id: crypto.randomUUID(), speaker: SPEAKER.colleague, text: REPLY.text.trim() }],
			};
			SET_PARTIAL('');
			save(RESPONSE);
			const AUDIO = await PLAYBACK.complete(REPLY.text);
			if (stoppedAt !== undefined && AUDIO.startedAt !== null) {
				save({ ...RESPONSE, replyLatencies: [...RESPONSE.replyLatencies, Math.max(0, AUDIO.startedAt - stoppedAt)] });
			}
			if (AUDIO.failed) SET_ERROR('Could not play the full reply. You can read it in the transcript.');
			SET_PHASE(PHASE.ready);
		} catch (failure) {
			await PLAYBACK.discard();
			SET_PARTIAL('');
			SET_ERROR(errorMessage(failure));
			save(addUsage(session, null));
			SET_PHASE(PHASE.retryReply);
		}
	}

	function start(topic: string, mode: SESSION_MODE) {
		if (!STORAGE_READY || !topic.trim()) return;
		const SESSION: Session = {
			id: crypto.randomUUID(),
			topic: topic.trim(),
			mode,
			model: mode === SESSION_MODE.gemini ? MODEL : null,
			startedAt: Date.now(),
			endedAt: null,
			turns: [],
			feedback: null,
			replyLatencies: [],
			usage: [],
			callsWithoutUsage: 0,
		};
		save(SESSION);
		void requestReply(SESSION);
	}

	function acceptTurn(session: Session, text: string, stoppedAt?: number) {
		const UPDATED = {
			...session,
			turns: [
				...session.turns,
				{
					id: crypto.randomUUID(),
					speaker: SPEAKER.learner,
					text: text.trim(),
					input: stoppedAt === undefined ? TURN_INPUT.text : TURN_INPUT.voice,
				},
			],
		};
		save(UPDATED);
		return requestReply(UPDATED, stoppedAt);
	}

	async function record() {
		if (CURRENT_PHASE !== PHASE.ready || !DESKTOP || !ACTIVE) return;
		SET_ERROR('');
		SET_PHASE(PHASE.permission);
		try {
			if (!(await RECORDING.start(() => void transcribe(ACTIVE)))) return;
			SET_PHASE(PHASE.recording);
		} catch (failure) {
			SET_ERROR(errorMessage(failure));
			SET_PHASE(PHASE.ready);
		}
	}

	async function transcribe(session: Session) {
		const STOPPED_AT = Date.now();
		const TRANSCRIPTION = RECORDING.stop();
		if (!TRANSCRIPTION) return;
		SET_PHASE(PHASE.transcribing);
		try {
			const TEXT = await TRANSCRIPTION;
			if (TEXT.trim()) {
				await acceptTurn(session, TEXT, STOPPED_AT);
				return;
			}
			SET_ERROR('No speech was recognized. Try recording again or type your reply.');
		} catch (failure) {
			SET_ERROR(errorMessage(failure));
		}
		SET_PHASE(PHASE.ready);
	}

	function stop() {
		if (CURRENT_PHASE === PHASE.recording && ACTIVE) void transcribe(ACTIVE);
	}

	function send(text: string) {
		if (CURRENT_PHASE !== PHASE.ready || !ACTIVE || !text.trim()) return;
		void acceptTurn(ACTIVE, text);
	}

	async function finish() {
		if (!ACTIVE?.turns.some(({ speaker }) => speaker === SPEAKER.learner)) return;
		const SESSION = { ...ACTIVE, endedAt: ACTIVE.endedAt ?? Date.now() };
		save(SESSION);
		SET_PHASE(PHASE.reviewing);
		SET_ERROR('');
		try {
			await PENDING_SAVE.current;
			const RESULT = await getFeedback(SESSION);
			save({ ...addUsage(SESSION, RESULT.usage), feedback: RESULT.feedback });
			SET_PHASE(PHASE.complete);
		} catch (failure) {
			save(addUsage(SESSION, null));
			SET_ERROR(errorMessage(failure));
			SET_PHASE(PHASE.retryReview);
		}
	}

	function retryReply() {
		if (CURRENT_PHASE === PHASE.retryReply && ACTIVE) void requestReply(ACTIVE);
	}

	function reset() {
		save(null);
		SET_ERROR('');
		SET_PHASE(PHASE.setup);
	}

	function openSaved(session: Session) {
		save(session);
		SET_ERROR('');
		SET_PHASE(PHASE.complete);
	}

	return {
		active: ACTIVE,
		history: STORE.history,
		phase: CURRENT_PHASE,
		partial: PARTIAL,
		error: ERROR,
		storageError: STORAGE_ERROR,
		storageReady: STORAGE_READY,
		desktop: DESKTOP,
		model: MODEL,
		start,
		record,
		stop,
		send,
		finish,
		retryReply,
		reset,
		openSaved,
	};
}
