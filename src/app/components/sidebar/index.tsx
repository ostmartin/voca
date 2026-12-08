import { Link } from '@tanstack/react-router';
import { Button, mergeClasses } from '@/shared';
import { AppearanceSelector } from './components/appearance-selector';
import { Navigation } from './components/navigation';
import { SidebarIcon } from './components/sidebar-icon';
import { NAVIGATION_ID, WORDMARK_CLASSES } from './constants';
import { useSidebar } from './hooks/use-sidebar';

export function Sidebar() {
	const { isCollapsed, toggleSidebar, toggleLabel } = useSidebar();

	return (
		<aside
			className={mergeClasses(
				'flex flex-col gap-4 border-b border-line bg-panel px-4 py-5 md:sticky md:top-0 md:grid md:h-dvh md:shrink-0 md:grid-rows-[1fr_auto_1fr] md:items-start md:overflow-y-auto md:border-r md:border-b-0 md:pt-7 md:pb-6',
				isCollapsed ? 'md:w-sidebar-collapsed md:justify-items-center md:px-2' : 'md:w-sidebar',
			)}
		>
			<div className={mergeClasses('flex items-center justify-between md:h-11', isCollapsed && 'md:justify-center')}>
				<Link
					to="/"
					className={mergeClasses(WORDMARK_CLASSES, isCollapsed && 'md:hidden')}
				>
					voca.
				</Link>
				<Button
					variant="ghost"
					size="icon"
					className="hidden cursor-pointer md:inline-flex"
					aria-controls={NAVIGATION_ID}
					aria-expanded={!isCollapsed}
					aria-label={toggleLabel}
					title={toggleLabel}
					onClick={toggleSidebar}
				>
					<SidebarIcon name="sidebar" />
				</Button>
			</div>
			<Navigation isCollapsed={isCollapsed} />
			<div className="md:self-end">
				<AppearanceSelector isCollapsed={isCollapsed} />
			</div>
		</aside>
	);
}
