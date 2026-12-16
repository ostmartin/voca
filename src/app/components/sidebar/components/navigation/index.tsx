import { createLink } from '@tanstack/react-router';
import { NavigationItem } from '@/shared/ui';
import { NAVIGATION_ID } from '../../constants';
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
			{NAVIGATION.map(({ label, icon: Icon, to, isPlaceholder }) => (
				<NAVIGATION_LINK
					key={label}
					to={to}
					activeOptions={{ exact: true }}
					isFallback={isPlaceholder}
					aria-label={isPlaceholder ? `${label} (opens Dashboard)` : label}
					title={isCollapsed ? label : undefined}
					isCollapsed={isCollapsed}
				>
					<Icon
						width={20}
						height={20}
					/>
					<span className={isCollapsed ? 'md:hidden' : undefined}>{label}</span>
				</NAVIGATION_LINK>
			))}
		</nav>
	);
}
