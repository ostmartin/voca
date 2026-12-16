import { MoonIcon, SunIcon } from '@/icons';
import { THEME, useTheme } from '@/providers/theme-provider';
import { Switcher } from '@/shared/ui';

const ICON_PROPS = { width: 14, height: 14 };

export function ThemeSwitcher() {
	const { theme, setTheme, hasSaveError } = useTheme();

	return (
		<>
			<Switcher
				label="Dark mode"
				checked={theme === THEME.dark}
				onCheckedChange={(checked) => setTheme(checked ? THEME.dark : THEME.light)}
				offIcon={<SunIcon {...ICON_PROPS} />}
				onIcon={<MoonIcon {...ICON_PROPS} />}
			/>
			<p
				role="status"
				className={hasSaveError ? 'text-warning' : 'sr-only'}
			>
				{hasSaveError && 'Could not save your theme. The change applies to this window only.'}
			</p>
		</>
	);
}
