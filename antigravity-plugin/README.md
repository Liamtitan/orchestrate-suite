# Orchestrate Suite — Antigravity Plugin Projection

Thư mục này là **source-only projection** dành cho Google Antigravity của lõi điều phối khả chuyển **`orchestrate-development`**, tồn tại song song với nhánh phân phối Codex để bảo toàn chiến lược một nguồn chuẩn duy nhất (**single canonical source**).

## Kiến trúc ánh xạ

| Thành phần                                                    | Phạm vi kiến trúc                                                                                                                | Phiên bản |
| ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------- |
| [`orchestrate-development`](plugins/orchestrate-development/) | Lõi điều phối quy trình phát triển 6 pha khả chuyển (`understand`, `decide`, `plan-slice`, `execute-slice`, `review`, `verify`). | `0.2.1`   |

Nguồn tác giả chuẩn vẫn nằm duy nhất tại `package/orchestrate-development/` ở thư mục gốc của kho phát triển. Bản chiếu Antigravity giữ **byte-exact** toàn bộ `11` file quy trình khả chuyển (`SKILL.md`, `4` file `assets/*.template.md`, `6` file `references/*.md`) và chủ đích loại trừ duy nhất file `agents/openai.yaml` (descriptor giao diện riêng của Codex).

Manifest tại [`projections/orchestrate-development.json`](projections/orchestrate-development.json) khóa đồng thời:

- `projected_tree_sha256`: định danh cây `11` file khả chuyển nằm trong plugin Antigravity;
- `excluded_host_specific_entries`: định danh `agents/openai.yaml` bị loại trừ theo host;
- `source_tree_sha256`: định danh cây `12` file của nguồn chuẩn được tái tạo khớp tuyệt đối từ tập hợp `11 + 1`.

Song song đó, gói **`A1-lite`** bổ sung hai mảnh kiểm tra khả chuyển ngoài runtime:

- [`projections/capability-matrix.json`](projections/capability-matrix.json): bảng đối chiếu năng lực máy đọc được giữa `codex` và `antigravity` theo `5` mức (`LOSSLESS`, `ADAPTED`, `LOSSY`, `HOST_EXCLUDED`, `UNVERIFIED`) cùng danh sách chữ ký skill điều phối cạnh tranh;
- [`scripts/projection-doctor.mjs`](scripts/projection-doctor.mjs): công cụ chẩn đoán môi trường **report-only** (không sửa đổi file) giúp kiểm tra độ khớp SHA-256 của bản cài Antigravity, phát hiện bản skill trùng lắp hoặc router cạnh tranh và nhắc các điểm `LOSSY`/`UNVERIFIED`.

## Bố cục thư mục (22 file)

| Đường dẫn                                                                                                                                    | Mục đích                                                                                  |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| [`plugins/orchestrate-development/plugin.json`](plugins/orchestrate-development/plugin.json)                                                 | Manifest chuẩn của Antigravity (tuân thủ allowlist trường cấp cao nhất).                  |
| [`plugins/orchestrate-development/assets/logo.svg`](plugins/orchestrate-development/assets/logo.svg)                                         | Biểu tượng vector vuông 128x128 tương phản cao trên cả nền sáng và tối.                   |
| [`plugins/orchestrate-development/skills/orchestrate-development/`](plugins/orchestrate-development/skills/orchestrate-development/SKILL.md) | Bản chiếu 11 file quy trình chuẩn.                                                        |
| [`projections/orchestrate-development.json`](projections/orchestrate-development.json)                                                       | Manifest đối chiếu SHA-256 và byte count với canonical package.                           |
| [`projections/capability-matrix.json`](projections/capability-matrix.json)                                                                   | Ma trận năng lực và suy hao giữa Codex và Antigravity (`LOSSLESS`/`ADAPTED`/`LOSSY`/...). |
| [`scripts/projection-doctor.mjs`](scripts/projection-doctor.mjs)                                                                             | Trình chẩn đoán môi trường cài đặt và phát hiện xung đột skill ở chế độ chỉ đọc.          |
| [`scripts/validate-release.mjs`](scripts/validate-release.mjs)                                                                               | Bộ kiểm tra độc lập không phụ thuộc thư viện ngoài cho biên phân phối 22 file.            |

## Cài đặt và sử dụng trên Antigravity

Việc tạo hoặc kiểm tra thư mục phân phối này không tự động cài đặt hay kích hoạt plugin trên máy. Khi người vận hành muốn cài để dùng cho các dự án phần mềm khác trên Antigravity, có hai cách chuẩn:

1. **Cài toàn cục cho người dùng:** Sao chép thư mục `plugins/orchestrate-development` vào `~/.gemini/config/plugins/orchestrate-development` và bật/tắt trên trang Customizations của Antigravity.
2. **Đăng ký theo từng dự án mục tiêu:** Khai báo đường dẫn tới thư mục `plugins` trong `.agents/plugins.json` của dự án mục tiêu (lưu ý không gắn trực tiếp vào chính kho phát triển `orchestrate-development` để giữ nguyên ranh giới Rule Zero).

Trước hoặc sau khi cài đặt, có thể chạy trình chẩn đoán chỉ đọc:

```console
node scripts/projection-doctor.mjs
node scripts/projection-doctor.mjs --json --workspace /path/to/target-project
```

## Kiểm chứng toàn vẹn và quyền riêng tư

Chạy bộ kiểm tra độc lập:

```console
node scripts/validate-release.mjs
```

Bộ kiểm tra khóa cứng danh mục đúng `22` file thuần LF, schema `plugin.json` của Antigravity, schema `capability-matrix.json`, toàn vẹn byte/SHA-256 của 11 file skill cùng phép tái tạo cây canonical `12` file, đồng thời chặn rò rỉ đường dẫn máy cá nhân, định danh phiên và khóa bí mật.
