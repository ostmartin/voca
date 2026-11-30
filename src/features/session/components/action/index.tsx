import type { ReactNode } from 'react';
import { BUTTON_STYLES } from './constants';

export function Action({
	children,
	onClick,
	variant = 'primary',
	disabled = false,
}: {
	children: ReactNode;
	onClick?: () => void;
	variant?: keyof typeof BUTTON_STYLES;
	disabled?: boolean;
}) {
	return (
		<button
			type={onClick ? 'button' : 'submit'}
			onClick={onClick}
			disabled={disabled}
			className={`min-h-11 rounded-lg border px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${BUTTON_STYLES[variant]}`}
		>
			{children}
		</button>
	);
}
