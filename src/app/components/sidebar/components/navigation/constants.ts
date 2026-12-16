import { linkOptions } from '@tanstack/react-router';
import { BookIcon, DashboardIcon, HelpIcon, MicrophoneIcon, SettingsIcon } from '@/icons';

export const NAVIGATION = linkOptions([
	{ label: 'Dashboard', icon: DashboardIcon, to: '/', isPlaceholder: false },
	{ label: 'Speaking session', icon: MicrophoneIcon, to: '/practice', isPlaceholder: false },
	{ label: 'Vocabulary', icon: BookIcon, to: '/', isPlaceholder: true },
	{ label: 'Help', icon: HelpIcon, to: '/', isPlaceholder: true },
	{ label: 'Settings', icon: SettingsIcon, to: '/', isPlaceholder: true },
]);
