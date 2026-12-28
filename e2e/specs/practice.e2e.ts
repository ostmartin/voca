import { expect, test } from '../fixtures';
import { SAVED_PRACTICE_SESSION } from '../mocks/practice-session';

test('shows a saved session returned by Tauri IPC', async ({ ipc, practice }) => {
	await ipc.install({ load_sessions: { active: null, history: [SAVED_PRACTICE_SESSION] } });
	await practice.open();

	await expect(practice.heading).toBeVisible();
	await expect(practice.savedSession(SAVED_PRACTICE_SESSION.topic)).toBeVisible();
	expect(await ipc.calls('load_sessions')).toContainEqual({ command: 'load_sessions', args: {} });
});

test('fails on an unhandled IPC command even after reloading', async ({ ipc, practice }) => {
	const message = 'Unhandled Tauri command in E2E fixture: select_session';
	await ipc.install({ load_sessions: { active: null, history: [SAVED_PRACTICE_SESSION] } });
	await practice.open();
	await practice.openSavedSession(SAVED_PRACTICE_SESSION.topic);
	await expect(practice.alert).toHaveText(message);

	await practice.reload();
	await expect(practice.savedSession(SAVED_PRACTICE_SESSION.topic)).toBeVisible();
	await expect(practice.alert).toHaveCount(0);
	expect(() => ipc.assertNoUnhandledCommands()).toThrow(message);
	test.fail(true, 'The IPC fixture must fail at teardown for select_session.');
});
