# Voca

Voca is a personal AI-powered English speaking practice application
for software engineers who want to communicate confidently in an
international environment.

## Current implementation

The current application is a proof of concept (PoC) and is treated as
legacy. It documents what was explored. New features are implemented
from scratch according to the approved project documentation.

Do not use the PoC as a reference for feature structure, implementation
patterns, or user-facing behavior. Compatibility with PoC APIs, storage
formats, and data is not required.

- Desktop practice supports Gemini.
- Desktop voice input sends recognized text automatically. The PoC
  generates feedback when a session with learner replies ends.
- Desktop sessions are stored in SQLite.

## Technology Stack

| Area | Technologies |
| --- | --- |
| Frontend | React, TypeScript, TanStack Router, Tailwind CSS |
| Backend | Tauri, Rust |
| IPC | Specta |
| Native | Objective-C, AVFoundation, Apple Speech |
| Persistence | SQLite, rusqlite |
| AI | Google Gemini |
| Development | Bun, Vite, Biome |
| Testing | Bun Test, Cargo Test, Playwright |
| Git | Lefthook, Commitlint, Commitizen |
| Design | Figma |

## Documentation

- [Product definition](./docs/PRODUCT.md)
- [Architecture](./docs/ARCHITECTURE.md)
- [Development workflow](./docs/DEVELOPMENT.md)
- [Feature documentation](./docs/features/)
- [Shared code conventions](./CODE_CONVENTIONS.md)
- [Frontend code conventions](./src/CODE_CONVENTIONS.md)
- [Backend code conventions](./src-tauri/CODE_CONVENTIONS.md)
- [Agent instructions](./AGENTS.md)

## Run Locally

### Requirements

- macOS 13 or later
- Xcode Command Line Tools 26.1 or Xcode 26.1.1
- Rust 1.100.0
- Bun 1.4.5
- On-device speech recognition for English (US)

### Setup and Start

```sh
bun run setup
bun run dev
bun run dev:local  # with a substitute AI provider
```

`bun run dev` and `bun run dev:local` share the same SQLite database and
session history.

### UI Tests

See [E2E testing](./docs/TESTING.md#e2e) for setup and test authoring.
