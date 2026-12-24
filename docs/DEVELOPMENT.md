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

## Task Lifecycle

Scale each stage to the task.

1. Analysis — identify requirements, constraints, and affected areas.
2. Planning — define the approach, scope, and relevant checks.
3. Implementation — carry out the planned work.
4. Verification — check the result against the task's acceptance criteria and run applicable tests and checks.
5. Completion — update documentation if needed and obtain acceptance.

Follow [Responsibilities and Approval](#responsibilities-and-approval) for approval
requirements. Separate analysis and planning documents are not required.

## Responsibilities and Approval

- The developer owns product priorities, requirements, architectural
decisions, trade-offs, and final acceptance.
- The agent analyzes tasks, proposes solutions, implements changes,
performs testing, and proposes documentation updates.
- The agent may make implementation decisions within the approved
scope and architecture.

Explicit developer approval is required for:

- Unresolved requirements.
- Changes to task scope or approved plans.
- Changes to architecture or project-wide conventions.
- Adding, removing, or replacing dependencies.
- Documentation and agent instruction changes.
- Operations that may cause data loss.

Return to planning when implementation requires a material deviation
from the approved solution.

## Testing

- Cover new business rules and significant behavior.
- Add a unit regression test for each bug fix.
- Test observable behavior rather than implementation details.
- Cover relevant failures, interruptions, and recovery scenarios.
- Keep automated tests independent of paid AI requests, physical
  audio devices, and real learning data.

No mandatory global coverage threshold is defined.

Run verification commands from the repository root.

| Change | Required verification |
| --- | --- |
| Code | `bun run check` |
| Frontend | `bun run test:frontend`, `bun run build` |
| Rust, native, SQLite | `bun run test:rust` |
| IPC contracts | `bun run specta-bindings:generate`, generated diff review |
| User workflows | Relevant Playwright tests, once available |
| Microphone, transcription, playback | Local Demo manual verification |
| UI | Verification against the Figma design |

Fix diagnostics introduced by the changes and review the final diff.

Pre-commit hooks provide automated verification through Lefthook.
Releases require the full automated suite and critical manual scenarios.
CI is optional.

## Completion

Before requesting final acceptance:

1. Verify the expected results and acceptance criteria.
2. Complete all required tests and checks.
3. Review the final diff.
4. Propose and apply approved documentation changes.
5. Report completed changes, verification results, and unresolved issues.

## Documentation

| Document | Responsibility |
| --- | --- |
| [README.md](../README.md) | Project overview, technologies, setup, and commands. |
| [PRODUCT.md](./PRODUCT.md) | Product definition, requirements, and constraints. |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Architecture and technical decisions. |
| [DEVELOPMENT.md](./DEVELOPMENT.md) | Development workflow and documentation maintenance. |
| [CODE_CONVENTIONS.md](../CODE_CONVENTIONS.md) | Shared and area-specific code conventions. |
| [AGENTS.md](../AGENTS.md) | Agent instructions. |
| features/<feature>/flow.md | Functional flows and dependencies. |
| features/<feature>/spec.feature | Behavioral specification in Gherkin. |

### Feature Documentation

Maintain feature documentation under `docs/features/<feature>/`.

`flow.md` describes relevant user flows, data flows, dependencies,
and recovery behavior.

`spec.feature` defines expected behavior as Gherkin scenarios.

Approve specifications before implementing new or changed behavior.
Use scenarios as the basis for automated and manual tests.

### Maintenance

- Maintain a single authoritative source for each decision.
- Do not duplicate code, automated rules, or other documentation.
- Update affected documentation within the corresponding task.
- Propose documentation changes and obtain approval before applying them.
- Do not change approved requirements to match incorrect implementation.
- Internal refactoring does not require feature documentation changes
  unless documented behavior or dependencies change.
