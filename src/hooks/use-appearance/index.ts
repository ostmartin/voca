import { useEffect, useState } from 'react';
import { APPEARANCE, DARK_MODE_QUERY } from './constants';
import { readAppearance, saveAppearance } from './helpers';

export function useAppearance() {
	const [APPEARANCE_SETTING, SET_APPEARANCE] = useState(readAppearance);
	const [SYSTEM_IS_DARK, SET_SYSTEM_IS_DARK] = useState(() => window.matchMedia(DARK_MODE_QUERY).matches);
	const IS_DARK = APPEARANCE_SETTING === APPEARANCE.system ? SYSTEM_IS_DARK : APPEARANCE_SETTING === APPEARANCE.dark;

	useEffect(() => {
		if (APPEARANCE_SETTING !== APPEARANCE.system) return;

		const PREFERENCE = window.matchMedia(DARK_MODE_QUERY);
		function syncSystemAppearance() {
			SET_SYSTEM_IS_DARK(PREFERENCE.matches);
		}

		PREFERENCE.addEventListener('change', syncSystemAppearance);
		syncSystemAppearance();
		return () => PREFERENCE.removeEventListener('change', syncSystemAppearance);
	}, [APPEARANCE_SETTING]);

	useEffect(() => {
		document.documentElement.dataset.theme = IS_DARK ? APPEARANCE.dark : APPEARANCE.light;
	}, [IS_DARK]);

	function toggleAppearance() {
		const NEXT_APPEARANCE = IS_DARK ? APPEARANCE.light : APPEARANCE.dark;
		SET_APPEARANCE(NEXT_APPEARANCE);
		saveAppearance(NEXT_APPEARANCE);
	}

	return { isDark: IS_DARK, toggleAppearance };
}
