import type { ComponentPropsWithoutRef } from 'react';
import { mergeClasses } from '../../helpers';

const BUTTON_VARIANTS = {
	primary: 'border-transparent bg-action text-on-accent hover:bg-action-hover',
	secondary: 'border-line bg-field text-ink hover:bg-hover',
	danger: 'border-warning bg-warning-surface text-warning hover:bg-warning/15',
	ghost: 'border-transparent text-muted hover:bg-hover hover:text-ink',
	listItem: 'block w-full border-transparent text-left font-normal hover:bg-field',
	link: 'border-transparent text-accent hover:underline',
};

const BUTTON_SIZES = {
	normal: 'min-h-10 rounded-lg px-4 py-2',
	compact: 'min-h-8 rounded-md px-2 py-1',
	inline: 'rounded-sm',
	icon: 'size-11 rounded-lg',
};

type ButtonStyle = {
	variant?: keyof typeof BUTTON_VARIANTS;
	size?: keyof typeof BUTTON_SIZES;
	className?: string;
};

export function buttonClasses({ variant = 'primary', size = 'normal', className }: ButtonStyle = {}) {
	return mergeClasses(
		'inline-flex items-center justify-center gap-2 border text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50',
		BUTTON_VARIANTS[variant],
		BUTTON_SIZES[size],
		className,
	);
}

type ButtonProps = Omit<ComponentPropsWithoutRef<'button'>, 'className'> & ButtonStyle;

export function Button({ variant, size, className, type = 'button', ...props }: ButtonProps) {
	return (
		<button
			type={type}
			className={buttonClasses({ variant, size, className })}
			{...props}
		/>
	);
}
