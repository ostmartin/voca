import type { Locator, Page } from '@playwright/test';

export class PracticePage {
	readonly heading: Locator;
	readonly alert: Locator;

	constructor(private readonly page: Page) {
		this.heading = page.getByRole('heading', { name: 'Speaking session', exact: true });
		this.alert = page.getByRole('alert');
	}

	async open(): Promise<void> {
		await this.page.goto('/#/practice');
	}

	async reload(): Promise<void> {
		await this.page.reload();
	}

	async openSavedSession(topic: string): Promise<void> {
		await this.savedSession(topic).click();
	}

	savedSession(topic: string): Locator {
		return this.page.getByRole('region', { name: 'Saved sessions' }).getByRole('button', { name: topic });
	}
}
