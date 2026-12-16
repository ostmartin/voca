import { LayoutGrid } from 'lucide-react';
import { DECORATIVE_ICON_PROPS } from '@/shared/constants';
import type { IconProps } from '@/shared/types';

export function DashboardIcon(props: IconProps) {
	return (
		<LayoutGrid
			{...DECORATIVE_ICON_PROPS}
			{...props}
		/>
	);
}
