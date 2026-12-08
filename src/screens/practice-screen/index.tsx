import { SessionPanel } from '@/features';
import { ScreenHeading } from '@/shared';

export function PracticeScreen() {
	return (
		<div className="space-y-5">
			<ScreenHeading
				title="Speaking session"
				description="Choose a topic to practice speaking English."
			/>
			<SessionPanel />
		</div>
	);
}
