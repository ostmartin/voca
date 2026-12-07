import { PHASE, SPEAKER } from '../../constants';
import type { useSession } from '../../helpers/use-session';
import { Action } from '../action';
import { TextReply } from './components/text-reply';

export function TurnControls({ practice }: { practice: ReturnType<typeof useSession> }) {
	const { active, phase, desktop, record, stop, send, finish, retryReply, reset } = practice;
	const HAS_LEARNER_TURN = active?.turns.some(({ speaker }) => speaker === SPEAKER.learner);
	if (phase === PHASE.complete) return <Action onClick={reset}>New session</Action>;
	if (phase === PHASE.recording) {
		return (
			<div className="flex flex-wrap items-center gap-3">
				<Action
					variant="danger"
					onClick={stop}
				>
					Stop recording
				</Action>
				<p className="text-xs text-muted">Up to 55 seconds per reply</p>
			</div>
		);
	}
	if (phase === PHASE.retryReview) return <Action onClick={finish}>Retry feedback</Action>;
	if (phase === PHASE.retryReply) {
		return (
			<div className="flex flex-wrap gap-3">
				<Action onClick={retryReply}>Retry colleague reply</Action>
				{HAS_LEARNER_TURN && (
					<Action
						variant="secondary"
						onClick={finish}
					>
						End and get feedback
					</Action>
				)}
				{!HAS_LEARNER_TURN && (
					<Action
						variant="secondary"
						onClick={reset}
					>
						Change setup
					</Action>
				)}
			</div>
		);
	}
	if (phase !== PHASE.ready) return null;
	return (
		<div className="space-y-4">
			<div className="flex flex-wrap gap-3">
				{desktop && <Action onClick={record}>Record reply</Action>}
				<Action
					variant="secondary"
					onClick={finish}
					disabled={!HAS_LEARNER_TURN}
				>
					End and get feedback
				</Action>
			</div>
			<TextReply
				desktop={desktop}
				send={send}
			/>
		</div>
	);
}
