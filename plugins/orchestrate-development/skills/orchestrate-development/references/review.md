# Phase `review`

## Objective

Evaluate a conditional plan in `plan-readiness` mode or implementation in `slice`/`task-close` mode, keep every review read-only, and separate review from verification.

## Select the mode

- `plan-readiness`: review one newly created or materially revised conditional plan against the approved WHAT and live evidence before any unit from that revision enters `execute-slice`.
- `slice`: review the current slice implementation against the slice contract and execution envelope before slice verification.
- `task-close`: review the cumulative change set and interactions across slices. When used as a pre-deploy gate, evaluate the exact candidate against the outcome it must create; when used to close a task, evaluate the full task outcome before final verification.

The main skill is the sole authority that supplies required modes according to the conditional trigger, routing, and pre-deploy contract in `SKILL.md`; this module does not infer triggers solely from plan size or the number of completed slices. `plan-readiness` is a pre-execution verdict and is never combined with an implementation verdict. When the main skill requires both implementation modes, run `slice` first and `task-close` second within this phase; do not add a seventh phase. Re-review the complete change set rather than deriving a task-level PASS by summing individual slice verdicts.

## Prepare the review

1. Package input only as `ARTIFACT + CONTRACT`: in `plan-readiness`, the artifact is the exact plan snapshot plus its directly referenced live/spec evidence and the contract is the approved outcome/execution envelope; in `slice`, the artifact is the actual diff/repository state/evidence and the contract is the slice contract; in `task-close`, use the problem outcome, execution envelope, current slice contract, and completed-slice summary. Do not substitute author reasoning, candidate self-assessment, or session history for this context.
2. Record the exact `Change boundary`. In `plan-readiness`, bind the exact plan path, revision, and base identity plus the evidence identities used to judge it. With trustworthy Git state for implementation review, use base/head SHA and the exact path set; otherwise use an explicit working-tree snapshot/path allowlist with an appropriate hash, timestamp, or stable identifier.
3. Read additional quality lenses and repository instructions that apply inside the boundary; do not rely on the implementer's description instead of the artifact.
4. For `plan-readiness`, use an independent/fresh-context, condition-blind reviewer when available. If unavailable, perform a distinct condition-blind pass and record `INDEPENDENCE_LIMITED`; when the review contract requires full independence, return incomplete evidence rather than self-certifying PASS. For implementation review on a large task or high-risk medium task, use an independent/fresh-context reviewer when possible and otherwise record the limitation.
5. Treat external-reviewer output as evidence, not an authoritative verdict. The main skill reconciles it with the artifact/contract and classifies each finding as `contract misread`, `valid actionable`, `accepted tradeoff`, or `noise`.
6. When the change boundary can make a repository instruction, ADR, runbook, generated host guidance, or context index stale, verify that the artifact updated or explicitly retired that guidance and record a finding when consumer-visible consistency is not proven.
7. In implementation review when conditional `plan.md` is active, bind the review to the exact plan revision and active plan unit. Check the implemented delta against that unit's boundary, dependencies, invariants, and verification seam; confirm that `work.md` holds only the plan cursor and volatile evidence, while the plan contains no progress or command log. A material WHAT mismatch is a `decide` finding, not an implementation detail.

## Plan-readiness checks

In `plan-readiness`, inspect correctness and coverage rather than merely checking that headings exist or that the author wrote `execution-ready`:

- Trace every outcome-bearing unit to the selected WHAT, scope, boundary, and observable verification seam.
- Check topology, dependency direction and order, prerequisite closure, cross-unit invariants, and acceptance seams against direct repository/spec evidence. Look for missing edges and invariants as well as contradictions.
- When specification trace is active, check its identity and load-bearing allocations without inventing universal spec ceremony.
- Report only contract-relevant findings. Each blocking finding names the affected unit or cross-unit seam, direct evidence, severity, and impact. A style or prose preference, alternate decomposition that is merely equivalent, or unrequested HOW is not a finding and must not force a rewrite.
- The reviewer has no mutation authority, does not select an Active unit, does not communicate with the user, and does not claim implementation or completion.

## Two review layers

### Compliance

- Was the outcome for this review mode implemented fully? In `task-close`, inspect the cumulative outcome and cross-slice interactions.
- Do the public seam, failure behavior, and change boundary match the contract?
- Is any behavior missing, scope excessive, or assumption hidden?

### Quality

- Correctness, edge cases, error handling, and state consistency.
- Simplicity, readability, locality, and duplication.
- Architecture, coupling, compatibility, and rollback when relevant.
- Security, trust boundaries, validation, secrets, and authority.
- Performance, resource use, and regression risk when relevant.
- Accessibility, keyboard/screen-reader paths, and state conveyed by more than color when the slice has UI or direct user interaction.
- Observability, diagnosability, and operational failure paths when the slice changes a production-critical path, endpoint, worker, queue, or asynchronous flow.
- Do tests prove public behavior and catch regressions? For a bug, the regression test must traverse the `correct seam` at the real call site/public boundary. When that seam does not exist, record an architectural finding and route to `plan-slice` or `decide` instead of accepting a shallow test as proof.

Testing/validation is the baseline for every review: always assess public behavior, the regression seam, and the verification contract; never use `none` in place of this baseline.

Apply only additional quality lenses triggered by the task. For every active lens, record corresponding evidence or findings; do not add `not applicable` rows for inactive lenses. When there is no additional lens, write `none` once; silence does not imply PASS. If review discovers an important trigger missing from the slice contract, recommend `plan-slice`; if the contract is correct but implementation or lens evidence is insufficient, recommend `execute-slice`.

## Review conditional contracts

### Selective blind challenger

Call a challenger only when the finding is blocking, an exact change boundary exists, deterministic evidence checked by the main skill remains disputed with meaningful consequences, and independent fresh context is available. A blind packet contains only the problem/outcome, contract, exact boundary, source/diff, direct evidence, and adjudication question; it excludes the primary finding's verdict, rationale, severity, and proposed fix.

The challenger returns an independent finding only, has no mutation authority, does not communicate with the user, and does not select a phase. The main skill reconciles both findings against the direct artifact/evidence; do not use majority vote as a correctness oracle or construct a mandatory reviewer pipeline.

Review only active contracts. For `source-verification`, check the exact version from dependency/lock/runtime evidence, whether the official-source pointer applies to that version, and whether the implementation decision actually matches the source. Official documentation does not replace runtime evidence; an `UNVERIFIED` claim blocks progress when the outcome or safety depends on it.

For `prototype-evidence`, verify that the production change uses only the validated decision and does not copy or promote prototype code, that the real slice has its own testing/validation, and that disposal/isolation evidence matches the contract. Prototype success alone is not production proof.

For `architecture-decision-record`, verify that the trigger genuinely applies, the ADR follows repository convention, and it reflects the actual decision and repository state. Do not accept an unnecessary ADR, rewritten history, or an ADR treated as a workflow artifact.

For `deploy/post-launch`, when reviewing a pre-deploy candidate, use exactly the mode locked by the main skill and record the mode, exact `Change boundary`, candidate identifier, and stable evidence pointer. When reviewing deployment evidence after mutation, verify that the exact deploy revision/artifact and target match the reviewed/verified candidate, used authority is within the envelope, no drift exists, and the monitoring/threshold/rollback contract is specific. This phase does not perform production mutation.

## Handle findings

- Record findings in descending impact order, with file/evidence and structured remediation.
- Distinguish blocking findings from optional suggestions.
- Do not edit code during review; return findings to the main skill for routing.
- Recommend `execute-slice` when implementation is wrong but the slice remains correct.
- Recommend `plan-slice` when the slice contract is wrong, incomplete, or too large.
- Recommend `decide` when the solution is no longer suitable.
- Recommend `understand` when evidence shows the root problem was misunderstood.
- In `plan-readiness`, recommend `plan-slice` only for a zero-blocker `PASS` bound to the exact revision/base; route a material topology, dependency, invariant, boundary, acceptance-seam, or trace defect to `decide` for a new revision.

## Do not

- Do not edit code or mutate the repository; review is always read-only.
- Do not rubber-stamp implementation because a targeted test is green.
- Do not expand review into unrelated cleanup.
- Do not make a suggestion blocking unless it materially affects the outcome, safety, or maintainability.
- Do not perform an external mutation or use authority that was not granted.
- Do not edit code, write artifacts, transition phases, or invoke another phase module.

## Output to the main skill

- For every mode run: exact `Change boundary`, `PASS`, `NEEDS_CHANGES`, or independence-required `INCOMPLETE` verdict, stable evidence pointer, and remaining findings in descending impact order; when an external reviewer was used, include the main skill's reconciled classification. A `plan-readiness` result also reports the exact plan revision/base, independence status, and finding count.
- Result and evidence or finding for every active additional quality lens.
- Result and exit evidence or finding for every active conditional contract.
- Confirmation whether scope or authority was exceeded.
- Recommended next phase and evidence-based rationale.

## Exit condition

For `plan-readiness`, recommend `plan-slice` only when the exact plan revision/base has a zero-blocker `PASS` with the required independence; recommend `decide` for a material plan defect. For implementation modes, recommend `verify` only when no blocking finding remains, implementation matches the contract, and every review mode required at that point has passed. When review produces a blocking finding, return to the phase that caused it; do not both fix and self-confirm PASS in the same phase.
