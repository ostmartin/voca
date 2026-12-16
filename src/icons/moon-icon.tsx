import { Moon } from 'lucide-react';
import { DECORATIVE_ICON_PROPS } from '@/shared/constants';
import type { IconProps } from '@/shared/types';

export function MoonIcon(props: IconProps) {
	return (
		<Moon
			{...DECORATIVE_ICON_PROPS}
			{...props}
		/>
	);
}
