import { defineConfig } from '@playwright/test';

const BASE_URL = 'http://127.0.0.1:1431';

// biome-ignore lint/style/noDefaultExport: Playwright loads its configuration from the default export.
export default defineConfig({
	testDir: './e2e/specs',
	testMatch: '**/*.e2e.ts',
	use: { browserName: 'chromium', baseURL: BASE_URL },
	webServer: {
		command: 'bun run dev:web --host 127.0.0.1 --port 1431 --strictPort',
		url: BASE_URL,
		reuseExistingServer: false,
	},
});
