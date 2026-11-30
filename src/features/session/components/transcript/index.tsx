import { useEffect, useId, useRef } from 'react';
import { SPEAKER } from '../../constants';
import type { Turn } from '../../types';
import { TranscriptTurn } from './components/transcript-turn';

export function Transcript({ turns, partial }: { turns: Turn[]; partial: string }) {
	const titleId = useId();
	const list = useRef<HTMLOListElement>(null);
	useEffect(() => {
		if (!turns.length && !partial) return;
		if (list.current) list.current.scrollTop = list.current.scrollHeight;
	}, [turns, partial]);

	return (
		<section
			aria-labelledby={titleId}
			className="space-y-4"
		>
			<h2
				id={titleId}
				className="text-lg font-semibold"
			>
				Transcript
			</h2>
			{turns.length === 0 && !partial && <p className="text-sm text-muted">Your conversation will appear here.</p>}
			<ol
				ref={list}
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
						speaker={SPEAKER.COLLEAGUE}
						text={partial}
					/>
				)}
			</ol>
		</section>
	);
}
