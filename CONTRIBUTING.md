# Contributing

Cảm ơn bạn quan tâm đến Orchestrate Suite.

## Release-mirror boundary

Repository public dự kiến là generated release mirror. Các plugin trees và projection manifests không phải authoring canon thứ hai, vì vậy không sửa trực tiếp generated behavior để bỏ qua canonical review và byte-exact projection gate.

Trước khi đề xuất thay đổi:

1. Mở issue mô tả outcome, affected component và evidence tối thiểu.
2. Không đưa raw transcript, credential, session identifier, machine-specific path hoặc dữ liệu người dùng vào issue hay pull request.
3. Giữ core `orchestrate-development` portable; Codex-specific behavior thuộc optional `orchestrate-compact-continuity`.
4. Không coi test xanh là quyền install, publish hoặc promotion.

Pull request chỉ nên thay đổi public documentation hoặc một projection đã được maintainer bind với canonical source và exact hashes. CI phải PASS và maintainer có thể yêu cầu port lại thay đổi qua canonical development repository trước khi merge.

Security findings phải đi theo [`SECURITY.md`](SECURITY.md), không qua public issue.
