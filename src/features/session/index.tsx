import { useId } from 'react';
import { Measurements } from './components/measurements';
import { Review } from './components/review';
import { SavedSessions } from './components/saved-sessions';
import { SessionHeader } from './components/session-header';
import { Setup } from './components/setup';
import { Transcript } from './components/transcript';
import { TurnControls } from './components/turn-controls';
import { PHASE } from './constants';
import { useSession } from './helpers/use-session';

export function SessionPanel() {
	const STEPS_TITLE_ID = useId();
	const PRACTICE = useSession();
	const { active, history, phase, partial, error, storageError, desktop, model, start, openSaved } = PRACTICE;

	return (
		<div className="grid items-start gap-5 lg:grid-cols-session">
			<div className="min-w-0 space-y-5">
				<section
					aria-label="Practice session"
					className="space-y-6 rounded-2xl border border-line bg-panel p-5 sm:p-7"
				>
					{active ? (
						<>
							<SessionHeader
								session={active}
								phase={phase}
							/>
							<TurnControls practice={PRACTICE} />
						</>
					) : (
						<Setup
							desktop={desktop}
							model={model}
							onStart={start}
						/>
					)}
					{error && (
						<p
							role="alert"
							className="rounded-lg border border-line bg-field p-3 text-sm text-warning"
						>
							{error}
						</p>
					)}
					{storageError && (
						<p
							role="alert"
							className="text-sm text-warning"
						>
							This browser could not save the session locally.
						</p>
					)}
				</section>
				{active?.feedback && (
					<div className="rounded-2xl border border-line bg-panel p-5 sm:p-7">
						<Review session={active} />
					</div>
				)}
				{active && <Measurements session={active} />}
			</div>
			<aside className="min-w-0 space-y-5 rounded-2xl border border-line bg-panel p-5">
				{active ? (
					<Transcript
						turns={active.turns}
						partial={partial}
					/>
				) : (
					<section aria-labelledby={STEPS_TITLE_ID}>
						<h2
							id={STEPS_TITLE_ID}
							className="text-lg font-semibold"
						>
							How practice works
						</h2>
						<ol className="mt-4 list-decimal space-y-3 pl-5 text-sm leading-relaxed text-muted marker:text-accent">
							<li>Pick a topic you might discuss at work.</li>
							<li>Take turns with your colleague in English.</li>
							<li>Finish to review suggestions from your transcript.</li>
						</ol>
					</section>
				)}
				{(phase === PHASE.setup || phase === PHASE.complete) && (
					<SavedSessions
						history={history}
						activeId={active?.id}
						openSaved={openSaved}
					/>
				)}
			</aside>
		</div>
	);
}
