import { createHashHistory, createRouter } from '@tanstack/react-router';
import { ROUTES } from './routes';

export const ROUTER = createRouter({
	routeTree: ROUTES,
	// Keep route changes within the bundled frontend document in Tauri.
	history: createHashHistory(),
});

declare module '@tanstack/react-router' {
	// biome-ignore lint/style/useConsistentTypeDefinitions: TanStack Router uses interface merging to register the router.
	interface Register {
		router: typeof ROUTER;
	}
}
