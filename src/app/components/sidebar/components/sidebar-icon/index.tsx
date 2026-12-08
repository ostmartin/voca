import { SIDEBAR_ICON_PATHS } from './constants';

type SidebarIconProps = {
	name: keyof typeof SIDEBAR_ICON_PATHS;
	size?: 'small' | 'normal';
};

export function SidebarIcon({ name, size = 'normal' }: SidebarIconProps) {
	return (
		<svg
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true"
			className={size === 'small' ? 'block size-3.5 shrink-0' : 'block size-5 shrink-0'}
		>
			<path d={SIDEBAR_ICON_PATHS[name]} />
		</svg>
	);
}
