import type { ComponentPropsWithRef } from 'react';
import { mergeClasses } from '../../helpers';

type NavigationItemProps = ComponentPropsWithRef<'a'> & {
	isCollapsed?: boolean;
	isFallback?: boolean;
};

export function NavigationItem({
	isCollapsed,
	isFallback,
	'aria-current': current,
	className,
	...props
}: NavigationItemProps) {
	return (
		<a
			{...props}
			aria-current={isFallback ? undefined : current}
			className={mergeClasses(
				'flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-hover md:h-11 md:py-0',
				isCollapsed && 'md:w-11 md:justify-center md:px-0',
				!isFallback && 'aria-[current=page]:bg-hover aria-[current=page]:font-semibold aria-[current=page]:text-accent',
				className,
			)}
		/>
	);
}
