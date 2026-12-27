---
name: implement-task
description: Implement an agreed Voca issue and publish a PR after developer acceptance.
---

# Implement a Voca task

Start with an explicit `$implement-task` invocation and a Voca issue
number or URL. Use `gh` for `ostmartin/voca` and follow `AGENTS.md`.

Write both stage outputs as concise Markdown for developer review.
Include the issue URL in each. Preserve records for other issues.

## 1. Analysis

Write `temp/artifacts/implement-task/analysis.md` as a brief for the developer. Include the issue
URL and summarize the task context from the issue, relevant comments,
and project sources. Capture the agreed outcome, applicable business
rules and constraints, and any new findings or decisions that affect
implementation. Link to the sources for details.

Resolve open requirements and blockers with the developer. Present
the completed `temp/artifacts/implement-task/analysis.md` and obtain explicit confirmation
before starting Planning.

## 2. Planning

Write `temp/artifacts/implement-task/planning.md` as numbered, imperative instructions that
another agent can execute without reading the issue or analysis.
For each step:

- Name the exact repository-relative paths and symbols to add, edit,
  move, rename, or remove.
- State the concrete edit. For moves, name the source, destination,
  and new owner. For renames, give the old and new names. For contract
  changes, specify the new signature or data shape and name the callers
  to update.
- Name the command or test to run and the expected result.

Apply the architecture and code conventions in the edits themselves.
Keep business rules and rationale in `temp/artifacts/implement-task/analysis.md`. Refer to
specific scenarios by name when a step needs them for verification.
Replace broad instructions such as "refactor the session feature"
with edits to named files and symbols before requesting approval.

Add a `Dependency changes` section. If none are needed, write `None`.
For each proposed change, list the manifest or lockfile path, package,
exact version or feature change, and reason. Include expected
transitive lockfile changes. Obtain explicit approval for these entries
in addition to plan approval. General plan approval is insufficient.

Present the plan and record explicit approval before implementation.

## 3. Implementation

For repository changes, look up the linked branch with
`gh issue develop --list <issue>`. Reuse the task branch or create it with
`gh issue develop <issue> --checkout`. Preserve unrelated local changes.

Apply the approved steps and run their focused checks. Before making
any unapproved dependency change, including a temporary one or enabling
a feature on an existing dependency, return to Planning and obtain
explicit approval for the exact change. For IPC changes, run
`bun run specta-bindings:generate` and review the generated diff.
Return to Analysis for new requirements or Planning for material plan
changes. Escalate blockers that need a developer decision. Keep the
changes uncommitted until acceptance.

## 4. Verification

Run `bun run verify` for code changes and the planned checks for other
deliverables. Review the final result against the issue criteria.
Record a short review summary in `temp/artifacts/implement-task/planning.md` and present it.
A failed or omitted required check needs an explicit exception before
acceptance.

## 5. Acceptance

Obtain explicit approval of the verified changes and PR publication.
Then commit with the normal hooks, push, and open or update the PR.
If the approved diff changes, repeat affected checks and obtain approval
again before pushing. Confirm the PR contains the approved commit, then
delete the two stage outputs and return the PR link and commit ID.

For a deliverable outside the repository, hand it over for explicit
acceptance and delete the stage outputs once accepted.

## Resume

Use the stage outputs as references. Confirm the current state against
the issue, branch, diff, commits, and PR before continuing from the
first unfinished step. Ask again if approval cannot be confirmed.
