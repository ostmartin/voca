# Code conventions

These rules apply across Voca. The [frontend conventions](./src/CODE_CONVENTIONS.md) cover React, styling, and TypeScript naming. The [backend conventions](./src-tauri/CODE_CONVENTIONS.md) cover Rust, SQLite, and native resources. Update the relevant document in the same PR when a convention changes.

## Formatting and linting

- Follow the root [Biome configuration](./biome.json). It uses tabs, a line width of 120, and single quotes for TypeScript strings. Biome also organizes imports.
- Run `bun run check` from the repository root. Apply safe fixes to edited files with `bun run check:fix <paths>`.
- The pre-commit hook formats and lints staged files and runs the frontend and Rust tests. See [lefthook.yml](./lefthook.yml).

## TypeScript

- Keep `strict` enabled in [tsconfig.json](./tsconfig.json). Biome rejects explicit `any`. Use `unknown` and narrow values from untyped boundaries before accessing their fields.
- Use type-only imports for symbols used only as types.

## Files and names

- Use English in code, UI copy, and documentation.
- Use the naming rules for the language you are changing. TypeScript file and symbol names are covered in the [frontend conventions](./src/CODE_CONVENTIONS.md). Rust module and file names use `snake_case`.

## Errors and logging

- Handle an error with a message or fallback, or pass it to the caller that can handle it. Explain any intentionally ignored cleanup failure.
- Keep `console.log` out of committed frontend code. Biome permits `console.warn` and `console.error`.
- Preserve existing session records and saved transcripts when an operation fails. Store sessions locally and send providers only the context they need.

## Tests

- Run `bun run test:frontend` for the Bun tests under `src/features/` and `bun run test:rust` for the Rust tests. For the full set of checks by change type, see [AGENTS.md](./AGENTS.md#verification).
- For a bug fix, add a regression test when the failure can reasonably be reproduced in the existing test setup.

## Git

- Use Conventional Commits, such as `docs: clarify code conventions` or `fix(session): preserve the saved transcript`. The commit-message hook runs Commitlint. Use `bun run commit` to open the Commitizen prompt.
- Keep each PR focused on one task and run the checks for the affected areas before requesting review.
