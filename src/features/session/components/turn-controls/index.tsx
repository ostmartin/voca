import { PHASE, SPEAKER } from '../../constants';
import type { useSession } from '../../helpers/use-session';
import { Action } from '../action';
import { TextReply } from './components/text-reply';

export function TurnControls({ practice }: { practice: ReturnType<typeof useSession> }) {
	const { active, phase, desktop, record, stop, send, finish, retryReply, reset } = practice;
	const hasLearnerTurn = active?.turns.some(({ speaker }) => speaker === SPEAKER.LEARNER);
	if (phase === PHASE.COMPLETE) return <Action onClick={reset}>New session</Action>;
	if (phase === PHASE.RECORDING) {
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
	if (phase === PHASE.RETRY_REVIEW) return <Action onClick={finish}>Retry feedback</Action>;
	if (phase === PHASE.RETRY_REPLY) {
		return (
			<div className="flex flex-wrap gap-3">
				<Action onClick={retryReply}>Retry colleague reply</Action>
				{hasLearnerTurn && (
					<Action
						variant="secondary"
						onClick={finish}
					>
						End and get feedback
					</Action>
				)}
				{!hasLearnerTurn && (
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
	if (phase !== PHASE.READY) return null;
	return (
		<div className="space-y-4">
			<div className="flex flex-wrap gap-3">
				{desktop && <Action onClick={record}>Record reply</Action>}
				<Action
					variant="secondary"
					onClick={finish}
					disabled={!hasLearnerTurn}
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
