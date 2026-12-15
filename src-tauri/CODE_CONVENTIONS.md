# Backend conventions

## Rust

Rust module and file names use `snake_case`.

## SQLite and native resources

- Add schema changes as new migrations and preserve existing records.
- Release microphone and playback resources on completion or cancellation.

## Tauri commands

- Validate input and return a stable error `code` with a user-safe `message`. Preserve the code when changing only the wording.
- Register new or moved commands in [src-tauri/src/ipc.rs](./src/ipc.rs). A change to the IPC contract includes the regenerated TypeScript bindings and any affected frontend callers.
