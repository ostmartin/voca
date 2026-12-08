import { Outlet } from '@tanstack/react-router';
import { Sidebar } from '../sidebar';

export function AppShell() {
	return (
		<div className="min-h-dvh bg-canvas text-ink md:flex">
			<Sidebar />
			<main className="mx-auto w-full min-w-0 max-w-workspace px-5 py-6 sm:px-8 sm:py-8">
				<Outlet />
			</main>
		</div>
	);
}
