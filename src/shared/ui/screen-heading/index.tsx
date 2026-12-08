export function ScreenHeading({ title, description }: { title: string; description: string }) {
	return (
		<header className="space-y-1">
			<h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
			<p className="text-sm text-muted sm:text-base">{description}</p>
		</header>
	);
}
