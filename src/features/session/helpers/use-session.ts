import { useEffect, useRef, useState } from 'react';
import type { ReplyEvent_Serialize, SessionResult_Serialize, SessionView_Serialize } from '@/ipc/speaking-session';
import { PHASE, SESSION_MODE, SPEAKER, TURN_INPUT } from '../constants';
import {
	errorMessage,
	finishSession,
	geminiModel,
	getDesktopReply,
	isDesktop,
	loadDesktopSessions,
	recordReplyLatency,
	selectSession,
} from '../services/session-services';
import type { Session, SessionStore } from '../types';
import { demoFeedback, demoReply } from './demo-colleague';
import { resumePhase } from './resume-phase';
import { readSessions, writeSessions } from './session-store';
import { createStreamPlayback } from './stream-playback';
import { useRecording } from './use-recording';

type DesktopResult = Omit<SessionResult_Serialize, 'state'> & { state: SessionView_Serialize | null };

function withActive(store: SessionStore, session: Session | null): SessionStore {
	const HISTORY = session?.feedback
		? [session, ...store.history.filter(({ id }) => id !== session.id)].sort((a, b) => b.startedAt - a.startedAt)
		: store.history;
	return { active: session, history: HISTORY };
}

export function useSession() {
	const DESKTOP = isDesktop();
	const [STORE, SET_STORE] = useState<SessionStore>(() => (DESKTOP ? { active: null, history: [] } : readSessions()));
	const [CURRENT_PHASE, SET_PHASE] = useState<PHASE | SessionView_Serialize['phase']>(() => resumePhase(STORE.active));
	const [PARTIAL, SET_PARTIAL] = useState('');
	const [ERROR, SET_ERROR] = useState('');
	const [STORAGE_ERROR, SET_STORAGE_ERROR] = useState(false);
	const [STORAGE_READY, SET_STORAGE_READY] = useState(!DESKTOP);
	const [MODEL, SET_MODEL] = useState<string | null>(null);
	const BUSY = useRef(false);
	const RECORDING = useRecording();
	const ACTIVE = STORE.active;

	useEffect(() => {
		if (!DESKTOP) return;
		let subscribed = true;
		loadDesktopSessions(true)
			.then(({ store, warning }) => {
				if (!subscribed) return;
				SET_STORE({ active: store.active?.session ?? null, history: store.history });
				SET_PHASE(store.active?.phase ?? PHASE.setup);
				if (warning) SET_ERROR(warning);
				SET_STORAGE_READY(true);
			})
			.catch((error: unknown) => {
				if (subscribed) SET_ERROR(errorMessage(error));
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

	function saveBrowser(session: Session | null) {
		const NEXT = withActive(STORE, session);
		SET_STORE(NEXT);
		SET_PHASE(resumePhase(session));
		SET_STORAGE_ERROR(!writeSessions(NEXT));
		SET_ERROR('');
	}

	function browserReply(session: Session) {
		saveBrowser({
			...session,
			turns: [
				...session.turns,
				{ id: crypto.randomUUID(), speaker: SPEAKER.colleague, text: demoReply(session.topic, session.turns) },
			],
		});
	}

	async function runDesktop(
		phase: PHASE | SessionView_Serialize['phase'],
		invoke: (onEvent: (event: ReplyEvent_Serialize) => void) => Promise<DesktopResult>,
		stoppedAt?: number,
	) {
		if (BUSY.current) return;
		BUSY.current = true;
		SET_PHASE(phase);
		SET_ERROR('');
		SET_STORAGE_ERROR(false);
		let displayed = '';
		let recovery = CURRENT_PHASE;
		const PLAYBACK = createStreamPlayback(true, () => SET_PHASE(PHASE.speaking));
		try {
			const RESULT = await invoke((event) => {
				if (event.kind === 'session') {
					recovery = event.value.phase;
					SET_STORE((store) => withActive(store, event.value.session));
					return;
				}
				displayed += event.value;
				SET_PARTIAL(displayed);
				PLAYBACK.append(event.value);
			});
			SET_PARTIAL('');
			const SESSION = RESULT.state?.session ?? null;
			recovery = RESULT.state?.phase ?? PHASE.setup;
			SET_STORE((store) => withActive(store, SESSION));
			if (RESULT.error) {
				await PLAYBACK.discard();
				SET_ERROR(RESULT.error.message);
			} else if (RESULT.replyText !== null && SESSION) {
				const AUDIO = await PLAYBACK.complete(RESULT.replyText);
				const REPLY_ID = SESSION.turns.at(-1)?.id;
				if (REPLY_ID && stoppedAt !== undefined && AUDIO.startedAt !== null) {
					try {
						const STATE = await recordReplyLatency(SESSION.id, REPLY_ID, Math.max(0, AUDIO.startedAt - stoppedAt));
						SET_STORE((store) => withActive(store, STATE.session));
					} catch {
						SET_STORAGE_ERROR(true);
					}
				}
				if (AUDIO.failed) SET_ERROR('Could not play the full reply. You can read it in the transcript.');
			}
		} catch (error) {
			await PLAYBACK.discard();
			SET_PARTIAL('');
			SET_ERROR(errorMessage(error));
			try {
				const { store } = await loadDesktopSessions();
				recovery = store.active?.phase ?? PHASE.setup;
				SET_STORE({ active: store.active?.session ?? null, history: store.history });
			} catch {
				SET_STORAGE_ERROR(true);
			}
		} finally {
			SET_PHASE(recovery);
			BUSY.current = false;
		}
	}

	function start(topic: string, mode: SESSION_MODE) {
		if (!STORAGE_READY || !topic.trim()) return;
		if (DESKTOP) {
			void runDesktop(PHASE.thinking, (onEvent) => getDesktopReply({ kind: 'start', topic, mode }, onEvent));
			return;
		}
		browserReply({
			id: crypto.randomUUID(),
			topic: topic.trim(),
			mode: SESSION_MODE.demo,
			model: null,
			startedAt: Date.now(),
			endedAt: null,
			turns: [],
			feedback: null,
			replyLatencies: [],
			usage: [],
			callsWithoutUsage: 0,
		});
	}

	function submit(session: Session, text: string, input: TURN_INPUT, stoppedAt?: number) {
		const PREVIOUS_TURN_ID = session.turns.at(-1)?.id;
		if (!PREVIOUS_TURN_ID) return;
		return runDesktop(
			PHASE.thinking,
			(onEvent) =>
				getDesktopReply(
					{
						kind: 'submit',
						sessionId: session.id,
						previousTurnId: PREVIOUS_TURN_ID,
						text,
						input,
					},
					onEvent,
				),
			stoppedAt,
		);
	}

	async function record() {
		if (BUSY.current || CURRENT_PHASE !== PHASE.ready || !DESKTOP || !ACTIVE) return;
		SET_ERROR('');
		SET_PHASE(PHASE.permission);
		try {
			if (!(await RECORDING.start(() => void transcribe(ACTIVE)))) return;
			SET_PHASE(PHASE.recording);
		} catch (error) {
			SET_ERROR(errorMessage(error));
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
				await submit(session, TEXT, TURN_INPUT.voice, STOPPED_AT);
				return;
			}
			SET_ERROR('No speech was recognized. Try recording again or type your reply.');
		} catch (error) {
			SET_ERROR(errorMessage(error));
		}
		SET_PHASE(PHASE.ready);
	}

	function stop() {
		if (CURRENT_PHASE === PHASE.recording && ACTIVE) void transcribe(ACTIVE);
	}

	function send(text: string) {
		if (CURRENT_PHASE !== PHASE.ready || !ACTIVE || !text.trim()) return;
		if (DESKTOP) {
			void submit(ACTIVE, text, TURN_INPUT.text);
			return;
		}
		browserReply({
			...ACTIVE,
			turns: [
				...ACTIVE.turns,
				{ id: crypto.randomUUID(), speaker: SPEAKER.learner, text: text.trim(), input: TURN_INPUT.text },
			],
		});
	}

	function finish() {
		if (!ACTIVE?.turns.some(({ speaker }) => speaker === SPEAKER.learner)) return;
		if (DESKTOP) {
			void runDesktop(PHASE.reviewing, () => finishSession(ACTIVE.id));
			return;
		}
		saveBrowser({ ...ACTIVE, endedAt: ACTIVE.endedAt ?? Date.now(), feedback: demoFeedback(ACTIVE.turns) });
	}

	function retryReply() {
		if (CURRENT_PHASE !== PHASE.retryReply || !ACTIVE) return;
		if (DESKTOP) {
			void runDesktop(PHASE.thinking, (onEvent) =>
				getDesktopReply(
					{
						kind: 'retry',
						sessionId: ACTIVE.id,
						previousTurnId: ACTIVE.turns.at(-1)?.id ?? null,
					},
					onEvent,
				),
			);
			return;
		}
		browserReply(ACTIVE);
	}

	function choose(session: Session | null) {
		if (!DESKTOP) {
			saveBrowser(session);
			return;
		}
		void runDesktop(CURRENT_PHASE, async () => ({
			state: await selectSession(session?.id ?? null),
			replyText: null,
			error: null,
		}));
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
		reset: () => choose(null),
		openSaved: choose,
	};
}
