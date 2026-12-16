import { useId } from 'react';
import { Card } from '@/shared/ui';
import { SESSION_MODE } from '../../constants';
import type { Session } from '../../types';

export function Review({ session, showHeading = true }: { session: Session; showHeading?: boolean }) {
	const TITLE_ID = useId();
	const { feedback } = session;
	if (!feedback) return null;
	return (
		<section
			aria-labelledby={showHeading ? TITLE_ID : undefined}
			className="space-y-5"
		>
			{(showHeading || session.mode === SESSION_MODE.demo) && (
				<div>
					{showHeading && (
						<h2
							id={TITLE_ID}
							className="text-2xl font-semibold"
						>
							Session feedback
						</h2>
					)}
					{session.mode === SESSION_MODE.demo && (
						<p className="mt-1 text-sm text-muted">Sample feedback from the local demo.</p>
					)}
				</div>
			)}
			{feedback.corrections.length > 0 && (
				<div className="space-y-2">
					<h3 className="font-semibold">Corrections</h3>
					<ul className="space-y-3">
						{feedback.corrections.map(({ original, replacement, explanation }) => (
							<li
								key={`${original}-${replacement}`}
								className="text-sm leading-relaxed"
							>
								<p>
									<q>{original}</q> <span aria-hidden="true">→</span>
									<span className="sr-only">can be replaced by </span>{' '}
									<strong className="text-accent">{replacement}</strong>
								</p>
								<p className="text-muted">{explanation}</p>
							</li>
						))}
					</ul>
				</div>
			)}
			{feedback.alternatives.length > 0 && (
				<div className="space-y-2">
					<h3 className="font-semibold">More natural expressions</h3>
					<ul className="space-y-2">
						{feedback.alternatives.map(({ original, replacement }) => (
							<li
								key={`${original}-${replacement}`}
								className="text-sm"
							>
								<q>{original}</q> <span aria-hidden="true">→</span>
								<span className="sr-only">can be replaced by </span>{' '}
								<strong className="text-accent">{replacement}</strong>
							</li>
						))}
					</ul>
				</div>
			)}
			<Card
				variant="subtle"
				size="compact"
			>
				<h3 className="mb-1 font-semibold">Next practice</h3>
				<p className="text-sm leading-relaxed text-muted">{feedback.recommendation}</p>
			</Card>
		</section>
	);
}
