# Working in Voca

## Project context

- Read the [product definition](./docs/PRODUCT.md) and follow the
  [development workflow](./docs/DEVELOPMENT.md).
- For feature work, read `docs/features/<feature>/spec.feature`.
- Consult [architecture](./docs/ARCHITECTURE.md) for changes to module
  boundaries, contracts, data ownership, or integrations.
- Follow [Run Locally](./README.md#run-locally) for setup and execution.

## Code conventions

Before editing code, read the [shared conventions](./CODE_CONVENTIONS.md)
and the applicable [frontend](./src/CODE_CONVENTIONS.md) or
[backend](./src-tauri/CODE_CONVENTIONS.md) conventions.

## UI

Verify UI changes against the [Voca design](https://www.figma.com/design/WfixO00fanDlpneIOhPa1i/Voca)
using Figma MCP. If MCP cannot access it, ask before using the browser.
Edit the design only when requested.

## Approval

Follow the active skill’s approval gates. Ask before proceeding when:

- Requirements are unclear or conflict. Ask the user to decide.
- The agreed outcome, scope, or plan needs to change. Show the revision.
- Architecture, project conventions, or dependencies need to change.
  Show the proposed change.
- Documentation or agent instructions need edits. Show the proposed text.
- An operation would delete data, overwrite existing work, or rewrite
  Git history. State what could be lost.

Reuse explicit approval already given for the action.
