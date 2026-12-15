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
bun run setup
bun run dev
```

### Optional

- `bun run dev:web` opens a text-only demo at the printed URL.
- `export GEMINI_API_KEY='your-key'` before `bun run dev`, then choose **Gemini**.
- `VOCA_GEMINI_MODEL` overrides `gemini-3.1-flash-lite`. Use a model with streaming and structured output.
