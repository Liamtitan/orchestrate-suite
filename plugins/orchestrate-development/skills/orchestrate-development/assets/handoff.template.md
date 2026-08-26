# Handoff — <task name>

> This is a context-transfer snapshot, not a second source of truth. Read this file first, then reconcile it with `problem.md`, `work.md`, the repository, and live evidence before editing. Before writing, redact passwords, API keys, tokens, secrets, cookies, and PII; prefer a stable pointer to a safe source over copying raw sensitive values.

## Resume point

| Field             | Value                                                          |
|-------------------|----------------------------------------------------------------|
| Lifecycle         | <snapshot from `work.md`>                                      |
| Phase             | <snapshot from `work.md`>                                      |
| Current slice     | <snapshot from `work.md`; `not selected` when no slice exists> |
| Next action       | <one action that can start immediately>                        |
| Waiting for       | <decision, data, or authority; `none` when nothing is pending> |
| Resume condition  | <condition that must be met, or `—`>                           |
| Latest evidence   | <pointer to `work.md`, a command, diff, or output>             |
| Granted authority | <snapshot of authority that remains in effect>                 |

## Required reading

- `problem.md`: <section directly relevant to the next step>.
- `plan.md`: <active revision and unit; omit when no conditional plan exists>.
- `work.md`: <state, execution envelope, and current slice>.
- Repository: <file, diff, commit, or state to reconcile>.

## Conditional contracts

> Give every active contract its own row. If no trigger exists, replace the table with `Conditional contracts: none`.

| Contract   | Status or missing exit evidence | Stable pointer   |
|------------|---------------------------------|------------------|
| <contract> | <status or missing evidence>    | <stable pointer> |

## Unresolved items

- <Open assumption, finding, blocker, or decision.>

## Drift to reconcile

- <Difference between the handoff, artifacts, and repository; write `none` when none has been observed.>

## How to resume

1. Read repository instructions and current VCS state.
2. Read `problem.md` and `work.md`; treat them as the primary coordination sources.
3. Reconcile completion claims with the actual code, diff, and evidence.
4. Resolve all drift before editing.
5. Continue from the stated phase and next action; do not rerun a phase that still has valid evidence.
