import { linkOptions } from '@tanstack/react-router';

export const NAVIGATION = linkOptions([
	{ label: 'Dashboard', icon: 'dashboard', to: '/', isPlaceholder: false },
	{ label: 'Speaking session', icon: 'microphone', to: '/practice', isPlaceholder: false },
	{ label: 'Vocabulary', icon: 'book', to: '/', isPlaceholder: true },
	{ label: 'Help', icon: 'help', to: '/', isPlaceholder: true },
	{ label: 'Settings', icon: 'settings', to: '/', isPlaceholder: true },
]);
