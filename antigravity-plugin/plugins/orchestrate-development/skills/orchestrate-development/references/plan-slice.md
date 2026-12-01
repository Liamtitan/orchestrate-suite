# Phase `plan-slice`

## Objective

Select and describe exactly one next vertical slice that is small enough to implement within one context and complete enough to review and verify through an observable outcome.

## Slice-selection rules

1. Select the smallest outcome that creates value or reduces the greatest risk inside the execution envelope.
2. Cross every layer required to make the outcome observable; do not split database, API, UI, or tests into horizontal slices when they do not independently create complete behavior.
3. Select only a slice whose mandatory prerequisites are satisfied; record prerequisites briefly without building a dependency graph.
4. Ensure the slice can be completed within one reliable context and leaves the repository buildable and safe.
5. Do not plan future slices in detail. Retain only a short “possible follow-up work” list and select a new slice after the current slice passes `review` and `verify`.
6. Do not request renewed approval when the slice remains entirely inside the execution envelope. Return to the main skill when scope, solution, authority, a hard-to-reverse decision, or risk changes.
7. When conditional `plan.md` is active, read its header, active unit, and only the sections needed for that unit. Compare its base identity and invalidation conditions with live repository evidence before selecting a slice. If material drift exists, return `reconcile-required` before target mutation. Bind the current slice to one `Active unit`, the plan revision, and a fresh evidence pointer; do not copy the plan body into `work.md`.
8. Preserve a coherent existing work-only representation across resume. Do not create `plan.md` because evidence advanced, the cursor moved, the task would satisfy today's plan trigger, or stable and volatile facts already coexist in `work.md`. Migrate only after an explicit user request or a material WHAT decision with artifact-write authority.
9. Keep a fresh existing plan byte-identical and revision-identical when no material WHAT changed. Do not refresh prose, pointers, tables, recommendations, progress, or evidence in it. Reference plan-owned claims by stable ID or section from `work.md`; do not restate task-wide outcome, topology, dependencies, cross-unit invariants, decisions, limitations, or verification strategy there.
10. When a plan is execution-ready and fresh evidence shows either that its recommended first unit is eligible or that its existing Active unit remains eligible while `work.md` lacks a complete current-slice contract, `plan-slice` must select or retain exactly one eligible Active unit and materialize that contract in `work.md`. An existing Active unit without a current-slice contract must remain the same U-ID, must not trigger replanning or replacement, and must route through `plan-slice` until the contract exists before `execute-slice`; it must not jump directly to execution or stop at a recommendation merely because target mutation is not yet authorized. `NONE` or `not selected` is valid only when the plan is shaping, its prerequisites are not satisfied, freshness is `reconcile-required`, or a real decision or planning-artifact authority gate requires a pause. Selecting or retaining a U-ID and slice-local HOW/evidence does not duplicate plan-owned task-wide WHAT.
11. When a plan has an authoritative specification trace, read the applicable spec-trace rows for the candidate unit and recheck the pinned specification identity before selection. A missing or unresolved required spec-trace row is an unsatisfied prerequisite: do not select or execute that dependent unit, and route to `decide` for reconciliation. An independent unit may remain eligible when its own rows, dependencies, and acceptance seams are complete. Reference requirement IDs in `work.md`; do not copy the trace.
12. When the exact plan revision and base identity require a conditional plan-readiness review, require its reconciled zero-blocker `PASS` evidence before selection. If the evidence is absent, stale, or independence-required but limited, do not select an Active unit and return `review`; if it reports a material topology, dependency, invariant, boundary, acceptance-seam, or trace defect, return `decide` for a new plan revision. Store only the verdict pointer in `work.md` or conversation; do not rewrite the reviewed plan merely to record review progress.

## Required slice-contract contents

### Outcome

State an externally observable outcome, not a list of files or internal activities.

### Why this slice

Explain why this is the smallest valuable step or the best test of the current risk or assumption.

### Boundaries

State in-scope items, out-of-scope items, and satisfied prerequisites.

When the slice can make a repository instruction, ADR, runbook, generated host guidance, or context index with a freshness contract stale, record the long-lived guidance boundary that must be updated or explicitly retired, together with consumer-visible consistency evidence.

### Approach

Describe just enough implementation direction to remove ambiguity; do not write a full-project plan or a detailed checklist for every file.

When a plan is active, keep HOW inside the current slice while it preserves the selected WHAT, boundary, invariants, and acceptance seam. A material change to scope, dependency, invariant, authoritative-spec disposition, or acceptance seam returns to `decide` for a new plan revision.

### Additional quality lenses

Testing/validation is a mandatory baseline represented by the review and verify contracts, not a conditional lens listed here. List each additional quality lens the main skill activated for this slice, its exact trigger, and the evidence required in `review` or `verify`. Select only relevant lenses; do not copy an entire domain checklist into the slice contract. Write `none` when there is no additional lens.

If a new lens changes the execution envelope's scope, solution, authority, or risk level, return to the main skill for rerouting before entering `execute-slice`.

### Conditional contracts

Record every active contract separately with its trigger, details, exit evidence, and route when evidence is missing; do not create a checklist for an inactive contract. For `source-verification`, bind the implementation decision to the exact version and official-source pointer, name an independent runtime check, and define the route when the claim remains `UNVERIFIED`.

For `prototype-evidence`, the real slice may consume only the verdict, primary-evidence pointer, and validated decision; do not copy or promote prototype code. Treat missing disposal/retention evidence as an exit condition. For `architecture-decision-record`, include the ADR in the first slice that implements the decision, follow repository convention, and name the ADR path/status/supersedes evidence required by review.

For `repository-continuity`, bind `repository identity`, `base identity`, exact change boundary, durable truth owners, `overlap boundary`, `projection obligation`, `invalidation trigger`, and a stable evidence pointer. The slice may proceed only while base/overlap remains fresh; projection must be inside the same authority and have a verification seam on the canonical owner. Drift or cross-task conflict routes to `understand` or `decide`; never expand the slice implicitly.

For `deploy/post-launch`, select a deployment slice only after the exact deploy revision/artifact passes the pre-deploy review mode locked by the main skill and fresh verification. Record review mode, exact `Change boundary`, stable review/verification pointers, target environment, candidate identifier, pre-deploy baseline, monitoring window, signals, PASS thresholds, rollback/stop threshold, exact rollback action, and deploy/rollback authorities. If any item is missing, remain in `plan-slice` or `paused`; do not move production mutation into `execute-slice`.

### Review contract

State the behavior or decision to inspect, important quality risks, and scope boundaries that must not be crossed.

### Verify contract

State the public seam, verification command or action, and the observed result required for PASS.

### Stop or replan condition

State the evidence that requires returning to `plan-slice`, `decide`, or `understand`.

## Do not

- Do not create tickets, blocker graphs, milestones, or a whole-task plan.
- Do not use a file list as the outcome.
- Do not put multiple independent outcomes in one slice.
- Do not write artifacts, transition phases, or invoke another phase module.

## Output to the main skill

- A complete slice contract containing the sections above.
- When a plan is active: plan path/revision, freshness result, Active unit, and the exact plan verification seam used by this slice.
- Confirmation that the slice is inside the execution envelope, or exactly one reason to ask again.
- Recommendation to enter `execute-slice`, return to an earlier phase, or pause.

## Exit condition

Recommend `execute-slice` only when the slice has one outcome, clear boundaries, a validation baseline, additional quality lenses, every active conditional contract when applicable, review and verify contracts, a replan condition, and any required plan-readiness review passes for the exact plan revision/base. If that evidence is missing, return `review`; if the slice cannot fit in one context or contains multiple outcomes, remain in `plan-slice` and split it further.
