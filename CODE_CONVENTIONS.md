## App seciefic rules

- Frontend - [src/CODE_CONVENTIONS.md](./src/CODE_CONVENTIONS.md)
- Backend - [src-tauri/CODE_CONVENTIONS.md](./src-tauri/CODE_CONVENTIONS.md)

## Formatting and Linting

Biome handles formatting and linting. The Git `pre-commit` hook checks staged files, applies safe fixes, and stages those fixes before running tests.

To run the checks manually, use these commands.

```sh
bun check        # Check formatting and linting across the project
bun check:staged # Check staged files
bun check:fix    # Check and apply automatic fixes
```

## Naming

- Use `kebab-case` for file and directory names.
- Use `UPPER_SNAKE_CASE` for named constants and enums, and lowercase keys in constant objects and enums. Use uppercase for symbolic string values, such as `SESSION_STATUS.ready` with the value `'READY'`.
- Name functions and methods for what they do, and variables for what they represent. If the name is unclear, rename it or split the logic into smaller, clearly named parts.
- Always use `PascalCase` for component names.
- Name booleans for the positive condition they represent. Choose a prefix that fits the meaning, such as `is`, `has`, or `can`. For example, `isEnabled` is correct and `isDisabled` is incorrect.

## Error handling and logging

- Handle errors with an appropriate fallback or a clear error message, or propagate them to the caller. Never leave a `catch` block empty.
- Use `console.log` only for temporary debugging. Remove those calls before committing.

## Git

- Use Conventional Commits for commit messages, such as `feat(session): restore playback` or `fix: handle empty transcripts`. The Git `commit-msg` hook checks the message with Commitlint.
- You can use `bun commit` as an interactive alternative to `git commit`. Commitizen guides you through writing the message and creates the commit with the usual Git hooks.
