import { useEffect, useId, useRef } from 'react';
import { SPEAKER } from '../../constants';
import type { Turn } from '../../types';
import { TranscriptTurn } from './components/transcript-turn';

export function Transcript({ turns, partial }: { turns: Turn[]; partial: string }) {
	const TITLE_ID = useId();
	const LIST = useRef<HTMLOListElement>(null);
	useEffect(() => {
		if (!turns.length && !partial) return;
		if (LIST.current) LIST.current.scrollTop = LIST.current.scrollHeight;
	}, [turns, partial]);

	return (
		<section
			aria-labelledby={TITLE_ID}
			className="space-y-4"
		>
			<h2
				id={TITLE_ID}
				className="text-lg font-semibold"
			>
				Transcript
			</h2>
			{turns.length === 0 && !partial && <p className="text-sm text-muted">Your conversation will appear here.</p>}
			<ol
				ref={LIST}
				className="max-h-80 space-y-4 overflow-y-auto pr-3"
				aria-label="Conversation turns"
			>
				{turns.map((turn) => (
					<TranscriptTurn
						key={turn.id}
						speaker={turn.speaker}
						text={turn.text}
					/>
				))}
				{partial && (
					<TranscriptTurn
						speaker={SPEAKER.colleague}
						text={partial}
					/>
				)}
			</ol>
		</section>
	);
}
