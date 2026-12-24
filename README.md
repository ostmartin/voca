# Voca

Voca is a personal AI-powered English speaking practice application
for software engineers who want to communicate confidently in an
international environment.

## Technology Stack

| Area | Technologies |
| --- | --- |
| Frontend | React, TypeScript, TanStack Router, Tailwind CSS |
| Backend | Tauri, Rust |
| IPC | Specta |
| Native | Objective-C, AVFoundation, Apple Speech |
| Persistence | SQLite, rusqlite |
| AI | Google Gemini, Local Demo |
| Development | Bun, Vite, Biome |
| Testing | Bun Test, Cargo Test, Playwright (planned) |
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
```

## Development Commands

```sh
bun run check
bun run check:fix <paths>
bun run test:frontend
bun run test:rust
bun run build
bun run specta-bindings:generate
bun run commit
```

## Local Demo Verification

Use a disposable development data environment. The current PoC
does not guarantee isolation of demo and learning data.

1. Start the desktop application in Local Demo mode.
2. Start a speaking session.
3. Record a reply and verify its transcript.
4. Verify AI response playback.
5. End the session and reopen it.
6. Verify that the saved session data is available.
