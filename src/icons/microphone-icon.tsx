import { Mic } from 'lucide-react';
import { DECORATIVE_ICON_PROPS } from '@/shared/constants';
import type { IconProps } from '@/shared/types';

export function MicrophoneIcon(props: IconProps) {
	return (
		<Mic
			{...DECORATIVE_ICON_PROPS}
			{...props}
		/>
	);
}
