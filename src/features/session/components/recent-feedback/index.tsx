import { useId } from 'react';
import { Button, Card, Dialog } from '@/shared/ui';
import { useRecentFeedback } from '../../hooks/use-recent-feedback';
import { Review } from '../review';

export function RecentFeedback() {
	const TITLE_ID = useId();
	const { sessions, selected, select, close } = useRecentFeedback();

	return (
		<Card
			aria-labelledby={TITLE_ID}
			spacing="normal"
		>
			<h2
				id={TITLE_ID}
				className="text-lg font-semibold"
			>
				Recent session feedback
			</h2>
			{sessions.length > 0 ? (
				<ul className="space-y-3">
					{sessions.map((session) => (
						<li
							key={session.id}
							className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1"
						>
							<div className="min-w-0">
								<p className="wrap-anywhere font-semibold">{session.topic}</p>
								<time
									className="text-xs text-muted"
									dateTime={new Date(session.startedAt).toISOString()}
								>
									{new Date(session.startedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
								</time>
							</div>
							<Button
								variant="link"
								size="compact"
								aria-label={`View feedback for ${session.topic}`}
								onClick={() => select(session)}
							>
								View feedback <span aria-hidden="true">→</span>
							</Button>
						</li>
					))}
				</ul>
			) : (
				<p className="text-sm text-muted">Feedback from completed sessions will appear here.</p>
			)}
			{selected && (
				<Dialog
					title={selected.topic}
					onClose={close}
				>
					<Review
						session={selected}
						showHeading={false}
					/>
				</Dialog>
			)}
		</Card>
	);
}
