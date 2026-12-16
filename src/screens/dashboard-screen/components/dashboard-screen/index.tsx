import { RecentFeedback } from '@/features';
import { ScreenHeading } from '@/shared/ui';
import { OverviewTiles } from '../overview-tiles';
import { SpeakingActivity } from '../speaking-activity';
import { SuggestedTopics } from '../suggested-topics';

export function DashboardScreen() {
	return (
		<div className="space-y-5">
			<ScreenHeading
				title="Your learning dashboard"
				description="Keep showing up. Small conversations make a big difference."
			/>

			<OverviewTiles />
			<SpeakingActivity />
			<SuggestedTopics />
			<RecentFeedback />
		</div>
	);
}
