# Backend Code Conventions

## Architecture

The backend owns business rules, business operations, AI integration,
persistence, and concurrency.

### Structure

Functional modules own IPC commands, business operations, domain models and rules.

```text
src-tauri/
├── src/
│   ├── <module>/
│   ├── ipc.rs          IPC registration and binding generation.
│   ├── lib.rs          Initialization and dependency composition.
│   └── main.rs
└── native/             Platform-specific implementation.
```

#### Functional Module Structure

```text
speaking_practice/
├── commands.rs  # Transport: Tauri commands, input validation, and error mapping.
├── service.rs   # Application: session operations and coordination with AI and persistence.
└── domain.rs    # Domain: session models and lifecycle rules.
```

Split these responsibilities into separate files when the module's complexity warrants it.

### Dependencies

- Modules expose their own public APIs.
- Direct dependencies between backend modules are allowed when justified.
- Private cross-module imports and circular dependencies are prohibited.
- Access shared data through persistence contracts.
- Do not impose a mandatory internal directory structure on modules.

## Rust

- Use snake_case for module and file names.

## Persistence

- Encapsulate queries, mappings, and storage operations in repositories.
- Keep business rules in functional modules.
- Introduce versioned migrations for schema changes.
- Follow the data compatibility requirements in [Reliability](../docs/ARCHITECTURE.md#reliability).

## Native Resources

- Release resources after completion, failure, or cancellation.

## IPC

- Validate command input.
- Return stable error codes and user-safe messages.
- Register new or moved commands in `src/ipc.rs`.
- Include regenerated bindings and affected callers in IPC contract changes.
