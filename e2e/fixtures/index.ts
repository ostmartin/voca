import { test as base, expect } from '@playwright/test';
import { PracticePage } from '../pages/practice-page';
import { FakeTauriBackend } from './tauri';

export const test = base.extend<{ practice: PracticePage; ipc: FakeTauriBackend }>({
	practice: async ({ page }, use) => {
		await use(new PracticePage(page));
	},
	ipc: async ({ page }, use) => {
		const backend = new FakeTauriBackend(page);
		await use(backend);
		backend.assertNoUnhandledCommands();
	},
});

export { expect };
