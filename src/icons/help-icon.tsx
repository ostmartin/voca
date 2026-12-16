import { CircleQuestionMark } from 'lucide-react';
import { DECORATIVE_ICON_PROPS } from '@/shared/constants';
import type { IconProps } from '@/shared/types';

export function HelpIcon(props: IconProps) {
	return (
		<CircleQuestionMark
			{...DECORATIVE_ICON_PROPS}
			{...props}
		/>
	);
}
