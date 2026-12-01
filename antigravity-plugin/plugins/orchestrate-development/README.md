# Orchestrate Development (Antigravity Plugin)

Plugin này đóng gói quy trình điều phối phát triển phần mềm sáu pha **`orchestrate-development`** từ **Orchestrate Suite** theo chuẩn tùy biến của Google Antigravity.

## Chức năng chính

- Điều phối trọn vẹn một tác vụ phần mềm từ lúc làm rõ vấn đề đến khi có bằng chứng xác thực kết quả qua một coordinator công khai duy nhất.
- Chọn quy mô linh hoạt (`small`, `medium`, `large`) để tránh hình thức thừa cho việc nhỏ nhưng vẫn giữ chặt ranh giới quyền hạn, trạng thái nối tiếp (`.orchestrate/<task>/`), review và fresh verification cho việc phức tạp.
- Bảo toàn nguyên tắc **Rule Zero**: tự động nhường quyền cho neutral host khi tác vụ nhắm vào việc sửa đổi, kiểm toán hoặc đánh giá chính `orchestrate-development`.

## Cấu trúc bên trong plugin

| Đường dẫn                         | Mục đích                                                                         |
| --------------------------------- | -------------------------------------------------------------------------------- |
| `plugin.json`                     | Manifest chuẩn của Antigravity khai báo định danh, phiên bản và gợi ý khởi động. |
| `assets/logo.svg`                 | Biểu tượng nhận diện 6 pha điều phối hiển thị trên trang Customizations.         |
| `skills/orchestrate-development/` | Bản chiếu byte-exact 11 file portable từ `package/orchestrate-development/`.     |

## Cài đặt thủ công trên máy

Sao chép thư mục `orchestrate-development` này vào thư mục plugin toàn cục của Antigravity tại `~/.gemini/config/plugins/orchestrate-development`, hoặc đăng ký đường dẫn tương đối qua `.agents/plugins.json` trong dự án mục tiêu (không bật bên trong chính kho phát triển `orchestrate-development`).
