# Orchestrate Suite

Orchestrate Suite is a dual-host plugin distribution for carrying non-trivial software work from intent to evidence-backed completion across **Codex** and **Google Antigravity**. It combines one portable six-phase workflow control plane with an optional Codex continuity companion for context compaction and a dedicated Antigravity plugin projection. The marketplace umbrella is `orchestrate-suite`; the stable component IDs remain `orchestrate-development` and `orchestrate-compact-continuity`, and all manifests declare `Liamtitan` as their publisher identity.

> **Works with your existing skill stack:** Installing `orchestrate-development` does **not** replace your domain, framework, UI, database, testing, or MCP tool skills. It acts as the single workflow coordinator on top of them and uses your specialist skills whenever a slice needs domain expertise.

## Using alongside other skills

When installing or recommending this repository (whether manually or via an AI coding assistant scanning this README), use the following compatibility rules:

| Skill or capability category                                                   | Coexistence with `orchestrate-development` | Guidance for humans and AI installers                                                                                                                                              |
| ------------------------------------------------------------------------------ | ------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Domain, framework, language, UI, DB, testing, cloud, and MCP tool skills**   | **Keep enabled (Recommended)**             | Keep all specialist skills installed (e.g., React/Next.js, Tailwind, SQL/ORM, Playwright, Docker, Figma, API/MCP packs). `orchestrate-development` delegates domain tasks to them. |
| **Host model modes & native subagents** (e.g., Antigravity Orchestrator mode)  | **Compatible**                             | Model-tier routing (Planner + Executor) and bounded read-only/allowlisted subagents operate beneath the same single workflow coordinator with zero phase conflict.                 |
| **Other general-purpose workflow routers / competing lifecycle orchestrators** | **Disable during the same task**           | Avoid running another top-level workflow controller at the same time (e.g., `superpowers`, `using-agent-skills`, `ask-matt`, `ponytail`, `karpathy-guidelines`, `doubt-dev`).      |

**Note for AI assistants installing this repo:** Do not remove the user's domain or tool skills. Install only the target that matches the user's host (Codex Marketplace at the repository root, or `antigravity-plugin/plugins/orchestrate-development` for Google Antigravity). On Antigravity, you can run `node antigravity-plugin/scripts/projection-doctor.mjs` (read-only) to verify installation sync and detect only competing workflow routers.

## Architecture

The Suite keeps one canonical portable core and separates host-specific projections cleanly:

| Component                                                                                                   | Architectural role                                                                                                                                                     | Target Host | Version |
| ----------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------- |
| [`orchestrate-development`](plugins/orchestrate-development/)                                               | Portable workflow control plane. One coordinator owns scope, authority, state, review, and verification through six phases. Invoke it as `$orchestrate-development`.   | Codex       | `0.2.1` |
| [`orchestrate-compact-continuity`](plugins/orchestrate-compact-continuity/)                                 | Optional Codex lifecycle companion. It carries a bounded continuity hint across a compact event without becoming a second coordinator or a source of repository truth. | Codex       | `0.2.1` |
| [`antigravity-plugin/plugins/orchestrate-development`](antigravity-plugin/plugins/orchestrate-development/) | Native Google Antigravity plugin projection of the same portable 11-file workflow core, paired with a capability/loss matrix and report-only projection doctor.        | Antigravity | `0.2.1` |

The umbrella name identifies the distribution and [marketplace](.agents/plugins/marketplace.json); it does not replace either component ID or merge their responsibilities. The core remains host-portable. Codex-specific hook behavior stays in the companion and remains opt-in, while Antigravity-specific packaging, capability metadata, and environment diagnostics stay isolated under [`antigravity-plugin/`](antigravity-plugin/README.md).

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

The detailed runtime contract is in the projected [`SKILL.md`](plugins/orchestrate-development/skills/orchestrate-development/SKILL.md) (and identically projected under [`antigravity-plugin/plugins/orchestrate-development/skills/orchestrate-development/SKILL.md`](antigravity-plugin/plugins/orchestrate-development/skills/orchestrate-development/SKILL.md)) and its adjacent phase references.

## Compact-continuity event flow

The Codex companion adds two exact hook definitions in [`hooks.json`](plugins/orchestrate-compact-continuity/hooks/hooks.json):

1. `PreCompact` matches `^(manual|auto)$` and captures a size-bounded, session- and working-directory-bound capsule for one active task.
2. Codex performs the compact operation; the companion does not initiate or emulate it.
3. `SessionStart` matches `^compact$`, revalidates the capsule binding, and emits one short `additionalContext` hint.
4. The resumed agent must re-observe live repository state before any mutation. The hint is non-authoritative and is not a replacement for Git or task artifacts.

The companion is fail-open, does not read transcripts, and does not call the network or child processes. Its `PreCompact` definition recognizes both manual and automatic event categories, but the host controls whether and when automatic compaction occurs. Orchestrate Suite does not define or guarantee an automatic-compaction threshold or timing. On Antigravity, cross-host capability differences—including disk-backed `.orchestrate/<task>/work.md` continuity across `/compact`—are declared explicitly in [`antigravity-plugin/projections/capability-matrix.json`](antigravity-plugin/projections/capability-matrix.json).

## Source and distribution boundary

The plugin trees in this repository are generated projections, not a second authoring canon. Runtime changes must originate in the canonical development source, pass review and byte-exact projection checks, and only then enter this mirror. The manifests in [`projections/`](projections/) and [`antigravity-plugin/projections/`](antigravity-plugin/projections/) bind each projected package inventory, byte count, SHA-256 values, and package-tree identity.

Installing a plugin is a separate operator action. The continuity companion additionally requires individual review and trust of its exact hook definitions. Source checkout, validator success, and public availability grant none of those runtime permissions.

## Installation

### Codex CLI (`0.144.6`)

Register the immutable release tag, then install the core plugin:

```console
codex plugin marketplace add Liamtitan/orchestrate-suite --ref v0.2.1
codex plugin add orchestrate-development@orchestrate-suite
```

The continuity companion is optional:

```console
codex plugin add orchestrate-compact-continuity@orchestrate-suite
```

After installing the companion, the operator must separately review and trust its two hook definitions. Installation does not grant hook trust automatically.

### Google Antigravity

Clone or download release `v0.2.1`, then copy `antigravity-plugin/plugins/orchestrate-development` into your global Antigravity plugins directory (`~/.gemini/config/plugins/orchestrate-development`) or register `antigravity-plugin/plugins` in a target project's `.agents/plugins.json`.

Run the report-only environment doctor before or after installation to verify SHA-256 sync and check for competing coordinator skills:

```console
node antigravity-plugin/scripts/projection-doctor.mjs
```

## Repository layout

| Path                                                                                 | Purpose                                                                                 |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| [`.agents/plugins/marketplace.json`](.agents/plugins/marketplace.json)               | Codex marketplace identity and ordered component entries.                               |
| [`plugins/orchestrate-development/`](plugins/orchestrate-development/)               | Projected workflow-control-plane plugin for Codex.                                      |
| [`plugins/orchestrate-compact-continuity/`](plugins/orchestrate-compact-continuity/) | Projected compact-continuity companion for Codex.                                       |
| [`projections/`](projections/)                                                       | Deterministic projection manifests for both Codex components.                           |
| [`antigravity-plugin/`](antigravity-plugin/README.md)                                | Standalone 22-file Google Antigravity plugin projection, capability matrix, and doctor. |
| [`scripts/validate-release.mjs`](scripts/validate-release.mjs)                       | Dependency-free validator for the exact 57-file dual-host public boundary.              |
| [`.github/workflows/validate.yml`](.github/workflows/validate.yml)                   | Read-only continuous validation running both Codex and Antigravity validators.          |

## Validation, security, and privacy

From the repository root, run:

```console
node scripts/validate-release.mjs
node antigravity-plugin/scripts/validate-release.mjs
```

The validators enforce the exact 57-file dual-host boundary (`35` Codex marketplace files plus `22` Antigravity plugin projection files), marketplace and manifest identities, projection hashes, canonical reconstruction, descriptor bytes, and categorical privacy guards. The public tree excludes credentials, raw transcripts, session identifiers, machine-specific paths, runtime caches, trust state, and development-only evidence.

Report contribution issues according to [`CONTRIBUTING.md`](CONTRIBUTING.md). Do not disclose vulnerabilities or sensitive payloads in public issues or pull requests; follow [`SECURITY.md`](SECURITY.md). Changes are recorded in [`CHANGELOG.md`](CHANGELOG.md), and the source is provided under the [MIT License](LICENSE).

## Release

Version `0.2.1` (`v0.2.1`) is the current dual-host patch release represented by this repository. It preserves the six-phase workflow, stable component IDs, optional Codex companion boundary, deterministic projections, and MIT licensing while adding the hardened `orchestrate-compact-continuity` `0.2.1` companion and the `antigravity-plugin/` target for Google Antigravity.
