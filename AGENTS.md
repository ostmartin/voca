# Working in Voca

## Project Context

- Read the [product definition](./docs/PRODUCT.md) and follow the
[development workflow](./docs/DEVELOPMENT.md).
- Before working on a feature, read its `flow.md` and `spec.feature`
under `docs/features/<feature>/` as described in
[Feature Specification](./docs/DEVELOPMENT.md#feature-specification).
- Consult [ARCHITECTURE.md](./docs/ARCHITECTURE.md) when the task affects
architectural boundaries, contracts, data ownership, or integrations.

## Code Conventions

Before changing code, read the applicable conventions:
- [Shared](./CODE_CONVENTIONS.md)
- [Frontend](./src/CODE_CONVENTIONS.md)
- [Backend](./src-tauri/CODE_CONVENTIONS.md)

## UI

Inspect the [Voca design](https://www.figma.com/design/WfixO00fanDlpneIOhPa1i/Voca)
and verify UI changes against it.

- Use Figma MCP when it is available and its usage limit has not been reached.
- If Figma MCP is unavailable or its usage limit has been reached, obtain
  the user's confirmation before accessing Figma through their browser.
- Edit the design only when requested.

## Approval

Obtain explicit approval before:

- Resolving open product requirements.
- Changing the approved task scope or plan.
- Changing architecture or project-wide conventions.
- Adding, removing, or replacing dependencies.
- Modifying documentation or agent instructions.
- Performing operations that may cause data loss.

## Documentation

- Present proposed documentation and agent instruction changes
for approval before editing.
- Apply only approved changes.

## Verification

- Follow the [Verification](./docs/DEVELOPMENT.md#verification) and
[Task Lifecycle](./docs/DEVELOPMENT.md#task-lifecycle) procedures.
- For local setup and execution, follow [Run Locally](./README.md#run-locally).
