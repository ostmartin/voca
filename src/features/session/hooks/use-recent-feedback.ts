import { useState } from 'react';
import { useSessionContext } from '../session-context';
import type { Session } from '../types';

const RECENT_FEEDBACK_LIMIT = 2;

export function useRecentFeedback() {
	const { history } = useSessionContext();
	const [SELECTED, SET_SELECTED] = useState<Session | null>(null);

	return {
		sessions: history.filter(({ feedback }) => feedback !== null).slice(0, RECENT_FEEDBACK_LIMIT),
		selected: SELECTED,
		select: SET_SELECTED,
		close: () => SET_SELECTED(null),
	};
}
