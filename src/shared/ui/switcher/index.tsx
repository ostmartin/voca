import type { ReactNode } from 'react';
import type { Label } from '../../types';

type SwitcherProps = Label & {
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
	offIcon?: ReactNode;
	onIcon?: ReactNode;
};

export function Switcher({ label, checked, onCheckedChange, offIcon, onIcon }: SwitcherProps) {
	return (
		<button
			type="button"
			role="switch"
			aria-label={label}
			aria-checked={checked}
			onClick={() => onCheckedChange(!checked)}
			className="group relative inline-grid h-7.5 w-14 cursor-pointer grid-cols-2 place-items-center rounded-full border border-muted bg-hover px-px aria-checked:border-accent"
		>
			<span className="absolute top-0.5 left-0.5 size-6 rounded-full bg-on-accent group-aria-checked:translate-x-6.5 motion-safe:transition-transform" />
			<span className="relative text-accent group-aria-checked:text-muted">{offIcon}</span>
			<span className="relative group-aria-checked:text-panel">{onIcon}</span>
		</button>
	);
}
