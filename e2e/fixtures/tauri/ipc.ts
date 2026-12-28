import type { Page } from '@playwright/test';
import type { commands } from '../../../src/ipc/speaking-session';

export type IpcResponses = {
	load_sessions?: Awaited<ReturnType<typeof commands.loadSessions>>;
};

type IpcCall = { command: string; args: unknown };

type TestWindow = Window & { __VOCA_TEST_IPC__?: { calls: IpcCall[] } };

declare global {
	// biome-ignore lint/style/useConsistentTypeDefinitions: Augment Window with the Playwright binding.
	interface Window {
		__VOCA_REPORT_UNHANDLED_IPC__: (message: string) => Promise<void>;
	}
}

export async function installIpc(
	page: Page,
	responses: IpcResponses,
	reportUnhandledCommand: (message: string) => void,
) {
	await page.exposeFunction('__VOCA_REPORT_UNHANDLED_IPC__', reportUnhandledCommand);
	await page.addInitScript((seed) => {
		const handlers: Readonly<Record<string, unknown>> = seed;
		const calls: IpcCall[] = [];
		const testWindow: TestWindow = window;
		testWindow.__VOCA_TEST_IPC__ = { calls };

		Object.defineProperty(window, '__TAURI_INTERNALS__', {
			value: {
				async invoke(command: string, args: unknown = {}) {
					calls.push({ command, args });
					if (Object.hasOwn(handlers, command)) return handlers[command];

					const message = `Unhandled Tauri command in E2E fixture: ${command}`;
					await window.__VOCA_REPORT_UNHANDLED_IPC__(message);
					throw new Error(message);
				},
			},
		});
	}, responses);
}

export function getIpcCalls(page: Page, command: string) {
	return page.evaluate((name) => {
		const testWindow: TestWindow = window;
		return testWindow.__VOCA_TEST_IPC__?.calls.filter((call) => call.command === name) ?? [];
	}, command);
}
