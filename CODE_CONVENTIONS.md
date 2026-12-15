# Code conventions

These rules apply across Voca. The [frontend conventions](./src/CODE_CONVENTIONS.md) cover React, styling, and TypeScript naming. The [backend conventions](./src-tauri/CODE_CONVENTIONS.md) cover Rust, SQLite, and native resources. Update the relevant document in the same PR when a convention changes.

## Formatting and linting

- Follow the root [Biome configuration](./biome.json). It uses tabs, a line width of 120, and single quotes for TypeScript strings. Biome also organizes imports.
- The pre-commit hook formats and lints staged files and runs the frontend and Rust tests. See [lefthook.yml](./lefthook.yml).
- See [Development commands](./README.md#development-commands) for commands to run manually.

## Files and names

- Use English in code, UI copy, and documentation.
- Use the naming rules in the [frontend conventions](./src/CODE_CONVENTIONS.md#typescript) or [backend conventions](./src-tauri/CODE_CONVENTIONS.md#rust).

## Errors and logging

- Handle an error with a message or fallback, or pass it to the caller that can handle it. Explain any intentionally ignored cleanup failure.
- Preserve existing session records and saved transcripts when an operation fails. Store sessions locally and send providers only the context they need.

## Tests

- See [Development commands](./README.md#development-commands) for test commands and [Verification](./AGENTS.md#verification) for checks required by change type.
- For a bug fix, add a regression test when the failure can reasonably be reproduced in the existing test setup.

## Git

- Use Conventional Commits, such as `docs: clarify code conventions` or `fix(session): preserve the saved transcript`. The commit-message hook runs Commitlint. Use `bun run commit` to open the Commitizen prompt.
- Keep each PR focused on one task and run the checks for the affected areas before requesting review.
