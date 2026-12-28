# Testing

## E2E

### File structure

```text
e2e/
├── specs/
│   └── practice.e2e.ts        Practice screen test
├── fixtures/
│   ├── index.ts               Shared test entry point and fixture composition
│   └── tauri/
│       ├── index.ts           FakeTauriBackend class
│       └── <module>.ts        Backend substitute module
├── pages/
│   └── <screen>/
│       └── index.ts           Screen page object
└── mocks/
    └── <mock>.ts              Test data or utility
```

### Conventions

- Give each screen a [page object](https://playwright.dev/docs/pom) directory
  under `e2e/pages/` with an `index.ts` entry point. Keep routes, locators, and
  user actions there.
- Write specs with fixture setup, user actions, and `expect` assertions.
- Each test installs its own IPC responses before opening the UI and runs in
  an isolated browser context without access to the application's SQLite
  database. An unexpected IPC command fails the test even if the UI catches
  the error or the page reloads.

### Setup

```sh
bun run setup
bunx playwright install chromium
```

### Run tests

Playwright starts Vite with `bun run dev:web`.

```sh
bun run test:e2e
bun run test:e2e e2e/specs/practice.e2e.ts
```

### Add a test

```ts
import { expect, test } from '../fixtures';
import { SAVED_PRACTICE_SESSION } from '../mocks/practice-session';

test('shows a saved session', async ({ ipc, practice }) => {
	await ipc.install({ load_sessions: { active: null, history: [SAVED_PRACTICE_SESSION] } });
	await practice.open();
	await expect(practice.savedSession(SAVED_PRACTICE_SESSION.topic)).toBeVisible();
	expect(await ipc.calls('load_sessions')).toContainEqual({ command: 'load_sessions', args: {} });
});
```
