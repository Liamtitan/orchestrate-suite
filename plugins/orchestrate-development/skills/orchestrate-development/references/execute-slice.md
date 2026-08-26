# Phase `execute-slice`

## Objective

Implement the selected slice contract with the smallest change, preserve scope, and create an increment that can be reviewed independently.

## Prepare

1. Read repository instructions, VCS state, the execution envelope, and the complete current slice contract.
2. Identify existing user changes and files outside scope that must be preserved.
3. Confirm current authority before any commit, push, deploy, tracker mutation, or destructive operation.
4. Stop and return to the main skill when code or evidence invalidates the slice contract before editing.
5. When conditional `plan.md` is active, confirm the `work.md` cursor names the same plan revision and active unit and that its freshness check is still supported by live evidence. A HOW-only discovery may change the implementation approach inside the approved boundary. A material WHAT change to scope, dependency, invariant, specification disposition, or acceptance seam stops mutation outside the envelope and returns to `decide`.
6. When `repository-continuity` is active, re-observe the bound repository/base, applicable instructions, and overlap boundary before target mutation. If base or overlap drifted, stop before target mutation and route to `understand` or `decide`; do not rebase, merge, or change the canonical durable owner implicitly.
7. For a deployment slice, bind the target and exact deploy revision/artifact to the pre-deploy review mode, exact `Change boundary`, stable review/verification pointers, and fresh verification; stop when the candidate drifted or deploy/rollback authority is unclear.

## Execute from evidence

1. For new behavior, select the approved public seam, write one small behavior test, and observe it fail for the expected missing behavior.
2. For a bug, run the exact red-capable loop from `understand` and observe the failure before fixing the root cause. The regression test must traverse the `correct seam` at the public boundary or real call site of the bug pattern; a shallow proxy test is not proof.
3. For documentation or configuration changes without executable logic, identify an equivalent observable validation before editing.
4. Implement only what is required for the slice outcome; do not anticipate future slices.
5. Run a targeted check sufficient to show the increment is green before review.
6. Micro-refactor only while green; separate a structural refactor into another slice when it is truly required for the outcome.
7. For a bug, update `Fix attempts under current causal model` with the targeted-evidence pointer after each corrective mutation. If three cycles fail under the same causal model, stop; do not create a fourth mutation.
8. When `source-verification` is active, implement only the pattern bound to the exact version and official-source pointer in the slice contract. If source, runtime, or dependency evidence differs from the contract, stop and return to the phase that owns the decision instead of changing the pattern implicitly.
9. When `repository-continuity` is active, perform the projection obligation in the canonical durable owner only when its path and authority are in the slice contract. Keep the task artifact as a pointer; do not create a project chronology, global index, or duplicate durable state.
10. When `prototype-evidence` is active, consume only the verdict and primary-evidence pointer. Do not copy or promote prototype code; implement production behavior through the real slice's validation baseline and keep the prototype isolated or disposed as contracted.
11. When `architecture-decision-record` is active, create the ADR in the same real slice, following repository convention and the approved decision. Do not delete or rewrite history; a new decision requires a new ADR that points to and supersedes the old ADR.
12. When `deploy/post-launch` is active and the pre-deploy gate passed, perform exactly the approved production mutation. Record exact target, deploy revision/artifact, command/action, timestamp, observed result, and authority used; do not roll back automatically without separately granted rollback authority.

## Do not

- Do not perform adjacent cleanup, change style outside scope, or add unrequested flexibility.
- Do not implement multiple slices at once.
- Do not weaken tests to make implementation pass.
- Do not commit, push, create a PR, deploy, mutate a tracker, or clean up without the corresponding authority.
- Do not write artifacts, transition phases, or invoke another phase module.

## When evidence invalidates the plan

- Return to `plan-slice` when the slice boundary, size, or approach is wrong.
- Return to `decide` when the solution is no longer suitable.
- Return to `decide` when a material WHAT mismatch invalidates the active plan; do not rewrite the plan to disguise a scope or acceptance change. Keep a HOW adaptation in the current slice when the stable plan contract remains true.
- Return to `understand` when the root problem or causal model is wrong.
- After three failed fix cycles under one causal model, return to `decide` to reconsider the architecture/solution, or return a pause reason and resume condition; do not attempt a fourth cycle.
- Return a pause reason and resume condition when required input, authority, or external state is missing.

## Output to the main skill

- Implemented changes and actual file scope.
- Red/pre-change evidence and targeted green/post-change evidence.
- For a bug, the fix-attempt count under the current causal model and a stable evidence pointer for every failed cycle.
- Concern, deviation, or adjacent work intentionally left undone.
- Authority used and any external action performed.
- Separate exit evidence for every active conditional contract, including prototype disposal/isolation or ADR path/status when applicable.
- For a deployment slice, pre-deploy review mode, exact `Change boundary`, stable review/verification pointers, and exact target/revision/action/timestamp/result.
- Recommendation to enter `review` or return to the phase that owns a deviation.

## Exit condition

Recommend `review` only when implementation for exactly one slice is complete, the appropriate targeted check is green, and no unresolved scope deviation remains. Do not claim that the full task is complete in this phase.
