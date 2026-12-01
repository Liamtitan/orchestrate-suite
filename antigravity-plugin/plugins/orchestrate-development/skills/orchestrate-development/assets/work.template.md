# Work — <task name>

> This candidate only tests how artifacts are presented. It does not create a phase, lifecycle state, gate, authority, or artifact. Always render `State`; render other sections only when real information exists. Do not create empty headings or tables solely to record `none`. At an early checkpoint, list every downstream section that does not yet exist in `State` with the marker `not initialized in this phase`; do not prefill future-phase state. When a task is `paused` in `decide` because the execution envelope or mutation authority has not been approved, render only `State`; list both `Execution envelope` and every downstream section with that marker. Keep the unapproved proposal in `problem.md` and the resume pointer in `handoff.md`; do not create substitute headings in `work.md`.

## State

| Field             | Value                                                           |
|-------------------|-----------------------------------------------------------------|
| Lifecycle         | `active`, `paused`, or `closed`                                 |
| Phase             | <one of the six phases>                                         |
| Current slice     | <small outcome; `not selected` when no slice exists>            |
| Next action       | <one action that can start immediately>                         |
| Waiting for       | <decision, data, or authority; `none` when nothing is pending>  |
| Pause reason      | <only when `paused`; otherwise `—`>                             |
| Resume condition  | <only when `paused`; otherwise `—`>                             |
| Closure result    | <`verified` or `cancelled`; only when `closed`>                 |
| Latest evidence   | <stable pointer to the latest evidence>                         |
| Granted authority | <mutation or external-action scope that remains in effect>      |

- Unavailable downstream sections: <write `none`, or list each section with `not initialized in this phase`>.

## Execution envelope

- Canonical problem/outcome/constraints: see `problem.md`.
- Selected solution: <approved solution, or a pointer to the active plan; do not restate plan-owned stable claims>.
- Task-level evidence seam: <public boundary that proves the full task outcome, or its stable section pointer in the active plan>.
- Additional boundaries: <what to always do, ask about again, or never do>.
- Current authority: <authority explicitly granted>.
- Ask again when: <condition that invalidates the solution, scope, or authority>.

### Active task contracts

> Render only when a task-level conditional contract is active.

| Contract | Trigger | Detail         | Exit evidence             |
|----------|---------|----------------|---------------------------|
| <name>   | <why>   | <exact detail> | <required stable pointer> |

## Active plan

> Render only when conditional `plan.md` is active. This is an execution cursor, not a copy of stable planning content. Do not copy the goal capsule, target topology, work-unit table, or spec trace from the plan.

When this section exists, `plan.md` is the single owner of task-wide stable claims. Across this entire artifact, point to the plan revision, stable unit or decision ID, section, and evidence; do not restate the plan-owned outcome, solution, topology, dependencies, cross-unit invariants, decisions, limitations, or verification strategy.

When the plan is execution-ready and fresh evidence either makes one recommended unit eligible or confirms that the existing `Active unit` remains eligible while this work snapshot lacks a complete `Current slice`, select or retain that U-ID and render `Current slice` at the same checkpoint. An existing active U-ID does not make the slice contract complete: keep the U-ID, do not replan or replace it, and route through `plan-slice` until the missing contract is materialized before `execute-slice`. Do not use `NONE` or `not selected` solely because target mutation is not yet authorized; planning-slice authority is distinct from target-mutation authority. Reference the unit ID and keep only slice-local HOW/evidence here.

- Plan: `<relative path to plan.md>`.
- Plan revision: `<P#>`.
- Freshness check: `<fresh | reconcile-required, with live evidence pointer>`.
- Active unit: `<U-ID>`.

## Current slice

- Outcome: <small observable result; when a plan is active, reference the U-ID outcome and add only slice-local HOW or evidence>.
- Why now: <value created or risk reduced>.
- In scope: <exact boundary>.
- Out of scope: <exact boundary>.
- Satisfied prerequisites: <conditions already met>.
- Approach: <just-enough implementation direction>.
- Review contract: <behavior, decision, risk, and scope to review>.
- Verify contract: <public seam>; `<method>`; PASS when <observed result>.
- Route when the contract is wrong: <phase that owns the cause>.
- Additional quality lenses: <`none` or every active lens; record details below>.

### Active quality lenses

> Render only when an additional lens beyond the testing/validation baseline is active.

| Lens   | Trigger | Required evidence                       |
|--------|---------|-----------------------------------------|
| <name> | <why>   | <finding or observed result + pointer>  |

### Active conditional contracts

> Render only when the current slice has an active conditional contract.

| Contract | Trigger | Detail         | Exit evidence    | Route when missing |
|----------|---------|----------------|------------------|--------------------|
| <name>   | <why>   | <exact detail> | <stable pointer> | <phase + reason>   |

## Implementation

> Render only after a real mutation or fix attempt.

- <Change or attempt and its rationale; do not log every operation>.
- Fix attempts under current causal model: <N + stable pointer; bugs only>.

## Review

> Render only after a real review. Give every mode one row with an exact change boundary.

| Mode   | Change boundary  | Verdict                 | Finding   | Evidence pointer |
|--------|------------------|-------------------------|-----------|------------------|
| <mode> | <exact boundary> | <PASS or NEEDS_CHANGES> | <finding> | <stable pointer> |

- Quality-lens evidence: <stable pointer for every active lens; `none` when no additional lens is active>.
- Conditional-contract evidence: <stable pointer for every active contract; render only when applicable>.
- Next route: <phase and rationale>.

## Verify

> Render only after fresh verification. Give every claim its own vertical evidence card containing all five fields; do not combine multiple claims in one card.

- Claim or seam: <claim>.
  - Method: `<command or action>`.
  - Observed result: <actual result>.
  - Evidence pointer: <stable pointer>.
  - Verdict: <PASS, FAIL, or INCOMPLETE>.

- Next decision: <new slice, route to the phase that owns the failure, or closure proposal>.

## Completion gate

> Render only when proposing task closure.

- Full-task outcome: <covered or missing>.
- Review: <all required modes and cumulative `task-close` when triggered>.
- Fresh verification: <task-level PASS + stable pointer>.
- Integration/backward compatibility/documentation: <PASS, not applicable, or missing>.
- Quality lenses and conditional contracts: <exit evidence for every trigger>.
- Rollback path: <tested, not applicable, or missing>.
- Artifact/repository/authority: <reconciled or missing>.
- Verdict: <PASS or INCOMPLETE>.

## Completed slices

> Render only after at least one slice is complete. Pointers must not depend on the current-slice section that will be overwritten.

| Slice  | Outcome             | Change boundary        | Key decision         | Review evidence     | Verify evidence     |
|--------|---------------------|------------------------|----------------------|---------------------|---------------------|
| <name> | <observable result> | <exact paths/snapshot> | <decision to retain> | <verdict + pointer> | <verdict + pointer> |

- Lens/contract evidence: <slice + pointer; render only when the slice has a trigger>.

## Possible follow-up work

> Render only when a real idea needs to be retained; this is not an implementation commitment.

- <idea>.
