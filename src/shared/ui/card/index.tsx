import type { ComponentPropsWithoutRef } from 'react';
import { mergeClasses } from '../../helpers';

const CARD_VARIANTS = {
	default: 'bg-panel',
	subtle: 'bg-field',
};

const CARD_SIZES = {
	compact: 'p-4',
	default: 'p-5',
};

const CARD_SPACING = {
	tight: 'space-y-2',
	normal: 'space-y-3',
	relaxed: 'space-y-4',
	wide: 'space-y-5',
	roomy: 'space-y-6',
};

type CardProps = ComponentPropsWithoutRef<'section'> & {
	variant?: keyof typeof CARD_VARIANTS;
	size?: keyof typeof CARD_SIZES;
	spacing?: keyof typeof CARD_SPACING;
};

export function Card({ variant = 'default', size = 'default', spacing, className, ...props }: CardProps) {
	return (
		<section
			className={mergeClasses(
				'min-w-0 rounded-card border border-line',
				CARD_VARIANTS[variant],
				CARD_SIZES[size],
				spacing && CARD_SPACING[spacing],
				className,
			)}
			{...props}
		/>
	);
}
