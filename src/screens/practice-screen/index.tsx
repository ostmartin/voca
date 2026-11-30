import { SessionPanel } from '@/features';

export function PracticeScreen() {
	return (
		<div className="min-h-screen bg-canvas text-ink">
			<header className="border-b border-line">
				<div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-4 sm:px-8">
					<div
						aria-hidden="true"
						className="flex size-9 items-center justify-center gap-0.5 rounded-lg bg-accent text-on-accent"
					>
						<span className="h-2 w-0.5 rounded-full bg-current" />
						<span className="h-4 w-0.5 rounded-full bg-current" />
						<span className="h-3 w-0.5 rounded-full bg-current" />
						<span className="h-2 w-0.5 rounded-full bg-current" />
					</div>
					<span className="text-lg font-semibold tracking-tight">Voca</span>
				</div>
			</header>
			<main className="mx-auto max-w-6xl px-5 py-9 sm:px-8 sm:py-12">
				<div className="mb-8 space-y-3">
					<h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">Practice speaking English</h1>
					<p className="max-w-xl text-muted">
						Have a conversation about engineering work and get feedback grounded in what you said.
					</p>
				</div>
				<SessionPanel />
			</main>
		</div>
	);
}
