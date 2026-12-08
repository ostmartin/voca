import type { ComponentPropsWithoutRef } from 'react';
import { mergeClasses } from '../../helpers';

export function TextInput({ className, ...props }: ComponentPropsWithoutRef<'input'>) {
	return (
		<input
			className={mergeClasses(
				'w-full rounded-lg border border-line bg-field px-3 py-2 text-ink placeholder:text-muted',
				className,
			)}
			{...props}
		/>
	);
}
