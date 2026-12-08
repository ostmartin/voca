## Read before making changes

- **Any code change.** Read [CODE_CONVENTIONS.md](./CODE_CONVENTIONS.md) for naming, formatting, error handling, and logging.
- **Changes under `src/`.** Also read [src/CODE_CONVENTIONS.md](./src/CODE_CONVENTIONS.md) for module layout, imports, React, TypeScript, styling, and accessibility.
- **Feature behavior changes.** Read the affected feature's `flow.md` if present, and update it when the flow changes. The [session flow](./src/features/session/flow.md) covers recording, playback, feedback, and recovery.
- **Local setup or launch.** Read [Run locally](./README.md#run-locally) for required tool versions, setup commands, and launch modes.

## Project structure

```text
.
├── src/                       React frontend
│   ├── main.tsx               App entry point
│   ├── app/                   App shell and global styles
│   ├── screens/               Top-level views that compose features
│   ├── features/              Feature UI, logic, and tests
│   └── shared/                Reusable building blocks, added as needed
├── src-tauri/                 Tauri backend for macOS
│   ├── src/                   Rust entry points, IPC commands, and backend modules
│   ├── native/                macOS speech recognition and playback
│   ├── capabilities/          Tauri permissions
│   └── tauri.conf.json        Desktop app and build configuration
├── biome.json                 Formatting and lint rules
└── package.json               Bun scripts and frontend dependencies
```

## Working agreements

- Use English in code, UI copy, and docs.
- Keep changes in scope, define each business rule once, and add abstractions only for current needs.
- Return early on invalid input or unavailable resources. Comment on non-obvious business constraints and macOS behavior.
- Keep existing session records readable. Preserve transcripts and session context when microphone, network, or provider operations fail.
- Follow Rust conventions. Keep Tauri commands thin and session rules separate from speech, playback, model calls, and storage.
- Validate provider responses and use stable IPC error codes. Change the Rust command and TypeScript service together when an IPC payload changes.
- Store sessions locally. Send only the transcript and context the model needs. Keep credentials and raw audio out of logs and Git.
- Release microphone and playback resources on completion or cancellation.## Figma workflow

## Figma workflow

Design source: https://www.figma.com/design/WfixO00fanDlpneIOhPa1i/Voca

- Use Figma MCP to inspect design context, variables, and components before implementation.
- Reuse existing UI components and design tokens.
- Follow project architecture and conventions.
- Verify implementation against the Figma design.
- Modify Figma designs only when explicitly requested.

## Verify changes

- After code changes, run `bun check`. Apply safe Biome fixes to edited files with `bun check:fix <paths>`, resolve diagnostics introduced by the change, and review the diff.
- For frontend code, also run `bun test:frontend` and `bun build`. For Rust or native code, run `bun test:rust`.
- For microphone, transcription, or playback changes, use the README setup to start the macOS app and select **Local demo**. Record and stop a reply, confirm the transcript appears and playback completes, then end and reopen the session. Report which checks passed and which remain pending.
