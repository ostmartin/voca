import { Button } from '@/shared/ui';
import { PHASE, SPEAKER } from '../../constants';
import type { useSession } from '../../helpers/use-session';
import { TextReply } from './components/text-reply';

export function TurnControls({ practice }: { practice: ReturnType<typeof useSession> }) {
	const { active, phase, record, stop, send, finish, retryReply, reset } = practice;
	const hasLearnerTurn = active?.turns.some(({ speaker }) => speaker === SPEAKER.learner);
	if (phase === PHASE.complete) return <Button onClick={reset}>New session</Button>;
	if (phase === PHASE.recording) {
		return (
			<div className="flex flex-wrap items-center gap-3">
				<Button
					variant="danger"
					onClick={stop}
				>
					Stop recording
				</Button>
				<p className="text-xs text-muted">Up to 55 seconds per reply</p>
			</div>
		);
	}
	if (phase === PHASE.retryReview) return <Button onClick={finish}>Retry feedback</Button>;
	if (phase === PHASE.retryReply) {
		return (
			<div className="flex flex-wrap gap-3">
				<Button onClick={retryReply}>Retry colleague reply</Button>
				{hasLearnerTurn && (
					<Button
						variant="secondary"
						onClick={finish}
					>
						End and get feedback
					</Button>
				)}
				{!hasLearnerTurn && (
					<Button
						variant="secondary"
						onClick={reset}
					>
						Change setup
					</Button>
				)}
			</div>
		);
	}
	if (phase !== PHASE.ready) return null;
	return (
		<div className="space-y-4">
			<div className="flex flex-wrap gap-3">
				<Button onClick={record}>Record reply</Button>
				<Button
					variant="secondary"
					onClick={finish}
					disabled={!hasLearnerTurn}
				>
					End and get feedback
				</Button>
			</div>
			<TextReply send={send} />
		</div>
	);
}
