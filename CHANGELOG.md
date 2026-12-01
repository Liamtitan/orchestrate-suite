# Changelog

Các thay đổi đáng chú ý của Orchestrate Suite public release mirror được ghi tại đây.

## Unreleased

Chưa có thay đổi sau `v0.2.1`.

## v0.2.1

- Gia cố `orchestrate-compact-continuity`: giới hạn khám phá `.orchestrate` tại ranh giới Git repository/worktree, siết grammar đường dẫn tương đối chống ký tự điều khiển/bidi/delimiter, thu hồi khóa `capsule.lock` mồ côi quá hạn an toàn và kiểm tra thời hạn hiệu lực (TTL/clock skew) của `capsule.json`.
- Mở rộng biên phân phối công khai sang mô hình **dual-host (`57` file)** bằng gói [`antigravity-plugin/`](antigravity-plugin/README.md) (`22` file thuần LF) cho Google Antigravity: chiếu byte-exact `11` file portable từ cùng lõi `orchestrate-development` (tái tạo khớp SHA-256 cây `12` file chuẩn cùng `agents/openai.yaml` bị loại trừ theo host), kèm ma trận năng lực `capability-matrix.json`, công cụ chẩn đoán chỉ đọc `projection-doctor.mjs` và cổng CI kép trong `.github/workflows/validate.yml`.
- Đồng bộ version metadata của `orchestrate-development` và `orchestrate-compact-continuity` lên `0.2.1` trong khi giữ nguyên 12-file portable workflow core.

## v0.2.0

- Chuẩn hóa release metadata của core `orchestrate-development` và companion
  `orchestrate-compact-continuity` về cùng version `0.2.0`.
- Giữ nguyên runtime behavior, stable component IDs, publisher identity và
  public distribution boundary.
- Thêm MIT license cùng public community và security metadata.
- Thêm dependency-free release validator và read-only GitHub Actions gate.
- Khóa deterministic 35-file boundary, projection integrity và privacy checks.

Đây là stable release đầu tiên của Orchestrate Suite, gồm portable workflow core
`orchestrate-development` và optional lifecycle companion
`orchestrate-compact-continuity`.

## v0.1.0-alpha.1

- Đóng gói portable six-phase core `orchestrate-development`.
- Đóng gói optional Codex companion `orchestrate-compact-continuity` phiên bản `0.1.0+codex.20260824043732`.
- Materialize source-only marketplace `orchestrate-suite` với core trước companion.
