# Voca

Voca is a macOS-first app that helps engineers prepare for international roles by practicing spoken English. It gives them a way to rehearse conversations about engineering work when they don't have an English-speaking colleague to practice with.

## MVP

- Start a turn-based voice session on a work topic. The AI plays an engineering colleague, responds naturally to what the learner says, and asks relevant follow-up questions to keep the conversation going for about 10 minutes.
- After the session, get feedback grounded in the learner's own words. It highlights up to three significant grammar or word-choice mistakes with brief explanations, suggests more natural phrasing where the transcript supports it, and gives one actionable recommendation for the next session.

## Project structure

Proposed Tauri layout.

```text
src/
    app/               App shell, navigation, and setup
    screens/           Top-level views that compose features
    features/          Feature UI, state, behavior, and tests
    shared/
        helpers/       Purpose-named helpers shared across features
        ui/            Shared UI components
        constants/     Shared constants
        theme/         Theme definitions
src-tauri/
    src/               Rust entry points, commands, and backend modules
```

## Run locally

Use macOS 13 or later, Xcode Command Line Tools, stable Rust, Bun 1.4+, and Node.js 22.12+. The English (US) speech recognizer must support on-device recognition. Allow microphone and speech recognition access when macOS prompts.

```sh
bun run setup
bun run dev
```

Choose **Local demo** in the desktop app to try native recording and playback with scripted replies and sample feedback. For a text-only browser demo, run `bun run dev:web` and open the Vite URL.

For a live conversation, set `GEMINI_API_KEY` in the shell that launches Voca and choose **Gemini**. The default model is `gemini-3.1-flash-lite`. Set `VOCA_GEMINI_MODEL` to override it with a model that supports streaming and structured output.

```sh
export GEMINI_API_KEY='your-key'
bun run dev
```

## Verify locally

```sh
bunx --no-install biome check
bun test src/features
bun run build
cargo test --manifest-path src-tauri/Cargo.toml
```

For a manual voice check, start the desktop app on macOS and choose **Local demo**. Allow microphone and speech recognition access, record an English reply, and stop it. Check that the transcript appears, playback finishes before the next recording is enabled, and the latency is shown under **Session measurements**. End the session, then reopen it from **Saved sessions**.
