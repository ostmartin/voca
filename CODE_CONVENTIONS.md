# Code Conventions

## Layer-Specific Conventions

- [Frontend](./src/CODE_CONVENTIONS.md)
- [Backend](./src-tauri/CODE_CONVENTIONS.md)

## General

- Use English in code, UI copy, and documentation.
- Prefer existing project patterns over unnecessary abstractions.
- Keep files and modules focused on their responsibilities.

## Error Handling

- Handle errors at the level capable of recovery or reporting.
- Preserve diagnostic context without exposing private data or credentials.
- Explain intentionally ignored cleanup failures.
