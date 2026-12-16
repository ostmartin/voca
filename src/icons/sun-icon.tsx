import { Sun } from 'lucide-react';
import { DECORATIVE_ICON_PROPS } from '@/shared/constants';
import type { IconProps } from '@/shared/types';

export function SunIcon(props: IconProps) {
	return (
		<Sun
			{...DECORATIVE_ICON_PROPS}
			{...props}
		/>
	);
}
