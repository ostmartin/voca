import { useId } from 'react';
import { Card, Skeleton } from '@/shared/ui';
import { TOPIC_SLOTS } from './constants';

export function SuggestedTopics() {
	const TOPICS_HEADING = useId();

	return (
		<section
			aria-labelledby={TOPICS_HEADING}
			className="space-y-2.5"
		>
			<h2
				id={TOPICS_HEADING}
				className="text-lg font-semibold"
			>
				Suggested topics
			</h2>
			<span className="sr-only">Coming soon</span>
			<div className="grid gap-4 sm:grid-cols-3">
				{TOPIC_SLOTS.map((topic) => (
					<Card
						key={topic}
						spacing="normal"
						className="min-h-32"
					>
						<p className="text-xs font-semibold uppercase text-accent">{topic}</p>
						<Skeleton className="w-3/4" />
						<Skeleton className="w-1/2" />
					</Card>
				))}
			</div>
		</section>
	);
}
