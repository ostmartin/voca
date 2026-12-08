import { mergeClasses } from '../../helpers';

const SKELETON_VARIANTS = {
	line: 'h-3',
	value: 'h-6',
	block: 'h-20',
};

export function Skeleton({
	variant = 'line',
	className,
}: {
	variant?: keyof typeof SKELETON_VARIANTS;
	className?: string;
}) {
	return (
		<span
			aria-hidden="true"
			className={mergeClasses('block rounded-md bg-placeholder', SKELETON_VARIANTS[variant], className)}
		/>
	);
}
