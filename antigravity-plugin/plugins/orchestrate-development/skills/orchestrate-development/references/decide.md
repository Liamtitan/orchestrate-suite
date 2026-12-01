# Phase `decide`

## Objective

Select the smallest solution that achieves the confirmed outcome and lock the execution envelope before implementation.

## Execute

1. Use the problem statement, evidence, assumptions, scope, and constraints supplied by the main skill.
2. When the solution is not yet determined, present two or three genuinely different options with trade-offs, risks, and a recommendation.
3. After understanding the end-to-end flow, choose the first level that can satisfy the outcome in this order: `no change → reuse in the codebase → standard library → native platform → installed dependency → minimal custom code`. Do not use this ladder to omit validation at a trust boundary, data-loss-resistant error handling, security, accessibility, compatibility, or an explicit user requirement.
4. When a `behavior-parity` record has multiple `observer/verifier` contracts marked `required authority`, bind a consistency decision across the exact field/state/acceptance of every contract. Conflicting contracts keep the phase in `decide`, prevent the execution envelope from authorizing target mutation, and prevent parity/completion claims. Do not choose authority by majority, timestamp, or baseline similarity; ask for the exact decision required to make the contracts consistent.
5. When `repository-continuity` is active, select a `canonical durable owner` for every durable claim, lock the `projection obligation`, and resolve `cross-task conflict` on the exact base/overlap boundary. If the owner, base, authority, or overlap remains inconsistent, stay in `decide`, do not open the execution envelope for target mutation, and ask for the exact required decision; do not create a project database or merge competing task state implicitly.
6. Activate `prototype-evidence` only when a consequential design/feasibility question cannot be answered adequately through sources or reasoning. Before the main skill permits mutation, lock the question, success/failure signal, branch, boundary, timebox, authority, and disposal plan. The prototype must remain throwaway, isolated, and insufficient as production proof.
7. When the selected decision triggers `architecture-decision-record`, identify the repository convention and add the ADR requirement to the execution envelope. Create the ADR in a real implementation slice, not in this phase and not as a workflow artifact.
8. When `deploy/post-launch` is active, lock the target environment, exact candidate binding, pre-deploy baseline, monitoring window, signals, PASS thresholds, rollback/stop threshold and action, and separate deploy and rollback authorities.
9. For a medium or large task, ask the user to select the solution and approve the execution envelope once.
10. For a small task whose solution, scope, and authority are explicit in the request, allow the main skill to collapse the phase without a formal follow-up question.
11. When conditional-plan eligibility is active, shape the selected WHAT into a stable plan contract: outcome, current-to-target delta, scope, topology, meaningful work units and dependencies, cross-unit invariants, verification seams, base identity, invalidation conditions, and the recommended first unit. Return `execution-ready` only when these fields are sufficient for `plan-slice`; otherwise return `shaping` and the exact unresolved decision. Do not add progress, detailed future implementation, or mutable evidence.
12. When an authoritative specification is bound, pin its identity, revision, and content hash, then build a complete requirement inventory in the plan-owned trace. Give every applicable requirement exactly one allowed disposition, a unit or delegated owner, and an acceptance seam. A missing row or field keeps the plan `shaping`. An unresolved load-bearing requirement keeps the affected WHAT or dependency `shaping` and requires an explicit decision; do not classify it silently, select a dependent unit, or treat `implemented-here` as completed work.
13. Determine whether the conditional plan-readiness review trigger in `SKILL.md` applies to a newly created or materially revised plan. When it applies, bind the exact plan revision and base identity, approved execution envelope, applicable specification identity, and direct evidence into a read-only review packet; recommend `review` before recommending `plan-slice`, and do not preselect an Active unit. Ordinary resume, cursor movement, or an unchanged plan revision does not reactivate the review.

## Required execution-envelope contents

- Agreed outcome.
- Selected solution.
- In scope, out of scope, and mandatory constraints.
- Public seam or evidence form that must be observed.
- One separate record for every active conditional contract, including its trigger and exit evidence; for a prototype, include verdict/disposal pointers; for an ADR, include the convention and decision to record.
- When `repository-continuity` is active: continuity fingerprint, canonical durable owner, overlap/conflict disposition, projection obligation, and invalidation trigger.
- Granted edit, commit, push, deploy, tracker, or other external-operation authority.
- When deployment is in scope: target environment, exact candidate binding, monitoring/threshold contract, and separate deploy/rollback authority.
- Conditions that require renewed approval: evidence invalidates the solution, scope changes, a hard-to-reverse decision appears, new authority is required, or risk exceeds the approved level.
- When a conditional plan is eligible: readiness, revision, base identity, invalidation conditions, selected WHAT, topology, stable work units/dependencies/invariants, verification seams, and recommended first unit.

## Do not

- Do not split tickets, build a blocker graph, or describe the entire implementation.
- Do not use plan readiness as progress, add completed checkboxes, or freeze HOW that can safely remain local to a slice.
- Do not use a prototype as implementation, production proof, or a shortcut around a real slice; do not silently promote prototype code.
- Do not create an ADR for every decision or rewrite historical ADRs.
- Do not ask the user to reapprove every slice inside the execution envelope.
- Do not interpret the initial request as commit, push, deploy, destructive-cleanup, or external-mutation authority unless the user explicitly granted it.
- Do not write artifacts, transition phases, or invoke another phase module.

## Output to the main skill

- Options considered and their primary trade-offs.
- Selected solution and rationale.
- Approved execution envelope, or the exact missing item required for approval.
- Risk or assumption the first slice must test.
- Every active conditional contract as a separate record, or confirmation that no trigger exists.
- Conditional plan decision: `not eligible`, `shaping`, or an `execution-ready` plan payload for the main skill to checkpoint in `plan.md`.
- Conditional plan-readiness review decision: `not triggered`, or `required` with the exact revision/base and review packet.
- Recommendation to enter `review` when plan-readiness is required, enter `plan-slice` otherwise, return to `understand`, or pause for a decision.

## Exit condition

Recommend `review` before `plan-slice` when a plan-readiness review is required for the exact plan revision and base identity. Otherwise recommend `plan-slice` only when the solution and execution envelope are clear. If evidence shows the problem statement is incorrect, recommend returning to `understand`. If the user has not made a consequential decision, remain in `decide` and return exactly one next question to the main skill.
