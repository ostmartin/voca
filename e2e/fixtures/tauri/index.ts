import type { Page } from '@playwright/test';
import { getIpcCalls, type IpcResponses, installIpc } from './ipc';

export class FakeTauriBackend {
	private readonly unhandledCommands: string[] = [];

	constructor(private readonly page: Page) {}

	install(responses: IpcResponses) {
		return installIpc(this.page, responses, (message) => {
			this.unhandledCommands.push(message);
		});
	}

	calls(command: string) {
		return getIpcCalls(this.page, command);
	}

	assertNoUnhandledCommands() {
		if (this.unhandledCommands.length > 0) throw new Error(this.unhandledCommands.join('\n'));
	}
}
