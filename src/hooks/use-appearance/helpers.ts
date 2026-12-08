import { APPEARANCE, APPEARANCE_KEY } from './constants';

export function readAppearance(): APPEARANCE {
	try {
		const SAVED = localStorage.getItem(APPEARANCE_KEY);
		if (SAVED === APPEARANCE.light || SAVED === APPEARANCE.dark) return SAVED;
	} catch {
		// Use the system appearance when storage is unavailable.
	}
	return APPEARANCE.system;
}

export function saveAppearance(appearance: APPEARANCE): void {
	try {
		localStorage.setItem(APPEARANCE_KEY, appearance);
	} catch {
		// The selected appearance still applies for the current window.
	}
}
