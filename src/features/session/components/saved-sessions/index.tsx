import { useId } from 'react';
import { Button } from '@/shared/ui';
import type { Session } from '../../types';

export function SavedSessions({
	history,
	activeId,
	openSaved,
}: {
	history: Session[];
	activeId?: string;
	openSaved: (session: Session) => void;
}) {
	const HISTORY_TITLE_ID = useId();
	if (history.length === 0) return null;
	return (
		<section
			aria-labelledby={HISTORY_TITLE_ID}
			className="border-t border-line pt-4"
		>
			<h2
				id={HISTORY_TITLE_ID}
				className="mb-2 font-semibold"
			>
				Saved sessions
			</h2>
			<ul className="max-h-48 space-y-1 overflow-y-auto">
				{history.map((session) => (
					<li key={session.id}>
						<Button
							variant="listItem"
							size="compact"
							aria-current={activeId === session.id ? 'true' : undefined}
							onClick={() => openSaved(session)}
						>
							<span className="block wrap-anywhere">{session.topic}</span>
							<time
								className="block text-xs text-muted"
								dateTime={new Date(session.startedAt).toISOString()}
							>
								{new Date(session.startedAt).toLocaleString()}
							</time>
						</Button>
					</li>
				))}
			</ul>
		</section>
	);
}
