# Voca

Voca is a macOS-first app that helps engineers prepare for international roles by practicing spoken English. It gives them a way to rehearse conversations about engineering work when they don't have an English-speaking colleague to practice with.

## Project structure

| Folder                     | What it is                      |
| -------------------------- | ------------------------------- |
| [`src/`](src/)             | React frontend                  |
| [`src-tauri/`](src-tauri/) | Tauri backend for the macOS app |

Read the [CODE_CONVENTIONS](./CODE_CONVENTIONS.md) before implementing any logic.

## Run locally

### Requirements

- macOS 13 or later (development on macOS 26.3)
- Xcode Command Line Tools 26.1 or Xcode 26.1.1
- Rust 1.100.0 via rustup
- Bun 1.4.5
- On-device speech recognition for English (US)

### Start the desktop app

Run both commands from the repository root.

```
bun setup
bun dev
```

### Optional

- `bun dev:web` opens a text-only demo at the printed URL.
- `export GEMINI_API_KEY='your-key'` before `bun dev`, then choose **Gemini**.
- `VOCA_GEMINI_MODEL` overrides `gemini-3.1-flash-lite`. Use a model with streaming and structured output.

### Tauri command bindings

The Lefthook pre-commit job runs `bun specta-bindings:check` before every commit. It compares the generated TypeScript command names and IPC targets with the Rust registry. If the mappings differ, run `bun specta-bindings:generate` and stage the updated files under `src/ipc/` before committing. Run generation after changing IPC arguments or return types as well.

The command list in [`src-tauri/src/ipc.rs`](src-tauri/src/ipc.rs) defines a stable frontend group and the Rust paths for its commands. If a command moves, update its path in that list. Each group exports `commands` from its own folder.

```ts
import { commands as sessionCommands } from '@/ipc/speaking-session';
```
