import { useId, useState } from 'react';
import { Button, TextInput } from '@/shared/ui';

export function TextReply({ send, desktop }: { send: (text: string) => void; desktop: boolean }) {
	const REPLY_ID = useId();
	const [TEXT, SET_TEXT] = useState('');
	const FORM = (
		<form
			className="mt-3 flex flex-wrap items-end gap-3"
			onSubmit={(event) => {
				event.preventDefault();
				if (!TEXT.trim()) return;
				send(TEXT);
			}}
		>
			<label
				htmlFor={REPLY_ID}
				className="min-w-48 flex-1 text-sm text-muted"
			>
				Your reply
				<TextInput
					id={REPLY_ID}
					className="mt-1 block"
					value={TEXT}
					onChange={(event) => SET_TEXT(event.currentTarget.value)}
					maxLength={2500}
					required
				/>
			</label>
			<Button
				type="submit"
				variant="secondary"
				disabled={!TEXT.trim()}
			>
				Send reply
			</Button>
		</form>
	);

	if (!desktop) return FORM;
	return (
		<details>
			<summary className="cursor-pointer text-sm text-muted">Type a reply instead</summary>
			{FORM}
		</details>
	);
}
