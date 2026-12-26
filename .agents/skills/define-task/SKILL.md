---
name: define-task
description: Define Voca tasks with the developer and publish approved GitHub Issues.
---

# Define a Voca task

Turn an idea, problem, product need, or existing issue into an agreed
set of GitHub Issues. Keep the repository read-only. End the workflow
with issue creation and verification. Implementation belongs to the
created tasks.

## 1. Gather context

- Read `AGENTS.md`, `docs/PRODUCT.md`, and `docs/DEVELOPMENT.md` from
  the repository root. Read the affected feature's `spec.feature` when
  it exists. Consult `docs/ARCHITECTURE.md` when the task affects
  boundaries, contracts, data ownership, or integrations. Inspect
  implementation only as needed to establish current behavior. Surface
  any conflict between current and expected behavior that affects the task.
- Use the machine's authenticated `gh` CLI for all GitHub Issue
  operations. If `command -v gh` fails, report that GitHub CLI is
  unavailable and give the setup steps for macOS with Homebrew:
  `brew install gh`, then `gh auth login --hostname github.com`.
  If `gh auth status --hostname github.com` reports an authentication
  problem, explain it and give the login command. Resume GitHub
  operations once the prerequisite is fixed.
- Use `gh issue list --repo ostmartin/voca` to search for related work
  and `gh issue view --repo ostmartin/voca` to read relevant issues.
  If an existing issue covers the request, show it to the developer
  and identify any remaining scope before proposing a new issue.

## 2. Agree on the task

- Resolve facts from project sources first. Ask one consequential
  question at a time, with a recommendation and its rationale.
  Explain the tradeoffs when more than one viable approach exists.
  Continue until the developer has agreed on the outcome, scope,
  and decisions that affect expected behavior or verification.
- Choose the task type using `docs/DEVELOPMENT.md`. Define a verifiable
  result. Propose a Spike with a concrete research output if an
  unresolved question requires investigation before implementation
  work can be defined.
- For an Epic, propose child issues with independently verifiable
  results. Prefer small end-to-end outcomes where practical. Identify
  which issues block others and what can proceed independently.
- Include required Gherkin scenario additions or updates in the issue
  responsible for the behavior change. Link to existing scenarios when
  they already describe the expected behavior.

## 3. Review the drafts

Read the matching templates in `.github/ISSUE_TEMPLATE/`. Draft the
complete titles and bodies in chat, using their prefixes and sections.
Show the proposed parent-child links, blockers, and implementation order
when applicable. Use the drafts as the review artifact.

Ask for explicit approval to publish the displayed issues and links
to `ostmartin/voca`. If the drafts change materially, show the revised
material and obtain approval before publishing it.

## 4. Publish and verify

- Create only approved issues with
  `gh issue create --repo ostmartin/voca --title … --body-file …`.
  Use a temporary body file outside the repository. Create the Epic
  before its children and retain each returned issue URL and number.
- Use `gh api` to attach children with GitHub sub-issues and register
  approved blockers with GitHub issue dependencies. For these API
  calls, look up the numeric REST issue `id` of the child or blocker.
  The issue number identifies the parent or blocked issue in the URL.
- Verify the created issues and their links through `gh`. If a write
  fails or its result is unclear, check GitHub before retrying so
  already-created issues are reused. Return the verified issue links
  and any approved operation still blocked, with the reason.
