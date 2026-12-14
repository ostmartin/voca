import { PHASE, STATUS } from '../../constants';
import type { Session } from '../../types';
import { SessionClock } from '../session-clock';

export function SessionHeader({ session, phase }: { session: Session; phase: `${PHASE}` }) {
	const RECORDING = phase === PHASE.recording;
	return (
		<div className="flex items-start justify-between gap-4">
			<div className="min-w-0">
				<p
					role="status"
					className={`mb-2 flex items-center gap-2 text-sm font-semibold ${RECORDING ? 'text-warning' : 'text-accent'}`}
				>
					<span
						aria-hidden="true"
						className={`size-2 rounded-full bg-current ${RECORDING ? 'motion-safe:animate-pulse' : ''}`}
					/>
					{STATUS[phase]}
				</p>
				<h2 className="wrap-anywhere text-2xl font-semibold">{session.topic}</h2>
			</div>
			<SessionClock
				key={session.id}
				session={session}
			/>
		</div>
	);
}
