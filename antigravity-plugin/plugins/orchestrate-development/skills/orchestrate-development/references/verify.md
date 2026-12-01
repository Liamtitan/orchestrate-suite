# Phase `verify`

## Objective

Create fresh evidence on the exact repository state being reported, decide whether the slice is PASS, FAIL, or INCOMPLETE, and close the task only when the full outcome has been proven.

## Execute

1. Read the slice's verification contract, additional quality lenses, active conditional contracts, review verdict for every required mode, execution envelope, and the outcome in `problem.md` when artifacts exist.
2. Identify a specific command or observation that proves each claim; never infer one validation layer from another.
3. Run the complete command on the current working tree and read all output, exit status, warnings, skips, and failure counts.
4. Reproduce the user-visible path when safe and relevant; use targeted, neighboring, and project-wide checks proportional to the actual blast radius. Create a separate evidence mapping for every additional quality lens and every active conditional contract rather than inferring them from one general check.
5. Record the exact command/action, observed result, and verdict. Do not reinterpret `FAIL` or `INCOMPLETE` as PASS.
6. Compare the full-task outcome with evidence from every completed slice, and aggregate every additional quality lens and conditional contract ever triggered before recommending `closed/verified`.
7. For `repository-continuity`, re-observe `final repository identity`, the exact base/change boundary, applicable instructions, and durable truth owners. Confirm that overlap is resolved, every `projection obligation` has fresh evidence on the canonical owner, and task-local pointers still bind. Base drift, unresolved overlap, or stale durable truth leaves contract exit evidence missing and makes the completion gate `INCOMPLETE`.
8. When `deploy/post-launch` is active, confirm that the deployed target/revision still matches the pre-deploy record, including review mode, exact `Change boundary`, and stable review/verification pointers. Then observe fresh evidence for the entire monitoring window and compare every signal with PASS and rollback/stop thresholds. An incomplete window or missing required telemetry is `INCOMPLETE`; a threshold breach is `FAIL`.
9. When conditional `plan.md` is active, verify the exact active unit against its acceptance seam and recheck plan revision/freshness against live evidence. Confirm that the plan is not a progress tracker: slice completion updates the cursor and evidence in `work.md`, not readiness, checkboxes, or command history in `plan.md`. A completed unit does not prove future units or the full outcome.
10. When an authoritative specification trace exists, verify the completed slice against its applicable requirement IDs and acceptance seams, then recheck the pinned specification identity. A missing or unresolved required spec-trace row makes the affected slice or task completion gate `INCOMPLETE`; an `implemented-here` disposition alone is never completion evidence.

## Fixed completion standard

When the slice passes and the task might close, evaluate the completion gate independently from outcome-specific acceptance criteria:

- The full-task outcome is proven and review has no blocking finding.
- Cumulative `task-close` review with an explicit change boundary passed when the task contains multiple slices or changes multiple subsystems/public boundaries.
- Integration and backward compatibility passed when the corresponding boundary changed.
- Documentation reflects current state when a public contract or user-facing behavior changed.
- Fresh testing/validation evidence appropriate to the verification contract passed; it cannot be replaced with `none`.
- Every additional quality lens triggered in any slice has appropriate fresh evidence; write `none` once only when no slice triggered an additional lens.
- Every triggered conditional contract has exit evidence. For `source-verification`, runtime behavior passed independently and no outcome- or safety-critical claim remains `UNVERIFIED`.
- For `repository-continuity`, the final repository/base identity is fresh, cross-task overlap is resolved, and every mandatory durable projection matches the canonical owner; a task artifact cannot replace durable repository evidence.
- For `prototype-evidence`, production behavior was verified independently and the prototype has disposal/isolation evidence. For `architecture-decision-record`, ADR path/status/supersedes state matches repository convention and the current decision.
- For `deploy/post-launch`, the pre-deploy review mode and `Change boundary` match the canonical contract, the exact deployed target/revision matches the candidate, the entire monitoring window completed, and every signal met its PASS threshold; do not infer health from a successful deployment command.
- Risky changes have a tested rollback path.
- Artifacts, when present, repository state, and authority match the reported claim.

If any mandatory item is missing, the completion gate is `INCOMPLETE`; the slice may pass, but the task must not close.

## Route by evidence

- PASS with remaining outcome: recommend `plan-slice` to select the next slice.
- PASS with the full-task outcome achieved and completion gate PASS: recommend that the main skill set lifecycle to `closed` with result `verified`.
- PASS with completion gate INCOMPLETE: keep lifecycle `active` or recommend `paused`, then route to the phase that owns the missing evidence.
- FAIL caused by implementation: recommend `execute-slice`.
- FAIL caused by an incorrect slice or verification contract: recommend `plan-slice`.
- FAIL because evidence invalidates the solution: recommend `decide`.
- FAIL because the problem model is wrong: recommend `understand`.
- INCOMPLETE because input, authority, or external state is missing: return a pause reason and resume condition.
- For `deploy/post-launch`, a threshold breach routes to `execute-slice` for the exact rollback action only when rollback was pre-authorized; otherwise recommend `paused` to request authority. `verify` never rolls back automatically.

## Do not

- Do not use old test output after code changes.
- Do not treat review PASS, code inspection, linter output, or an implementer report as a substitute for verification.
- Do not ignore relevant warnings, skipped tests, or command failures.
- Do not rerun indefinitely to obtain one PASS; investigate flakiness or an external cause first.
- Do not write artifacts, transition lifecycle or phase, or invoke another phase module.

## Output to the main skill

- Claim tested.
- Exact command or action.
- Complete observed result and `PASS`, `FAIL`, or `INCOMPLETE` verdict.
- Evidence for every additional quality lens, every active conditional contract, and a `PASS` or `INCOMPLETE` completion gate when the task might close.
- A completed-slice summary entry containing outcome, review verdict, verify verdict, and stable lens/conditional-evidence pointers when the slice passes.
- A short evidence pointer for the main skill to record in `work.md` when that file exists and artifact-write authority is available; otherwise use an equivalent pointer in the final response/conversation completion gate.
- Recommended next phase/lifecycle and rationale.

## Exit condition

Never report completion without fresh evidence appropriate to the outcome. Recommend closure only when every required review mode has no blocking finding, current verification passes, the execution envelope has no remaining outcome, and the completion gate passes.
