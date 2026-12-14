import { SPEAKER } from '../../../../constants';
import type { Turn } from '../../../../types';

export function TranscriptTurn({ speaker, text }: Pick<Turn, 'speaker' | 'text'>) {
	const LEARNER = speaker === SPEAKER.learner;
	return (
		<li className="min-w-0 border-l border-line py-1 pl-4">
			<p className={`mb-1 text-xs font-semibold ${LEARNER ? 'text-muted' : 'text-accent'}`}>
				{LEARNER ? 'You' : 'Colleague'}
			</p>
			<p className="wrap-anywhere whitespace-pre-wrap text-sm leading-relaxed">{text}</p>
		</li>
	);
}
