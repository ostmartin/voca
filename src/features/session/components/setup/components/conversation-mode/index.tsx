import { SESSION_MODE } from '../../../../constants';

type ConversationModeProps = {
	mode: SESSION_MODE;
	onChange: (mode: SESSION_MODE) => void;
};

export function ConversationMode({ mode, onChange }: ConversationModeProps) {
	return (
		<>
			<fieldset className="space-y-2">
				<legend className="text-sm font-semibold">Conversation mode</legend>
				<div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-muted">
					<label className="flex items-center gap-2">
						<input
							type="radio"
							name="mode"
							checked={mode === SESSION_MODE.gemini}
							onChange={() => onChange(SESSION_MODE.gemini)}
						/>
						Gemini
					</label>
					<label className="flex items-center gap-2">
						<input
							type="radio"
							name="mode"
							checked={mode === SESSION_MODE.demo}
							onChange={() => onChange(SESSION_MODE.demo)}
						/>
						Local demo
					</label>
				</div>
			</fieldset>
			{mode === SESSION_MODE.gemini && (
				<p className="text-sm text-muted">Gemini receives the topic and transcript. Audio stays on your Mac.</p>
			)}
		</>
	);
}
