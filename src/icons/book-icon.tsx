import { BookOpen } from 'lucide-react';
import { DECORATIVE_ICON_PROPS } from '@/shared/constants';
import type { IconProps } from '@/shared/types';

export function BookIcon(props: IconProps) {
	return (
		<BookOpen
			{...DECORATIVE_ICON_PROPS}
			{...props}
		/>
	);
}
