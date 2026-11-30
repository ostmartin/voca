import { PHASE, SPEAKER } from '../constants';
import type { Session } from '../types';

export function resumePhase(session: Session | null): PHASE {
	if (!session) return PHASE.SETUP;
	if (session.feedback) return PHASE.COMPLETE;
	if (session.endedAt !== null) return PHASE.RETRY_REVIEW;
	if (session.turns.at(-1)?.speaker !== SPEAKER.COLLEAGUE) return PHASE.RETRY_REPLY;
	return PHASE.READY;
}
