import type { FormEvent } from 'react';
import { useId, useState } from 'react';
import { SESSION_MODE, TOPICS } from '../../constants';
import { Action } from '../action';

export function Setup({
	desktop,
	model,
	onStart,
}: {
	desktop: boolean;
	model: string | null;
	onStart: (topic: string, mode: SESSION_MODE) => void;
}) {
	const TOPIC_ID = useId();
	const [TOPIC, SET_TOPIC] = useState('');
	const [MODE, SET_MODE] = useState(desktop ? SESSION_MODE.gemini : SESSION_MODE.demo);

	function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault();
		onStart(TOPIC, MODE);
	}

	return (
		<form
			onSubmit={submit}
			className="space-y-6"
		>
			<div className="space-y-2">
				<label
					htmlFor={TOPIC_ID}
					className="block text-sm font-semibold"
				>
					Conversation topic
				</label>
				<input
					id={TOPIC_ID}
					className="w-full rounded-lg border border-line bg-field px-4 py-3 text-ink placeholder:text-muted"
					value={TOPIC}
					maxLength={180}
					placeholder="e.g. Explaining a technical decision"
					onChange={(event) => SET_TOPIC(event.currentTarget.value)}
					required
				/>
				<div className="flex flex-wrap gap-2">
					{TOPICS.map((suggestion) => (
						<button
							type="button"
							className="rounded-full border border-line px-3 py-1.5 text-xs text-muted hover:border-accent hover:text-ink"
							aria-pressed={TOPIC === suggestion}
							key={suggestion}
							onClick={() => SET_TOPIC(suggestion)}
						>
							{suggestion}
						</button>
					))}
				</div>
			</div>
			{desktop && (
				<fieldset className="space-y-2">
					<legend className="text-sm font-semibold">Conversation mode</legend>
					<div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
						<label className="flex items-center gap-2">
							<input
								type="radio"
								name="mode"
								checked={MODE === SESSION_MODE.gemini}
								onChange={() => SET_MODE(SESSION_MODE.gemini)}
							/>
							Gemini
						</label>
						<label className="flex items-center gap-2">
							<input
								type="radio"
								name="mode"
								checked={MODE === SESSION_MODE.demo}
								onChange={() => SET_MODE(SESSION_MODE.demo)}
							/>
							Local demo
						</label>
					</div>
				</fieldset>
			)}
			{desktop && MODE === SESSION_MODE.gemini && (
				<p className="text-sm text-muted">Gemini receives the topic and transcript. Audio stays on your Mac.</p>
			)}
			<div className="flex flex-wrap items-center gap-3">
				<Action disabled={!TOPIC.trim() || (MODE === SESSION_MODE.gemini && model === null)}>Start practice</Action>
				<p className="text-xs text-muted">
					{desktop ? 'Suggested duration: 10 minutes' : 'Browser demo · text input · sample feedback'}
				</p>
			</div>
		</form>
	);
}
