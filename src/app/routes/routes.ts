import { createRootRoute, createRoute, redirect } from '@tanstack/react-router';
import { PracticeScreen } from '@/screens';

const ROOT_ROUTE = createRootRoute();

const PRACTICE_ROUTE = createRoute({
	getParentRoute: () => ROOT_ROUTE,
	path: 'practice',
	component: PracticeScreen,
});

const INDEX_ROUTE = createRoute({
	getParentRoute: () => ROOT_ROUTE,
	path: '/',
	beforeLoad: () => {
		throw redirect({ to: '/practice', replace: true });
	},
});

export const ROUTES = ROOT_ROUTE.addChildren([INDEX_ROUTE, PRACTICE_ROUTE]);
