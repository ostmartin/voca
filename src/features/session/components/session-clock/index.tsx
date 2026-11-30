import { useEffect, useState } from 'react';
import { MILLISECONDS_PER_SECOND, TARGET_SECONDS } from '../../constants';
import type { Session } from '../../types';
import { formatClock } from './helpers/format-clock';

export function SessionClock({ session }: { session: Session }) {
	const [now, setNow] = useState(Date.now);
	useEffect(() => {
		if (session.endedAt !== null) return;
		const interval = window.setInterval(() => setNow(Date.now()), MILLISECONDS_PER_SECOND);
		return () => window.clearInterval(interval);
	}, [session.endedAt]);
	const elapsed = Math.max(0, Math.floor(((session.endedAt ?? now) - session.startedAt) / MILLISECONDS_PER_SECOND));

	return (
		<div className="text-right">
			<p className="font-mono text-xl tabular-nums">{formatClock(elapsed)}</p>
			<p className="text-xs text-muted">of {formatClock(TARGET_SECONDS)} suggested</p>
		</div>
	);
}
