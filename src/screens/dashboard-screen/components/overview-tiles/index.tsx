import { Link } from '@tanstack/react-router';
import { buttonClasses, Card, Skeleton } from '@/shared/ui';
import { PLACEHOLDER_TILES } from './constants';

export function OverviewTiles() {
	return (
		<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
			<Card
				spacing="tight"
				className="min-h-36"
			>
				<h2 className="text-sm text-muted">Speaking practice</h2>
				<p className="text-2xl font-semibold tracking-tight">Start a session</p>
				<Link
					to="/practice"
					className={buttonClasses({ variant: 'link', size: 'inline' })}
				>
					Start speaking <span aria-hidden="true">→</span>
				</Link>
			</Card>
			{PLACEHOLDER_TILES.map((title) => (
				<Card
					spacing="normal"
					className="min-h-36"
					key={title}
				>
					<h2 className="text-sm text-muted">{title}</h2>
					<span className="sr-only">Coming soon</span>
					<Skeleton
						variant="value"
						className="w-3/4"
					/>
					<Skeleton className="w-1/2" />
				</Card>
			))}
		</div>
	);
}
