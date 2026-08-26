# Orchestrate compact continuity

Đây là companion plugin **tùy chọn** cho Codex, tách khỏi portable core `orchestrate-development`. Plugin không tự cài, enable, trust hoặc sửa global Codex state.

Plugin chỉ có hai command hook:

- `PreCompact` với matcher `^(manual|auto)$` đọc state tối thiểu của đúng một task active và atomic-write capsule dưới `PLUGIN_DATA`.
- `SessionStart` với matcher `^compact$` kiểm tra lại binding session/cwd rồi phát `hookSpecificOutput.additionalContext` ngắn, non-authoritative.

Input hook, workspace state và capsule đều là dữ liệu không tin cậy. Adapter giới hạn kích thước stdin/artifact, dùng schema allowlist, không đọc transcript, không gọi network/process con, không ghi secret hoặc raw path/session ID, và fail-open bằng diagnostic cố định. Context phục hồi luôn yêu cầu đọc lại repository cùng artifact live và reconcile trước mọi mutation.

Common hook metadata được allowlist tách khỏi event fields. Adapter chấp nhận field chuẩn `model` nhưng không persist field hoặc value đó; arbitrary unknown field vẫn fail-open với diagnostic cố định.

Historical host acceptance đã xác minh exact hai definitions của generation trước installed/enabled/trusted. First real lifecycle bắt lỗi `model` thiếu trong common allowlist; behavior-first regression và minimal correction đưa fresh capture → đúng một manual compact → `SessionStart(source=compact)` rehydrate trước next request về PASS. Kết quả này chỉ là adapter conformance evidence; C03, portable-core promotion và release không nằm trong acceptance đó.

Source generation hiện tại được normalize cho Codex `0.144.6`: `SessionStart` không còn khai báo field `additionalContextLimit` mà runtime này không hỗ trợ. Vì vậy adapter không còn claim custom limit `2000`; effective limit là runtime default `2500`. Generation source mới chưa được install, review hoặc trust. Mọi install và individual review/trust exact definitions vẫn là thao tác operator riêng.

Durable install source nằm tại repo-root [`.agents/plugins/marketplace.json`](../../.agents/plugins/marketplace.json) và trỏ tương đối tới package này; `.codex-local/` chỉ là disposable acceptance/runtime state, không phải marketplace authority. Việc đăng ký marketplace và trust exact hook definition vẫn là thao tác host riêng của operator theo [OpenAI Hooks documentation](https://learn.chatgpt.com/docs/hooks). Source checkout hoặc test PASS không tự cấp quyền cài, trust, promotion hay global runtime mutation.
