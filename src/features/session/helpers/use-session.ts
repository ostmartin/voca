import { useEffect, useState } from 'react';
import { PHASE, SESSION_MODE, SPEAKER, TURN_INPUT } from '../constants';
import type { Session, Usage } from '../types';
import { resumePhase } from './resume-phase';
import { errorMessage, geminiModel, getFeedback, getReply, isDesktop } from './session-services';
import { readSessions, writeSessions } from './session-store';
import { createStreamPlayback } from './stream-playback';
import { useRecording } from './use-recording';

function addUsage(session: Session, usage: Usage | null): Session {
	if (usage) return { ...session, usage: [...session.usage, usage] };
	if (session.mode === SESSION_MODE.DEMO) return session;
	return { ...session, callsWithoutUsage: session.callsWithoutUsage + 1 };
}

export function useSession() {
	const [store, setStore] = useState(readSessions);
	const [phase, setPhase] = useState(() => resumePhase(store.active));
	const [partial, setPartial] = useState('');
	const [error, setError] = useState('');
	const [storageError, setStorageError] = useState(false);
	const recording = useRecording();
	const [model, setModel] = useState<string | null>(null);
	const desktop = isDesktop();
	const active = store.active;

	useEffect(() => {
		if (!desktop) return;
		let subscribed = true;
		geminiModel()
			.then((name) => {
				if (subscribed) setModel(name);
			})
			.catch(() => {
				if (subscribed) setError('Could not load the desktop model settings.');
			});
		return () => {
			subscribed = false;
		};
	}, [desktop]);

	function save(session: Session | null) {
		const history = session?.feedback
			? [session, ...store.history.filter(({ id }) => id !== session.id)].sort((a, b) => b.startedAt - a.startedAt)
			: store.history;
		const next = { active: session, history };
		setStore(next);
		setStorageError(!writeSessions(next));
	}

	async function requestReply(session: Session, stoppedAt?: number) {
		setPhase(PHASE.THINKING);
		setError('');
		let displayed = '';
		const playback = createStreamPlayback(desktop, () => setPhase(PHASE.SPEAKING));
		try {
			const reply = await getReply(session, (delta) => {
				displayed += delta;
				setPartial(displayed);
				playback.append(delta);
			});
			const response = {
				...addUsage(session, reply.usage),
				turns: [...session.turns, { id: crypto.randomUUID(), speaker: SPEAKER.COLLEAGUE, text: reply.text.trim() }],
			};
			setPartial('');
			save(response);
			const audio = await playback.complete(reply.text);
			if (stoppedAt !== undefined && audio.startedAt !== null) {
				save({ ...response, replyLatencies: [...response.replyLatencies, Math.max(0, audio.startedAt - stoppedAt)] });
			}
			if (audio.failed) setError('Could not play the full reply. You can read it in the transcript.');
			setPhase(PHASE.READY);
		} catch (failure) {
			await playback.discard();
			setPartial('');
			setError(errorMessage(failure));
			save(addUsage(session, null));
			setPhase(PHASE.RETRY_REPLY);
		}
	}

	function start(topic: string, mode: SESSION_MODE) {
		if (!topic.trim()) return;
		const session: Session = {
			id: crypto.randomUUID(),
			topic: topic.trim(),
			mode,
			model: mode === SESSION_MODE.GEMINI ? model : null,
			startedAt: Date.now(),
			endedAt: null,
			turns: [],
			feedback: null,
			replyLatencies: [],
			usage: [],
			callsWithoutUsage: 0,
		};
		save(session);
		void requestReply(session);
	}

	function acceptTurn(session: Session, text: string, stoppedAt?: number) {
		const updated = {
			...session,
			turns: [
				...session.turns,
				{
					id: crypto.randomUUID(),
					speaker: SPEAKER.LEARNER,
					text: text.trim(),
					input: stoppedAt === undefined ? TURN_INPUT.TEXT : TURN_INPUT.VOICE,
				},
			],
		};
		save(updated);
		return requestReply(updated, stoppedAt);
	}

	async function record() {
		if (phase !== PHASE.READY || !desktop || !active) return;
		setError('');
		setPhase(PHASE.PERMISSION);
		try {
			if (!(await recording.start(() => void transcribe(active)))) return;
			setPhase(PHASE.RECORDING);
		} catch (failure) {
			setError(errorMessage(failure));
			setPhase(PHASE.READY);
		}
	}

	async function transcribe(session: Session) {
		const stoppedAt = Date.now();
		const transcription = recording.stop();
		if (!transcription) return;
		setPhase(PHASE.TRANSCRIBING);
		try {
			const text = await transcription;
			if (text.trim()) {
				await acceptTurn(session, text, stoppedAt);
				return;
			}
			setError('No speech was recognized. Try recording again or type your reply.');
		} catch (failure) {
			setError(errorMessage(failure));
		}
		setPhase(PHASE.READY);
	}

	function stop() {
		if (phase === PHASE.RECORDING && active) void transcribe(active);
	}

	function send(text: string) {
		if (phase !== PHASE.READY || !active || !text.trim()) return;
		void acceptTurn(active, text);
	}

	async function finish() {
		if (!active?.turns.some(({ speaker }) => speaker === SPEAKER.LEARNER)) return;
		const session = { ...active, endedAt: active.endedAt ?? Date.now() };
		save(session);
		setPhase(PHASE.REVIEWING);
		setError('');
		try {
			const result = await getFeedback(session);
			save({ ...addUsage(session, result.usage), feedback: result.feedback });
			setPhase(PHASE.COMPLETE);
		} catch (failure) {
			save(addUsage(session, null));
			setError(errorMessage(failure));
			setPhase(PHASE.RETRY_REVIEW);
		}
	}

	function retryReply() {
		if (phase === PHASE.RETRY_REPLY && active) void requestReply(active);
	}

	function reset() {
		save(null);
		setError('');
		setPhase(PHASE.SETUP);
	}

	function openSaved(session: Session) {
		save(session);
		setError('');
		setPhase(PHASE.COMPLETE);
	}

	return {
		active,
		history: store.history,
		phase,
		partial,
		error,
		storageError,
		desktop,
		model,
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
