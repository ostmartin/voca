import { useAppearance } from '@/hooks';
import { SidebarIcon } from '../sidebar-icon';

type AppearanceSelectorProps = {
	isCollapsed: boolean;
};

export function AppearanceSelector({ isCollapsed }: AppearanceSelectorProps) {
	const { isDark, toggleAppearance } = useAppearance();

	return (
		<div className="flex flex-col gap-3 text-xs text-muted">
			<span className={isCollapsed ? 'font-semibold uppercase md:hidden' : 'font-semibold uppercase'}>Appearance</span>
			<button
				type="button"
				role="switch"
				aria-label="Dark mode"
				aria-checked={isDark}
				onClick={toggleAppearance}
				className="group relative inline-grid h-[30px] w-14 cursor-pointer grid-cols-2 place-items-center rounded-full border border-muted bg-hover px-px aria-checked:border-accent"
			>
				<span className="absolute top-0.5 left-0.5 size-6 rounded-full bg-on-accent group-aria-checked:translate-x-[26px] motion-safe:transition-transform" />
				<span className="relative text-accent group-aria-checked:text-muted">
					<SidebarIcon
						name="sun"
						size="small"
					/>
				</span>
				<span className="relative group-aria-checked:text-panel">
					<SidebarIcon
						name="moon"
						size="small"
					/>
				</span>
			</button>
		</div>
	);
}
