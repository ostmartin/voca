# Working in Voca

## Before changing code

- Read the [shared conventions](./CODE_CONVENTIONS.md) and the conventions for the area you are changing ([frontend](./src/CODE_CONVENTIONS.md) or [backend](./src-tauri/CODE_CONVENTIONS.md)).
- Add a `flow.md` alongside each new feature. When changing a feature's behavior, read its `flow.md` and update it in the same change.
- For local setup or launch, follow [Run locally](./README.md#run-locally).
- For a UI design change, use Figma MCP to inspect the [Voca design](https://www.figma.com/design/WfixO00fanDlpneIOhPa1i/Voca) and verify the implementation against it. Edit the design only when requested.

## Maintaining documentation and agent guidance

- Add and update feature `flow.md` files as part of the associated feature change.
- For all other documentation and agent guidance, use [project-docs-maintenance](./.agents/skills/project-docs-maintenance/SKILL.md) and obtain explicit user approval for the draft before applying it.

## Verification

Run commands from the repository root.

- For code changes, run `bun run check` and review the diff.
- For frontend changes, also run `bun run test:frontend` and `bun run build`.
- For Rust, native macOS, or SQLite changes, also run `bun run test:rust`.
- When the Rust IPC contract changes, run `bun run specta-bindings:generate` and review the generated diff under `src/ipc/`.
- For microphone, transcription, or playback changes, use **Local demo** to record a reply, verify the transcript and playback, then end and reopen the session.
