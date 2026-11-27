# Voca project instructions

## Project vision

Voca is a macOS-first desktop app for engineers practicing spoken English for international roles. Learners choose a professional topic, have a roughly 10-minute, turn-based voice conversation with an AI colleague, and receive transcript-based tutor feedback afterward.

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
e2e/                   Playwright end-to-end tests
```

## Code requirements

### General

- Use English. Write self-describing code and comment on complex business logic or platform constraints when needed.
- Keep a `flow.md` in each feature folder covering user actions, data flow, and failure paths. Update it in the same change as the flow.

### Frontend

#### General

- Use `SCREAMING_SNAKE_CASE` for constants, `camelCase` for functions and ordinary variables, `PascalCase` for components and feature source files, and `kebab-case` for folders. Keep filenames required by tooling.
- Use named imports and exports. Use defaults only when tooling, configuration, or a dependency requires them.
- Across frontend layers, import only downward in this order `app` → `screens` → `features` → `shared`. A feature must never import another feature.
- Use guard clauses and early returns. Avoid `else`.
- Give each helper file one purpose, such as `FormatDuration.ts`. Put cross-feature helpers in `src/shared/helpers/`. Avoid catch-alls such as `utils.ts`, `common.ts`.

#### TypeScript

- Use `type` aliases with `PascalCase` names. Do not use `interface`.
- Prefer enums for closed sets of named values. Use `SCREAMING_SNAKE_CASE` for enum names and members, such as `SESSION_STATUS.IN_PROGRESS`.
- Enable `strict`. Do not use `any`, non-null assertions (`!`), or `as` type assertions.

#### React

- Use function components only.
- Check for an existing component that meets the need before creating a new one.
- Keep rendering pure. Compute derived values during render and run user-triggered logic in event handlers. Use `useEffect` for synchronization with external systems, such as Tauri events. Clean up subscriptions and timers when the effect ends.
- Keep JSX readable. Extract complex calculations into purpose-named local helpers and stateful logic into local hooks when that makes the component easier to follow.
- Use only single-level ternaries in JSX. Extract multi-branch rendering logic into a clearly named function.
- Use Tailwind CSS for component styling. Keep CSS files for global styles only.
- Use component variants for visual differences. Keep component styling out of call sites.
- Use design tokens exclusively for colors, sizes, border radii, blur, and backgrounds.
- Use semantic controls with accessible names. Keep session controls keyboard-operable and label icon-only buttons, such as “Stop recording.”
- Keep rendering and UI state in the frontend. Show turn and session state, indicate loading, and handle microphone and provider failures.

### Backend

- Follow Rust conventions. Keep Tauri commands and entry points thin. Isolate speech recognition, playback, model calls, and storage from session rules.
- Validate provider responses at the boundary. Return structured errors the UI can handle and preserve available session context on microphone, network, or provider failure.
- Store session context and records locally. Send model providers only the transcript and context they need. Keep credentials and raw audio out of logs and the repository. Release microphone and playback resources when a session ends or is cancelled.

## Working with code

- Follow KISS, DRY, YAGNI, and SOLID.
- Make focused changes through existing app entry points and reuse shared logic.
- Run the smallest relevant checks first. Broaden checks for changes that cross feature, platform, or storage boundaries. Add a regression test when existing coverage would miss the bug.
- Use controlled substitutes for speech, time, and model providers in automated tests as needed. For voice pipeline changes, manually verify microphone permissions, transcription, playback, and turn latency on macOS.
- Report what you verified and what remains pending.

## Run locally

After scaffolding, document the supported macOS version, prerequisites, dependency installation, provider setup, and dev launch command.

## Run tests

Once configured, list frontend, backend, integration, and Playwright commands, plus any macOS setup for manual voice checks.
