# Theo dõi task — Aptis Grammar

Mỗi task là 1 thư mục con trong `tasks/`, tên dạng `dotN-ten-ngan`. Trong đó chứa các file spec/ghi chú của task đó (ví dụ `SPEC.md` từ SA/BA, `QC.md` kết quả kiểm thử).

Cập nhật bảng dưới mỗi khi mở task mới hoặc đổi trạng thái. Trạng thái: `Mở` (chưa giao Dev) → `Đang làm` (Dev đang code) → `QC` (chờ/đang kiểm thử) → `Xong`.

| # | Task | Thư mục | Vai trò đang giữ | Trạng thái | Ngày mở | Ghi chú |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Mobile UI/UX & Add-to-Home-Screen + Giữ bài đang làm khi tải lại trang | [dot1-mobile-resume/SPEC.md](dot1-mobile-resume/SPEC.md) | Chờ bạn test trên iPhone thật | QC | 2026-12-08 | Dev đã code, Claude Code QC đối chiếu AC: PASS. Chờ xác nhận test thiết bị thật. |
| 2 | Vòng lặp ôn tập liên tục ở màn kết quả + touch-action:manipulation | [dot2-vong-lap-on-tap/SPEC.md](dot2-vong-lap-on-tap/SPEC.md) | Chờ bạn test trên iPhone thật | QC | 2026-12-08 | Dev đã code, Claude Code QC đối chiếu AC: PASS. Chờ xác nhận test thiết bị thật. |

## Quy ước thư mục task
- `SPEC.md`: đề bài từ SA + AC/UI-UX từ BA (gộp 1 file hoặc để SA/BA ghi thêm vào cùng file nếu cùng task).
- `QC.md`: checklist test + kết luận PASS/FAIL của QC (tạo khi Dev báo xong).
- Không xoá task cũ — đổi trạng thái thành `Xong` và để lại làm lịch sử tham khảo.
