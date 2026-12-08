import { createRootRoute, createRoute } from '@tanstack/react-router';
import { DashboardScreen, PracticeScreen } from '@/screens';
import { AppShell } from '../components/app-shell';

const ROOT_ROUTE = createRootRoute({ component: AppShell });

const INDEX_ROUTE = createRoute({
	getParentRoute: () => ROOT_ROUTE,
	path: '/',
	component: DashboardScreen,
});

const PRACTICE_ROUTE = createRoute({
	getParentRoute: () => ROOT_ROUTE,
	path: '/practice',
	component: PracticeScreen,
});

export const ROUTES = ROOT_ROUTE.addChildren([INDEX_ROUTE, PRACTICE_ROUTE]);
