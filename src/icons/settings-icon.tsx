import { Settings } from 'lucide-react';
import { DECORATIVE_ICON_PROPS } from '@/shared/constants';
import type { IconProps } from '@/shared/types';

export function SettingsIcon(props: IconProps) {
	return (
		<Settings
			{...DECORATIVE_ICON_PROPS}
			{...props}
		/>
	);
}
