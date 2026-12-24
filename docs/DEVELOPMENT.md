# Development Workflow

## Task Management

Tasks are tracked through GitHub Issues using the corresponding
[issue templates](../.github/ISSUE_TEMPLATE/).

| Type | Purpose |
| --- | --- |
| Bug | Correct unintended behavior. |
| Feature | Introduce or change product functionality. |
| Epic | Develop a major product capability decomposed into features and technical tasks. |
| Spike | Reduce uncertainty through research or experimentation without modifying production code. |
| Refactor | Improve implementation without changing expected behavior. |
| Chore | Maintain documentation, dependencies, configuration, or tooling. |
| Design | Design UI and user experience without implementing application code. |

### Task Statuses

| Status | Meaning |
| --- | --- |
| Backlog | Planned but not ready for implementation. |
| Ready | Requirements and expected results are defined. |
| In Progress | Work is underway. |
| Review | Changes are awaiting verification or acceptance. |
| Done | Changes are accepted and merged, where applicable. |

## Task Lifecycle

1. Analysis — identify requirements, constraints, and affected areas.
2. Planning — define the approach, scope, expected results, and checks.
3. Implementation — execute the approved plan.
4. Verification — validate results and review changes.
5. Acceptance — complete documentation updates and accept the result.

Resolve open requirements before implementation.
Return to planning when the agreed scope or solution changes materially.

## Feature Specification

Feature specifications are maintained under `docs/features/<feature>/`:

- `flow.md` — user flows, data flows, dependencies, and recovery behavior.
- `spec.feature` — expected behavior in Gherkin scenarios.

Approve new or changed behavior before implementation.
Use approved scenarios as the basis for verification.
Update specifications when behavior or dependencies change.

## Git Workflow

- Use a dedicated branch for each implementation task.
- Reference the issue in the branch name when applicable.
- Use Conventional Commits.
- Keep pull requests focused on a single task.
- Include a change summary, verification results, and known limitations.
- Merge after successful verification and acceptance.

Commit validation and pre-commit checks are enforced through
Commitlint and Lefthook.

## Verification

Run commands from the repository root.

| Change | Required verification |
| --- | --- |
| Code | `bun run check` |
| Frontend | `bun run test:frontend`, `bun run build` |
| Rust, native, SQLite | `bun run test:rust` |
| IPC contracts | `bun run specta-bindings:generate`, generated diff review |
| User workflows | Relevant Playwright tests, once available |
| Microphone, transcription, playback | Local Demo manual verification |
| UI | Verification against the Figma design |

- Add a unit regression test for each bug fix.
- Fix diagnostics introduced by the changes.
- Review the final diff.

Testing principles are defined in [ARCHITECTURE.md](./ARCHITECTURE.md).
Development commands and manual verification procedures are documented
in [README.md](../README.md).

Releases require the full automated suite and critical manual scenarios.
CI is optional.
