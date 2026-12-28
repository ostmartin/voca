import { useEffect, useRef, useState } from 'react';
import type { ReplyEvent_Serialize, SessionResult_Serialize, SessionView_Serialize } from '@/ipc/speaking-session';
import { PHASE, SPEAKER, TURN_INPUT } from '../constants';
import {
	errorMessage,
	finishSession,
	getSessionReply,
	loadSessions,
	recordReplyLatency,
	selectSession,
} from '../services/session-services';
import type { Session, SessionStore } from '../types';
import { createStreamPlayback } from './stream-playback';
import { useRecording } from './use-recording';

type SessionActionResult = Omit<SessionResult_Serialize, 'state'> & { state: SessionView_Serialize | null };

function withActive(store: SessionStore, session: Session | null): SessionStore {
	const history = session?.feedback
		? [session, ...store.history.filter(({ id }) => id !== session.id)].sort((a, b) => b.startedAt - a.startedAt)
		: store.history;
	return { active: session, history: history };
}

export function useSession() {
	const [store, setStore] = useState<SessionStore>({ active: null, history: [] });
	const [currentPhase, setPhase] = useState<PHASE | SessionView_Serialize['phase']>(PHASE.setup);
	const [partial, setPartial] = useState('');
	const [error, setError] = useState('');
	const [storageError, setStorageError] = useState(false);
	const [storageReady, setStorageReady] = useState(false);
	const busy = useRef(false);
	const recording = useRecording();
	const active = store.active;

	useEffect(() => {
		let subscribed = true;
		loadSessions()
			.then((store) => {
				if (!subscribed) return;
				setStore({ active: store.active?.session ?? null, history: store.history });
				setPhase(store.active?.phase ?? PHASE.setup);
				setStorageReady(true);
			})
			.catch((error: unknown) => {
				if (subscribed) setError(errorMessage(error));
			});
		return () => {
			subscribed = false;
		};
	}, []);

	async function runSessionAction(
		phase: PHASE | SessionView_Serialize['phase'],
		invoke: (onEvent: (event: ReplyEvent_Serialize) => void) => Promise<SessionActionResult>,
		stoppedAt?: number,
	) {
		if (busy.current) return;
		busy.current = true;
		setPhase(phase);
		setError('');
		setStorageError(false);
		let displayed = '';
		let recovery = currentPhase;
		const playback = createStreamPlayback(() => setPhase(PHASE.speaking));
		try {
			const result = await invoke((event) => {
				if (event.kind === 'session') {
					recovery = event.value.phase;
					setStore((store) => withActive(store, event.value.session));
					return;
				}
				displayed += event.value;
				setPartial(displayed);
				playback.append(event.value);
			});
			setPartial('');
			const session = result.state?.session ?? null;
			recovery = result.state?.phase ?? PHASE.setup;
			setStore((store) => withActive(store, session));
			if (result.error) {
				await playback.discard();
				setError(result.error.message);
			} else if (result.replyText !== null && session) {
				const audio = await playback.complete(result.replyText);
				const replyId = session.turns.at(-1)?.id;
				if (replyId && stoppedAt !== undefined && audio.startedAt !== null) {
					try {
						const state = await recordReplyLatency(session.id, replyId, Math.max(0, audio.startedAt - stoppedAt));
						setStore((store) => withActive(store, state.session));
					} catch {
						setStorageError(true);
					}
				}
				if (audio.failed) setError('Could not play the full reply. You can read it in the transcript.');
			}
		} catch (error) {
			await playback.discard();
			setPartial('');
			setError(errorMessage(error));
			try {
				const store = await loadSessions();
				recovery = store.active?.phase ?? PHASE.setup;
				setStore({ active: store.active?.session ?? null, history: store.history });
			} catch {
				setStorageError(true);
			}
		} finally {
			setPhase(recovery);
			busy.current = false;
		}
	}

	function start(topic: string) {
		if (!storageReady || !topic.trim()) return;
		void runSessionAction(PHASE.thinking, (onEvent) => getSessionReply({ kind: 'start', topic }, onEvent));
	}

	function submit(session: Session, text: string, input: TURN_INPUT, stoppedAt?: number) {
		const previousTurnId = session.turns.at(-1)?.id;
		if (!previousTurnId) return;
		return runSessionAction(
			PHASE.thinking,
			(onEvent) =>
				getSessionReply(
					{
						kind: 'submit',
						sessionId: session.id,
						previousTurnId: previousTurnId,
						text,
						input,
					},
					onEvent,
				),
			stoppedAt,
		);
	}

	async function record() {
		if (busy.current || currentPhase !== PHASE.ready || !active) return;
		setError('');
		setPhase(PHASE.permission);
		try {
			if (!(await recording.start(() => void transcribe(active)))) return;
			setPhase(PHASE.recording);
		} catch (error) {
			setError(errorMessage(error));
			setPhase(PHASE.ready);
		}
	}

	async function transcribe(session: Session) {
		const stoppedAt = Date.now();
		const transcription = recording.stop();
		if (!transcription) return;
		setPhase(PHASE.transcribing);
		try {
			const text = await transcription;
			if (text.trim()) {
				await submit(session, text, TURN_INPUT.voice, stoppedAt);
				return;
			}
			setError('No speech was recognized. Try recording again or type your reply.');
		} catch (error) {
			setError(errorMessage(error));
		}
		setPhase(PHASE.ready);
	}

	function stop() {
		if (currentPhase === PHASE.recording && active) void transcribe(active);
	}

	function send(text: string) {
		if (currentPhase !== PHASE.ready || !active || !text.trim()) return;
		void submit(active, text, TURN_INPUT.text);
	}

	function finish() {
		if (!active?.turns.some(({ speaker }) => speaker === SPEAKER.learner)) return;
		void runSessionAction(PHASE.reviewing, () => finishSession(active.id));
	}

	function retryReply() {
		if (currentPhase !== PHASE.retryReply || !active) return;
		void runSessionAction(PHASE.thinking, (onEvent) =>
			getSessionReply(
				{
					kind: 'retry',
					sessionId: active.id,
					previousTurnId: active.turns.at(-1)?.id ?? null,
				},
				onEvent,
			),
		);
	}

	function choose(session: Session | null) {
		void runSessionAction(currentPhase, async () => ({
			state: await selectSession(session?.id ?? null),
			replyText: null,
			error: null,
		}));
	}

	return {
		active: active,
		history: store.history,
		phase: currentPhase,
		partial: partial,
		error: error,
		storageError: storageError,
		storageReady: storageReady,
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
