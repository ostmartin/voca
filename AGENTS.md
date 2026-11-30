# Voca project instructions

## Project structure

```text
src/
  main.tsx          Mount the React app
  app/              App shell, setup, and global styles
  screens/          Top-level views that compose features
  features/         User-facing behavior, UI, and feature tests
  shared/           Product-agnostic building blocks
    ui/             Reusable controls and component variants
    helpers/        Purpose-named helpers used by multiple features
    constants/      Constants shared across modules
    theme/          Shared theme code
src-tauri/
  src/              Rust entry points, IPC commands, and backend modules
  native/           macOS speech recognition and playback
  capabilities/     Tauri permissions
biome.json          Formatting and lint rules
README.md           Setup and manual verification
```

## Working with code

- Use English in code, UI copy, and docs. Use names that explain intent. Comment on business constraints or macOS behavior when the reason is otherwise unclear.
- Apply KISS, DRY, YAGNI, and SOLID. Keep each business rule in one place, give each module one job, and introduce abstractions for an existing need.
- Handle invalid input and unavailable resources with early returns. Preserve existing behavior and compatibility with saved sessions when changing the session flow or record shape.
- Import down the layers from app to screens to features to shared. Use the target layer's public `index.ts` through its `@/` alias across layers. Keep relative imports inside the owning module. A feature may import its own files, shared code, and external packages. Compose features in screens and put cross-feature helpers in `src/shared/helpers/`.

## Naming

- Use `SCREAMING_SNAKE_CASE` for named constants such as `RECORDING_LIMIT_MS`. Use `camelCase` for ordinary variables and functions, and `PascalCase` for React components.
- Use `kebab-case` for folders and files. Name helper files for their job, such as `format-duration.ts`. Avoid catch-all names such as `utils.ts`, `common.ts`, and `misc`. Follow Rust conventions in the backend.

## Feature and screen structure

```text
<feature-or-screen>/
  index.ts                          Public exports for new modules
  types.ts                          Types used across the module
  constants.ts                      Constants and enums used across the module
  helpers/                          Local logic and hooks
  components/<component>/index.tsx  Component entry and JSX composition
  tests/                            Module behavior tests
  flow.md                           User actions, data flow, and failure paths (features only)
```

Create optional files when needed. Read the affected feature's `flow.md` before changing its behavior and update it in the same change when its flow changes.

## Frontend

### React

- Search shared UI and the owning feature before creating a component. Extract stateful orchestration into local hooks and complex calculations or multi-branch rendering into named helpers.
- Derive values during render. Start user actions in event handlers. Use effects for external synchronization, such as Tauri subscriptions, and release subscriptions and timers in cleanup.
- Use semantic controls. Verify keyboard operation and give icon-only controls accessible names that describe the action, such as “Stop recording.”

### TypeScript

- Prefer enums for closed sets such as session phases. Avoid `as const` assertions.
- When changing an IPC payload, update the Rust command and its TypeScript service together. Keep IPC calls in services and narrow boundary errors before the UI handles them.

### Styling

- Use Tailwind for components. Keep global CSS and theme definitions in `src/app/styles.css`. Use theme tokens for colors, sizes, radii, blur, and backgrounds.
- Add visual variants in the owning component and select them through props at call sites.

## Backend

- Keep Tauri commands thin. Separate speech recognition, playback, model calls, and storage from session rules. Validate provider responses before returning them and use structured errors with stable codes across IPC.
- Preserve the transcript and session context on microphone, network, or provider failure. Keep session records local, send the model only the transcript and context it needs, and keep credentials and raw audio out of logs and Git. Release microphone and playback resources on completion or cancellation.

## Verify changes

1. Run `bun run check` after code changes. Apply safe Biome fixes to edited files with `bun run check:fix <paths>`. Resolve remaining diagnostics from the change, rerun `bun run check`, and review the diff.
2. For frontend code, run `bun run test:frontend` and `bun run build`. For Rust or native code, run `bun run test:rust`.
3. For microphone, transcription, or playback changes, follow the macOS Local demo procedure in `README.md`. Report which checks passed and which remain pending.
