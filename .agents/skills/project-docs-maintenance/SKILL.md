---
name: project-docs-maintenance
description: Review session findings or audit code against project documentation and agent guidance. Use only when the user requests a review or audit or explicitly invokes this skill.
---

# Maintain project documentation and agent guidance

Use the [review protocol](references/review-protocol.md) for every user-facing message during the review. It defines the output for each stage, accepted replies, and transitions.

## Start

Start only when the user requests a review or audit or explicitly invokes this skill. Choose the scope from the request. Ask if it is unclear.

- **Session review.** Use the conversation, relevant diff, and affected documents. Check user corrections and repeated mismatches against project guidance. Review changes to feature behavior, tools, and scripts. Propose documentation or guidance edits where the review finds a gap.
- **Repository audit.** Compare documentation and instructions with code, tests, config, scripts, and CI. Check for conflicting guidance, stale paths or section links, and established practices worth documenting. Respect any narrower scope the user requests. Group recurring discrepancies and report coverage. Where applicable, offer a code patch, a documentation update, or a code-change task. Use the current evidence to explain the options when intent is unclear.

## 1. Summarize

Summarize findings using the categories in the documentation structure below. Cite the relevant rule, user decision, diff, or other evidence. Distinguish confirmed findings from open questions and mention missing context. Incorporate user corrections before moving on. Propose a new convention or pattern when the user confirms it or established examples support its scope. Treat a missed clear rule as a compliance finding. Propose a guidance edit if the rule is hard to find, ambiguous, or conflicting.

### Documentation structure

Use these category labels in the summary and changes table. Route each update by what it changes.

| Category | File | Sections |
| --- | --- | --- |
| General code conventions | `CODE_CONVENTIONS.md` | Formatting and linting, Files and names, Errors and logging, Tests, Git |
| Frontend code conventions | `src/CODE_CONVENTIONS.md` | TypeScript, Styling, Tauri, Errors and logging |
| Backend code conventions | `src-tauri/CODE_CONVENTIONS.md` | Rust, SQLite and native resources, Tauri commands |
| Agent instructions | `AGENTS.md` | Before changing code, Maintaining documentation and agent guidance |
| Feature flow | `src/features/<feature>/flow.md` | User flow, Data flow and persistence, Failure paths |
| Tooling | `README.md` | Technology stack, Project structure, Run locally, Development commands, Documentation. Build and release is reserved for a documented procedure. |
| Tooling | `AGENTS.md` | Verification, for checks required of the agent by change type |

Use the shared conventions for project-wide rules and the area conventions for language- or platform-specific rules. Put commands and setup in the README and the conditions that require checks in AGENTS.md. For audit findings resolved in code, keep the category of the discrepancy and list the affected source files as targets.

Update existing sections in place. If an update needs a new heading or document, including a reserved heading, show the proposed structure and obtain explicit user approval for it before editing. Fill the section with the approved content when creating it.

## 2. Select updates and draft

Use the protocol's changes table for selection. For a code-task resolution, use the **Code change task** output and continue the review. For patch resolutions, reread the target and draft the exact replacement or diff in chat. Include dependent edits and planned verification. For code resolutions, include documentation edits required by the same change. Resolve target choices first when they affect audience, scope, or ownership.

## 3. Apply and verify

Apply only the approved patch. Reread the target, preserve concurrent changes, and show a fresh draft for approval if they alter the approved diff. If the user already applied it, verify it and mark it done. Check the resulting diff, links, commands, and documented behavior against the evidence. Follow repository discovery and verification instructions.

Edit code only for an approved audit resolution. Git actions require a separate request.
