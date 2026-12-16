import { useId } from 'react';
import { Button, Card } from '@/shared/ui';
import { TOPICS } from '../../../../constants';

type TopicOptionsProps = {
	topic: string;
	onSelect: (topic: string) => void;
};

export function TopicOptions({ topic, onSelect }: TopicOptionsProps) {
	const TOPICS_HEADING_ID = useId();

	return (
		<section
			aria-labelledby={TOPICS_HEADING_ID}
			className="space-y-3"
		>
			<h2
				id={TOPICS_HEADING_ID}
				className="text-lg font-semibold"
			>
				Choose a topic
			</h2>
			<div className="grid gap-4 sm:grid-cols-3">
				{TOPICS.map((suggestion) => (
					<Card
						key={suggestion}
						className="min-h-28"
						spacing="normal"
					>
						<h3 className="font-semibold">{suggestion}</h3>
						<Button
							variant="link"
							size="inline"
							aria-label={`Select ${suggestion}`}
							aria-pressed={topic === suggestion}
							onClick={() => onSelect(suggestion)}
						>
							{topic === suggestion ? 'Selected' : 'Select topic'} <span aria-hidden="true">→</span>
						</Button>
					</Card>
				))}
			</div>
		</section>
	);
}
