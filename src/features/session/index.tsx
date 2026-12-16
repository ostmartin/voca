import { Card } from '@/shared/ui';
import { Measurements } from './components/measurements';
import { Review } from './components/review';
import { SavedSessions } from './components/saved-sessions';
import { SessionHeader } from './components/session-header';
import { Setup } from './components/setup';
import { Transcript } from './components/transcript';
import { TurnControls } from './components/turn-controls';
import { PHASE } from './constants';
import { useSessionContext } from './session-context';

export function SessionPanel() {
	const PRACTICE = useSessionContext();
	const { active, history, phase, partial, error, storageError, storageReady, desktop, model, start, openSaved } =
		PRACTICE;

	const ALERTS = (
		<>
			{error && (
				<p
					role="alert"
					className="rounded-lg border border-line bg-warning-surface p-3 text-sm text-warning"
				>
					{error}
				</p>
			)}
			{storageError && (
				<p
					role="alert"
					className="text-sm text-warning"
				>
					{desktop ? 'Voca could not save the session locally.' : 'This browser could not save the session locally.'}
				</p>
			)}
		</>
	);

	if (!storageReady) return error ? ALERTS : <p role="status">Loading sessions…</p>;

	if (!active) {
		return (
			<div className="space-y-5">
				{ALERTS}
				<Setup
					desktop={desktop}
					model={model}
					onStart={start}
				/>
				{history.length > 0 && (
					<Card>
						<SavedSessions
							history={history}
							openSaved={openSaved}
						/>
					</Card>
				)}
			</div>
		);
	}

	return (
		<div className="grid items-start gap-5 lg:grid-cols-session">
			<div className="min-w-0 space-y-5">
				<Card
					aria-label="Practice session"
					spacing="roomy"
				>
					<SessionHeader
						session={active}
						phase={phase}
					/>
					<TurnControls practice={PRACTICE} />
					{ALERTS}
				</Card>
				{active.feedback && (
					<Card>
						<Review session={active} />
					</Card>
				)}
				<Measurements session={active} />
			</div>
			<aside>
				<Card spacing="wide">
					<Transcript
						turns={active.turns}
						partial={partial}
					/>
					{phase === PHASE.complete && (
						<SavedSessions
							history={history}
							activeId={active.id}
							openSaved={openSaved}
						/>
					)}
				</Card>
			</aside>
		</div>
	);
}
