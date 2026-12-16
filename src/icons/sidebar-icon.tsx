import { PanelLeft } from 'lucide-react';
import { DECORATIVE_ICON_PROPS } from '@/shared/constants';
import type { IconProps } from '@/shared/types';

export function SidebarIcon(props: IconProps) {
	return (
		<PanelLeft
			{...DECORATIVE_ICON_PROPS}
			{...props}
		/>
	);
}
