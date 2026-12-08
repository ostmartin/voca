import { createContext, useContext } from 'react';
import type { useSession } from './helpers/use-session';

export const SESSION_CONTEXT = createContext<ReturnType<typeof useSession> | null>(null);

export function useSessionContext() {
	const SESSION = useContext(SESSION_CONTEXT);
	if (!SESSION) throw new Error('SessionProvider is required.');
	return SESSION;
}
