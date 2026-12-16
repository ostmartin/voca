import { createContext, useContext } from 'react';

export enum THEME {
	dark = 'dark',
	light = 'light',
}

type ThemeContextValue = {
	theme: THEME;
	setTheme: (theme: THEME) => void;
	hasSaveError: boolean;
};

export const ThemeProviderContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
	const context = useContext(ThemeProviderContext);
	if (!context) throw new Error('ThemeProvider is required.');
	return context;
}
