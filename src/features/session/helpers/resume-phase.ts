import { PHASE, SPEAKER } from '../constants';
import type { Session } from '../types';

export function resumePhase(session: Session | null): PHASE {
	if (!session) return PHASE.setup;
	if (session.feedback) return PHASE.complete;
	if (session.endedAt !== null) return PHASE.retryReview;
	if (session.turns.at(-1)?.speaker !== SPEAKER.colleague) return PHASE.retryReply;
	return PHASE.ready;
}
