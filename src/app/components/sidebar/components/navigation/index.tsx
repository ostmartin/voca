import { createLink } from '@tanstack/react-router';
import { NavigationItem } from '@/shared';
import { NAVIGATION_ID } from '../../constants';
import { SidebarIcon } from '../sidebar-icon';
import { NAVIGATION } from './constants';

const NAVIGATION_LINK = createLink(NavigationItem);

type NavigationProps = {
	isCollapsed: boolean;
};

export function Navigation({ isCollapsed }: NavigationProps) {
	return (
		<nav
			id={NAVIGATION_ID}
			aria-label="Main navigation"
			className="flex flex-wrap gap-1.5 md:flex-col"
		>
			{NAVIGATION.map(({ label, icon, to, isPlaceholder }) => (
				<NAVIGATION_LINK
					key={label}
					to={to}
					activeOptions={{ exact: true }}
					isFallback={isPlaceholder}
					aria-label={isPlaceholder ? `${label} (opens Dashboard)` : label}
					title={isCollapsed ? label : undefined}
					isCollapsed={isCollapsed}
				>
					<SidebarIcon name={icon} />
					<span className={isCollapsed ? 'md:hidden' : undefined}>{label}</span>
				</NAVIGATION_LINK>
			))}
		</nav>
	);
}
