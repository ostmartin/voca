# Review protocol

Session reviews and repository audits follow the same steps. Honor the requested scope and read-only limits. For a table-only request, show **Findings** and **Proposed changes** together, then stop.

## Rules for every step

- Use the exact English stage title, field labels, and question below. Replace only `<ID>` in question text. Keep item IDs stable. Write explanations in the user's language and put them in chat or a separate description field.
- Show the stage title in the form if the tool supports it verbatim, or in chat above the form. Show findings, tables, and diffs in chat. Put the question and options in the form. With text input, show the same question and end with **Reply** and the available commands. Accept equivalent replies.
- Prefer a compatible tool that waits for the answer. An immediate return from `request_user_input_async` means the form opened. Keep the turn open and wait with an input-aware tool such as `clock.sleep`, up to 60 seconds per wait. Repeat without sending another prompt. Advance only after a submitted choice or clear reply.
- Use text once if the form fails, is unavailable, cannot fit the request, or cannot stay open while waiting. If the user dismisses it without answering, go to **Review paused**. Accept a request to pause or stop at any step.

## Decision required

Ask only for the missing decision, then return to the affected step. Include the item ID where applicable.

| Decision | Question | Input |
| --- | --- | --- |
| Scope | Which scope should I review? | Exactly `Session audit`, `Repository audit`, in that order in every language and in text fallback. `Session audit` selects session review. |
| Target | Which target should I use for item <ID>? | The available targets |
| Resolution | Which resolution should I draft for item <ID>? | Applicable choices: **Draft code patch**, **Draft documentation update**, **Prepare code task**. The task choice is available in Repository audit. |
| Feedback | What should I change? | Free text |
| Unclear reply | Which option should I use? | The applicable options |

## Findings

**Output** · **Mode**, **Scope reviewed**, **Findings** by category, **Open questions and coverage limits**. If there are no actionable updates, finish with **Review closed**.

**Question** · What would you like to do with these findings?

**Input** · **Continue / Stop / Correct**. `Continue` opens **Proposed changes**. `Stop` closes the review. `Correct <feedback>` revises the findings and repeats this step. Accept free text or ask for it via **Decision required**.

## Proposed changes

**Output** · Use this table. Put dependent edits together and list all targets. Show alternatives and their impact under **Open decisions**, keyed by ID. Findings that require no edit stay in **Findings**.

| # | Category | Proposed update | Target files and sections | Evidence |
| --- | --- | --- | --- | --- |
| 1 | Frontend code conventions | Clarify constant naming | `src/CODE_CONVENTIONS.md` → TypeScript | Link to the convention and code |

**Question** · Prepare a draft for item <ID>?

**Input** · Send one request with a question per row and two choices each: **Prepare draft / Skip**. Prepare only selected items. Resolve open choices first. Route **Prepare code task** to **Code change task** and patch choices to **Draft**.

For text input, accept `Draft <IDs>`, `Draft all`, `Draft 2=code`, `Draft 2=docs`, or `Draft 2=task` when offered, `Revise plan <feedback>`, or `Reject plan`. Rejecting closes the review. When revising, reconfirm changed rows and keep unaffected selections.

## Code change task

**Output** · **Item**, **Title**, **Discrepancy and evidence** with links to the relevant code, rules, or tests, **Expected behavior**, **Acceptance criteria** with observable checks.

Deliver the task as text in chat. Keep project files and external trackers, including GitHub, untouched for this item. Mark it as prepared and continue to the next selected item or close the review.

## Draft

**Output** · **Item**, **Target**, **Change** as fenced replacement text or unified diff, **Verification**. Show one item at a time, or a separate block per item for a requested batch.

**Question** · What would you like to do with draft <ID>?

**Input** · **Apply / Skip / Revise**. `Apply <IDs>` authorizes only the latest concrete drafts shown for those items. `Skip <IDs>` moves past them. `Revise <ID> <feedback>` repeats draft approval. Accept free text or ask for it via **Decision required**. Exact wording supplied with an explicit request to apply it counts as approval.

Translate button labels in **Findings**, **Proposed changes**, and **Draft** into the user's language. Plan selection authorizes drafting only. Write files after concrete draft approval.

## Applied

**Output** · **Item**, **Files**, **Verification** with passed, failed, or unavailable checks. Continue to the next draft or **Review closed** without another reply.

## Progress

**Output** · **Stage**, **Update**. Use only for a meaningful change in status or scope.

## Blocked

**Output** · **Item or stage**, **Blocker**, **What happened**. Continue independent work where possible.

**Question** · How should I handle this blocker?

**Input** · When user action can help, offer only applicable options such as `Retry`, `Skip <IDs>`, or `Pause`.

## Review paused

**Output** · **Applied**, **Tasks prepared** if any, **Skipped**, **Pending**, **Verification or limits**. Preserve the queue, approvals, and applied edits.

**Question** · Resume the review?

**Input** · `Resume` returns to the pending step. `Stop` closes the review.

## Review closed

**Output** · **Outcome**, **Applied**, **Tasks prepared** if any, **Skipped**, **Pending**, **Verification or limits**. Include unresolved blockers and use `None` for empty lists.
