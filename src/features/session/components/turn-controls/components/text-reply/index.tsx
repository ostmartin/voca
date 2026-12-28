import { useId, useState } from 'react';
import { Button, TextInput } from '@/shared/ui';

export function TextReply({ send }: { send: (text: string) => void }) {
	const replyId = useId();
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
			<label
				htmlFor={replyId}
				className="min-w-48 flex-1 text-sm text-muted"
			>
				Your reply
				<TextInput
					id={replyId}
					className="mt-1 block"
					value={text}
					onChange={(event) => setText(event.currentTarget.value)}
					maxLength={2500}
					required
				/>
			</label>
			<Button
				type="submit"
				variant="secondary"
				disabled={!text.trim()}
			>
				Send reply
			</Button>
		</form>
	);

	return (
		<details>
			<summary className="cursor-pointer text-sm text-muted">Type a reply instead</summary>
			{form}
		</details>
	);
}
