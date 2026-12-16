import { Button, Card, Skeleton, TextInput } from '@/shared/ui';
import { type SessionSetup, useSessionSetup } from '../../hooks/use-session-setup';
import { ConversationMode } from './components/conversation-mode';
import { TopicOptions } from './components/topic-options';

export function Setup(props: SessionSetup) {
	const { topicId, topic, setTopic, mode, setMode, submit, canStart } = useSessionSetup(props);

	return (
		<form
			onSubmit={submit}
			className="space-y-5"
		>
			<Card spacing="relaxed">
				<h2 className="text-xl font-semibold">What would you like to talk about?</h2>
				<div className="space-y-2">
					<label
						htmlFor={topicId}
						className="block text-sm font-semibold"
					>
						Conversation topic
					</label>
					<TextInput
						id={topicId}
						value={topic}
						maxLength={180}
						placeholder="e.g. Explaining a technical decision"
						onChange={(event) => setTopic(event.currentTarget.value)}
						required
					/>
				</div>
				{props.desktop && (
					<ConversationMode
						mode={mode}
						onChange={setMode}
					/>
				)}
				<div className="flex flex-wrap items-center gap-3">
					<Button
						type="submit"
						disabled={!canStart}
					>
						Start session
					</Button>
					<p className="text-xs text-muted">
						{props.desktop ? 'Suggested duration: 10 minutes' : 'Browser demo · text input · sample feedback'}
					</p>
				</div>
			</Card>
			<TopicOptions
				topic={topic}
				onSelect={setTopic}
			/>
			<Card spacing="normal">
				<h2 className="text-lg font-semibold">Talk about anything</h2>
				<span className="sr-only">Coming soon</span>
				<Skeleton className="w-3/4 max-w-72" />
				<Skeleton
					variant="value"
					className="w-40"
				/>
			</Card>
		</form>
	);
}
