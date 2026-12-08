import { type ReactNode, useEffect, useId, useRef } from 'react';
import { Button } from '../button';

function useDialog() {
	const TITLE_ID = useId();
	const DIALOG_REF = useRef<HTMLDialogElement>(null);

	useEffect(() => {
		const DIALOG = DIALOG_REF.current;
		const TRIGGER = document.activeElement;
		if (!DIALOG) return;

		DIALOG.showModal();
		return () => {
			DIALOG.close();
			if (TRIGGER instanceof HTMLElement) TRIGGER.focus();
		};
	}, []);

	return { titleId: TITLE_ID, dialogRef: DIALOG_REF };
}

export function Dialog({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
	const { titleId, dialogRef } = useDialog();

	return (
		<dialog
			ref={dialogRef}
			aria-labelledby={titleId}
			onCancel={(event) => {
				event.preventDefault();
				onClose();
			}}
			className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-xl overflow-auto rounded-card border border-line bg-panel p-5 text-ink backdrop:bg-scrim/55"
		>
			<div className="mb-3 flex items-start justify-between gap-4">
				<h2
					id={titleId}
					className="wrap-anywhere text-2xl font-semibold"
				>
					{title}
				</h2>
				<Button
					variant="ghost"
					size="compact"
					className="shrink-0"
					onClick={onClose}
				>
					Close <span aria-hidden="true">×</span>
				</Button>
			</div>
			{children}
		</dialog>
	);
}
