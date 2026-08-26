# Plan

> Artifact contract: `orchestrate-plan/v1`
> Readiness: `shaping | execution-ready`
> Problem: `<relative pointer to problem.md>`
> Plan revision: `<stable revision, for example P1>`
> Base identity: `<repository, branch, HEAD, tree, or another live-state identity>`
> Invalidated when: `<observable conditions that require reconciliation>`

## Goal capsule

### Outcome

<The observable end state.>

### Selected solution

<The selected WHAT, not step-by-step implementation.>

### Scope

- In: <outcome-bearing boundaries>.
- Out: <explicit exclusions>.
- Ask again before: <authority expansion or irreversible decisions>.

### Constraints and invariants

- <Constraint or cross-unit invariant>.

## Current-to-target delta

| Area | Current state | Target state | Evidence pointer |
| ---- | ------------- | ------------ | ---------------- |
| ...  | ...           | ...          | ...              |

## Target topology

### Seams

<Components, responsibilities, and boundaries that matter to the plan.>

### Dependency order

<Only meaningful ordering and dependency edges.>

### Parallel-safe boundaries

<Independent lanes, or `none`.>

## Work units

| ID  | Outcome | Boundary | Depends on | Verification seam |
| --- | ------- | -------- | ---------- | ----------------- |
| U01 | ...     | ...      | ...        | ...               |

Stable IDs exist for cross-slice reference, not progress tracking. Do not renumber them to tidy the document.

## Decisions and unknowns

| ID  | Decision or unknown | Owner | Affected units | Replan trigger |
| --- | ------------------- | ----- | -------------- | -------------- |
| D01 | ...                 | ...   | ...            | ...            |

## Spec trace (conditional)

> Omit this entire section unless an authoritative specification is bound by user/repository instruction or an existing canonical owner. A filename containing `spec` is not authority. Do not create `spec.md`.
>
> Pin the exact source identity, revision, and content hash. Use one row for every applicable requirement; allowed dispositions are `implemented-here`, `delegated`, `out-of-scope`, and `unresolved`. A disposition records allocation, not progress or proof.

| Spec identity / revision / hash | Requirement ID and statement | Disposition | Unit or owner | Acceptance seam |
| ------------------------------- | ---------------------------- | ----------- | ------------- | --------------- |
| ...                             | ...                          | ...         | ...           | ...             |

## Verification strategy

<Cross-unit proof, negative controls, and final acceptance evidence.>

## Recommended first slice

- Unit: `<U-ID>`.
- Why first: <dependency or risk rationale>.
- Stop boundary: <what this recommendation does not authorize>.

`plan-slice` must still inspect live state and create the exact current-slice contract in `work.md`. Do not add progress status, completed checkboxes, command logs, or mutable evidence to this plan.

This file is a byte-stable WHAT snapshot after creation. When no material WHAT changed, preserve its exact revision and bytes; cursor movement, fresh evidence, pointer refresh, translation, reformatting, and normalization belong in `work.md`, not here.
