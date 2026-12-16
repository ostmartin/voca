import { useId } from 'react';
import { Card, Skeleton } from '@/shared/ui';
import { ACTIVITY_DAYS } from './constants';

export function SpeakingActivity() {
	const ACTIVITY_HEADING = useId();

	return (
		<Card
			aria-labelledby={ACTIVITY_HEADING}
			spacing="relaxed"
		>
			<div className="flex items-start justify-between gap-4">
				<div className="space-y-1">
					<h2
						id={ACTIVITY_HEADING}
						className="text-lg font-semibold"
					>
						Speaking activity
					</h2>
					<span className="sr-only">Coming soon</span>
					<Skeleton className="w-32" />
				</div>
				<span className="text-sm font-medium text-accent">This week</span>
			</div>
			<div
				className="grid grid-cols-7 gap-2 sm:gap-4"
				aria-hidden="true"
			>
				{ACTIVITY_DAYS.map((day) => (
					<div
						key={day}
						className="flex flex-col items-center gap-1.5"
					>
						<Skeleton
							variant="block"
							className="w-full max-w-18"
						/>
						<span className="text-xs text-muted">{day}</span>
					</div>
				))}
			</div>
		</Card>
	);
}
