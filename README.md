# Orchestrate Suite

Orchestrate Suite is a source-only Codex plugin distribution for carrying non-trivial software work from intent to evidence-backed completion. It combines a portable workflow control plane with an optional continuity companion for context compaction. The marketplace umbrella is `orchestrate-suite`; the stable component IDs remain `orchestrate-development` and `orchestrate-compact-continuity`, and both component manifests declare `Liamtitan` as their publisher identity.

## Architecture

The Suite has two deliberately separate components:

| Component                                                                   | Architectural role                                                                                                                                                     | Version |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| [`orchestrate-development`](plugins/orchestrate-development/)               | Portable workflow control plane. One coordinator owns scope, authority, state, review, and verification through six phases. Invoke it as `$orchestrate-development`.   | `0.2.0` |
| [`orchestrate-compact-continuity`](plugins/orchestrate-compact-continuity/) | Optional Codex lifecycle companion. It carries a bounded continuity hint across a compact event without becoming a second coordinator or a source of repository truth. | `0.2.0` |

The umbrella name identifies the distribution and [marketplace](.agents/plugins/marketplace.json); it does not replace either component ID or merge their responsibilities. The core remains host-portable. Codex-specific hook behavior stays in the companion and remains opt-in.

## Six-phase lifecycle

The core exposes one coordinated lifecycle:

| Phase           | Responsibility                                                                                     |
| --------------- | -------------------------------------------------------------------------------------------------- |
| `understand`    | Re-observe the repository, constraints, current behavior, requested delta, and measurable outcome. |
| `decide`        | Compare viable approaches and bind the smallest sufficient solution and authority envelope.        |
| `plan-slice`    | Select the next vertical slice with a review and verification contract.                            |
| `execute-slice` | Apply the authorized change and run targeted feedback on the exact boundary.                       |
| `review`        | Inspect the resulting diff, contract compliance, risk, and maintainability.                        |
| `verify`        | Produce fresh evidence on the current tree and return `PASS`, `FAIL`, or `INCOMPLETE`.             |

The detailed runtime contract is in the projected [`SKILL.md`](plugins/orchestrate-development/skills/orchestrate-development/SKILL.md) and its adjacent phase references.

## Compact-continuity event flow

The companion adds two exact hook definitions in [`hooks.json`](plugins/orchestrate-compact-continuity/hooks/hooks.json):

1. `PreCompact` matches `^(manual|auto)$` and captures a size-bounded, session- and working-directory-bound capsule for one active task.
2. Codex performs the compact operation; the companion does not initiate or emulate it.
3. `SessionStart` matches `^compact$`, revalidates the capsule binding, and emits one short `additionalContext` hint.
4. The resumed agent must re-observe live repository state before any mutation. The hint is non-authoritative and is not a replacement for Git or task artifacts.

The companion is fail-open, does not read transcripts, and does not call the network or child processes. Manual compact continuity has bounded acceptance evidence. Native automatic-compaction compatibility remains `NATIVE_AUTO_DEFERRED_COMPATIBILITY_EVIDENCE`; this repository does not claim an automatic-compaction golden result.

## Source and distribution boundary

The plugin trees in this repository are generated projections, not a second authoring canon. Runtime changes must originate in the canonical development source, pass review and byte-exact projection checks, and only then enter this mirror. The manifests in [`projections/`](projections/) bind each projected package inventory, byte count, SHA-256 values, and package-tree identity.

Installing a plugin is a separate operator action. The continuity companion additionally requires individual review and trust of its exact hook definitions. Source checkout, validator success, and public availability grant none of those runtime permissions.

## Repository layout

| Path                                                                                 | Purpose                                                  |
| ------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| [`.agents/plugins/marketplace.json`](.agents/plugins/marketplace.json)               | Marketplace identity and ordered component entries.      |
| [`plugins/orchestrate-development/`](plugins/orchestrate-development/)               | Projected workflow-control-plane plugin.                 |
| [`plugins/orchestrate-compact-continuity/`](plugins/orchestrate-compact-continuity/) | Projected compact-continuity companion.                  |
| [`projections/`](projections/)                                                       | Deterministic projection manifests for both components.  |
| [`scripts/validate-release.mjs`](scripts/validate-release.mjs)                       | Dependency-free validator for the exact public boundary. |
| [`.github/workflows/validate.yml`](.github/workflows/validate.yml)                   | Read-only continuous validation for repository changes.  |

## Validation, security, and privacy

From the repository root, run:

```console
node scripts/validate-release.mjs
```

The validator enforces the exact 35-file boundary, marketplace and manifest identities, projection hashes, descriptor bytes, and categorical privacy guards. The public tree excludes credentials, raw transcripts, session identifiers, machine-specific paths, runtime caches, trust state, and development-only evidence.

Report contribution issues according to [`CONTRIBUTING.md`](CONTRIBUTING.md). Do not disclose vulnerabilities or sensitive payloads in public issues or pull requests; follow [`SECURITY.md`](SECURITY.md). Changes are recorded in [`CHANGELOG.md`](CHANGELOG.md), and the source is provided under the [MIT License](LICENSE).

## Source availability and release status

Version `0.2.0` is publicly available as an exact 35-file source distribution. Public GitHub source availability is distinct from a production release, Git tag, GitHub Release, or promotion. No tag or GitHub Release has been created, and the current gate remains `Promotion: NOT_READY`; dogfood is still `DOGFOOD_NOT_COMPLETE`.

A separate local validation snapshot recorded the Suite core and companion installed and enabled at `0.2.0` (`LOCAL_RUNTIME_SYNCHRONIZED_0_2_0`): core `13/13` bytes matched (`CORE_RUNTIME_INSTALLED_ENABLED_BYTE_EXACT_13_OF_13`), companion `4/4` bytes matched (`COMPANION_RUNTIME_INSTALLED_ENABLED_BYTE_EXACT_4_OF_4`), and the two companion hooks were individually reviewed and trusted with the expected matchers (`COMPANION_HOOKS_REVIEWED_TRUSTED_MATCHERS_CORRECT`). The legacy standalone skill was absent (`STANDALONE_SKILL_ABSENT`). This local snapshot does not grant installation, behavioral, release, or promotion credit.
