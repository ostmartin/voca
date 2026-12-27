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

Write `temp/analysis.md` as a brief for the developer. Include the issue
URL and summarize the task context from the issue, relevant comments,
and project sources. Capture the agreed outcome, applicable business
rules and constraints, and any new findings or decisions that affect
implementation. Link to the sources for details.

Resolve open requirements and blockers with the developer. Present
the completed `temp/analysis.md` and obtain explicit confirmation
before starting Planning.

## 2. Planning

Write `temp/planning.md` as an ordered technical plan. For each step,
name what changes, where, and how to verify it. Identify affected
contracts or data owners where relevant. Present the plan and record
explicit approval before implementation.

## 3. Implementation

For repository changes, look up the linked branch with
`gh issue develop --list <issue>`. Reuse the task branch or create it with
`gh issue develop <issue> --checkout`. Preserve unrelated local changes.

Apply the approved plan and run focused checks. For IPC changes, run
`bun run specta-bindings:generate` and review the generated diff.
Return to Analysis for new requirements or Planning for material plan
changes. Escalate blockers that need a developer decision. Keep the
changes uncommitted until acceptance.

## 4. Verification

Run `bun run verify` for code changes and the planned checks for other
deliverables. Review the final result against the issue criteria.
Record a short review summary in `temp/planning.md` and present it.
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
