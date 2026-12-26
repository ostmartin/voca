---
name: implement-task
description: Implement an agreed Voca issue and publish a PR after developer acceptance.
---

# Implement a Voca task

Start with an explicit `$implement-task` invocation and an issue number
or URL. Use `gh` for `ostmartin/voca`. Follow `AGENTS.md` and
`docs/DEVELOPMENT.md`.

## Working records

Create `temp/analysis.md` for the issue, scope, criteria,
and requirement decisions. Use `temp/planning.md` for the plan,
approvals, progress, verification results, and next action. Include
the issue URL in both and update them as work progresses.

On resume, read both records and check the issue, branch, local diff,
commits, and PR as applicable. Continue from the first unfinished step.
Preserve records belonging to another issue. Ask again when an approval
cannot be confirmed for the current plan or diff.

## 1. Analysis

Read the issue, relevant comments, and affected project sources. Check
dependencies, existing branch or PR, and local changes. Resolve open
requirements with the developer. Continue when scope and acceptance
criteria are clear and blockers are resolved.

## 2. Planning

Write the approach, steps, and checks for each criterion. Identify
documentation updates and any manual checks the developer must perform.
Present the plan and record explicit approval before implementation.

## 3. Implementation

For repository changes, check `gh issue develop --list <issue>`.
Reuse the matching branch when resuming. Otherwise run
`gh issue develop <issue> --checkout` and use GitHub’s generated name.
Confirm the branch and preserve unrelated local changes.

Execute the plan and run focused checks. Use a regression test for bugs,
approved scenarios for features, behavior checks for refactors, and
checks of the agreed artifact for chores, research, or design. Show
documentation edits for approval before applying them.

Return affected work to Analysis for new requirements or Planning for
material changes to the plan. Ask the developer about blockers that need
a decision and continue independent approved work. Move to Verification
with the planned result complete and repository changes uncommitted.

## 4. Verification

Run applicable checks from `docs/DEVELOPMENT.md`. Follow `README.md`
for Local Demo and `AGENTS.md` for Figma. Record actual results,
including manual checks performed by the developer. Review the full
diff or deliverable and map each criterion to evidence. Fix defects
within scope and rerun affected checks.

Present the verified result. A failed or omitted mandatory check blocks
Acceptance unless the developer explicitly approves an exception.
Record the actual result and any approved exception.

## 5. Acceptance

Obtain explicit approval of the verified diff and PR publication.
Then create a Conventional Commit with the normal hooks, push it, and
open or update the PR. Include the issue reference, change summary,
verification results, and known limitations. If the diff changes after
approval, repeat affected checks and obtain approval again before pushing.

After a partial failure, inspect the commit, remote branch, and PR
before retrying. Confirm that the PR contains the approved commit,
delete this issue’s working records, and return the PR link and commit ID.
For a deliverable outside the repository, hand it over, obtain explicit
acceptance, and delete the working records.
