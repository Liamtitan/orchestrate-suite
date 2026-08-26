# Orchestrate Suite

Đây là source-only public release mirror của **Orchestrate Suite**, gồm portable core plugin `orchestrate-development` và optional Codex hook companion `orchestrate-compact-continuity`. Publisher identity của cả hai component là `Liamtitan`.

Source candidate hiện ở phiên bản `v0.2.0` và có trạng thái `Promotion: NOT_READY`. Public tree này vẫn là source-only distribution boundary; riêng snapshot local validation host ngày 2026-08-27 ghi nhận core và companion Suite `0.2.0` installed/enabled đồng bộ (`LOCAL_RUNTIME_SYNCHRONIZED_0_2_0`): core khớp byte-exact `13/13` file (`CORE_RUNTIME_INSTALLED_ENABLED_BYTE_EXACT_13_OF_13`), companion khớp `4/4` file (`COMPANION_RUNTIME_INSTALLED_ENABLED_BYTE_EXACT_4_OF_4`) và đúng hai companion hooks đã review/trust với matcher chuẩn (`COMPANION_HOOKS_REVIEWED_TRUSTED_MATCHERS_CORRECT`). Companion Stage-D cũ đã disabled nhưng cache rollback còn giữ (`OLD_STAGE_D_COMPANION_DISABLED_ROLLBACK_CACHE_PRESERVED`); standalone skill cũ không còn (`STANDALONE_SKILL_ABSENT`). Local runtime sync không cấp behavioral/release/promotion credit: `DOGFOOD_NOT_COMPLETE`, `NATIVE_AUTO_DEFERRED_COMPATIBILITY_EVIDENCE`. Public GitHub source availability chỉ công khai source tree; không đồng nghĩa production release, tag hay promotion. Tag, GitHub Release và promotion cần authority riêng.

## Components

| Component | Vai trò | Phiên bản |
| --- | --- | --- |
| [`orchestrate-development`](plugins/orchestrate-development/) | Six-phase workflow core; invocation `$orchestrate-development`. | `0.2.0` |
| [`orchestrate-compact-continuity`](plugins/orchestrate-compact-continuity/) | Optional `PreCompact` + `SessionStart` continuity hints cho Codex. | `0.2.0` |

Marketplace [`orchestrate-suite`](.agents/plugins/marketplace.json) giữ core ở entry đầu và companion ở entry thứ hai. Hai projection manifests dưới [`projections/`](projections/) bind exact file inventory, byte count, SHA-256 và package-tree identity của release artifacts.

## Source boundary

Các plugin trees trong repository này là generated release mirror, không phải authoring canon thứ hai. Không sửa trực tiếp projected behavior; thay đổi runtime phải đi qua canonical development source, review và byte-exact projection gate trước khi được đưa vào mirror.

Public validator [`scripts/validate-release.mjs`](scripts/validate-release.mjs) chỉ dùng Node.js standard library. Nó kiểm exact 35-file boundary, marketplace/manifest identities, projection hashes và các categorical privacy/provenance guards mà không cần development repository.

## Trạng thái và an toàn

- Source-only validation không cấp install, dogfood, host, release hoặc promotion credit.
- Companion chỉ phát bounded non-authoritative continuity hints và luôn yêu cầu re-observe live repository trước mutation.
- Không gửi vulnerability qua public issue; xem [`SECURITY.md`](SECURITY.md).
- Quy tắc đóng góp nằm trong [`CONTRIBUTING.md`](CONTRIBUTING.md); thay đổi public nằm trong [`CHANGELOG.md`](CHANGELOG.md).

Orchestrate Suite được phát hành theo [MIT License](LICENSE).
