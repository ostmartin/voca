import { SESSION_STORAGE_KEY } from '../constants';
import type { Session, SessionStore, Turn } from '../types';

// Older records have no turn IDs. Their transcript order is already persisted.
type StoredSession = Omit<Session, 'turns'> & { turns: (Omit<Turn, 'id'> & { id?: string })[] };
type StoredSessions = { active: StoredSession | null; history: StoredSession[] };

function restoreTurns(session: StoredSession): Session {
	return {
		...session,
		turns: session.turns.map((turn, position) => ({ ...turn, id: turn.id ?? `legacy-${position}` })),
	};
}

export function readSessions(): SessionStore {
	try {
		const raw = localStorage.getItem(SESSION_STORAGE_KEY);
		if (raw) {
			const store: StoredSessions = JSON.parse(raw);
			if (Array.isArray(store.history) && (store.active === null || Array.isArray(store.active?.turns))) {
				return { active: store.active && restoreTurns(store.active), history: store.history.map(restoreTurns) };
			}
		}
	} catch {
		// A browser may deny local storage or contain an invalid record.
	}
	return { active: null, history: [] };
}

export function writeSessions(store: SessionStore): boolean {
	try {
		localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(store));
		return true;
	} catch {
		return false;
	}
}
