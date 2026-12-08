import type { ReactNode } from 'react';
import { SESSION_CONTEXT, useSession } from '@/features';

export function SessionProvider({ children }: { children: ReactNode }) {
	const SESSION = useSession();
	return <SESSION_CONTEXT.Provider value={SESSION}>{children}</SESSION_CONTEXT.Provider>;
}
