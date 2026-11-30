import { useState } from 'react';
import { Action } from '../../../action';

export function TextReply({ send, desktop }: { send: (text: string) => void; desktop: boolean }) {
	const [text, setText] = useState('');
	const form = (
		<form
			className="mt-3 flex flex-wrap items-end gap-3"
			onSubmit={(event) => {
				event.preventDefault();
				if (!text.trim()) return;
				send(text);
			}}
		>
			<label className="min-w-48 flex-1 text-sm text-muted">
				Your reply
				<input
					className="mt-1 block w-full rounded-lg border border-line bg-field px-3 py-2 text-ink"
					value={text}
					onChange={(event) => setText(event.currentTarget.value)}
					maxLength={2500}
					required
				/>
			</label>
			<Action
				variant="secondary"
				disabled={!text.trim()}
			>
				Send reply
			</Action>
		</form>
	);

	if (!desktop) return form;
	return (
		<details>
			<summary className="cursor-pointer text-sm text-muted">Type a reply instead</summary>
			{form}
		</details>
	);
}
