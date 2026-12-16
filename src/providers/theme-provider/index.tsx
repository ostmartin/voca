import { type PropsWithChildren, useCallback, useLayoutEffect, useMemo, useState } from 'react';
import { THEME, ThemeProviderContext } from './theme-provider-context';

export { THEME, useTheme } from './theme-provider-context';

const THEME_STORAGE_KEY = 'voca.appearance';

function readTheme(): THEME {
	try {
		return localStorage.getItem(THEME_STORAGE_KEY) === THEME.dark ? THEME.dark : THEME.light;
	} catch {
		return THEME.light;
	}
}

export function ThemeProvider({ children }: PropsWithChildren) {
	const [currentTheme, setCurrentTheme] = useState(readTheme);
	const [hasSaveError, setHasSaveError] = useState(false);

	const setTheme = useCallback((theme: THEME) => {
		setCurrentTheme(theme);
		try {
			localStorage.setItem(THEME_STORAGE_KEY, theme);
			setHasSaveError(false);
		} catch {
			setHasSaveError(true);
		}
	}, []);

	const contextValue = useMemo(
		() => ({ theme: currentTheme, setTheme, hasSaveError }),
		[currentTheme, setTheme, hasSaveError],
	);

	useLayoutEffect(() => {
		document.documentElement.dataset.theme = currentTheme;
	}, [currentTheme]);

	return <ThemeProviderContext.Provider value={contextValue}>{children}</ThemeProviderContext.Provider>;
}
