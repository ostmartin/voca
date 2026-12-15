# Working in Voca

## Before changing code

- Read the [shared conventions](./CODE_CONVENTIONS.md) and the conventions for the area you are changing ([frontend](./src/CODE_CONVENTIONS.md) or [backend](./src-tauri/CODE_CONVENTIONS.md)).
- For a behavior change, read the affected `flow.md` if present and update it in the same change.
- For local setup or launch, follow [Run locally](./README.md#run-locally).
- For a UI design change, use Figma MCP to inspect the [Voca design](https://www.figma.com/design/WfixO00fanDlpneIOhPa1i/Voca) and verify the implementation against it. Edit the design only when requested.

## Maintaining documentation and agent guidance

- Use [project-docs-maintenance](./.agents/skills/project-docs-maintenance/SKILL.md) only when the user requests a review of project documentation or agent guidance, requests a repository audit, or explicitly invokes the skill.
- Follow the skill's [documentation structure](./.agents/skills/project-docs-maintenance/SKILL.md#documentation-structure) when editing project docs. Get explicit user approval before adding a section or document.

## Verification

Run commands from the repository root.

- For code changes, run `bun run check` and review the diff.
- For frontend changes, also run `bun run test:frontend` and `bun run build`.
- For Rust, native macOS, or SQLite changes, also run `bun run test:rust`.
- When the Rust IPC contract changes, run `bun run specta-bindings:generate` and review the generated diff under `src/ipc/`.
- For microphone, transcription, or playback changes, use **Local demo** to record a reply, verify the transcript and playback, then end and reopen the session.
