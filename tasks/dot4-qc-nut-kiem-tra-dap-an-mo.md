# QC Đợt 4 — Nút "Kiểm tra đáp án" chữ bị chìm so với nền

Vai trò: QC (Claude Code). Trạng thái: **Dev đã sửa, chờ QC trên thiết bị thật**.

## Bằng chứng
Ảnh chụp người dùng gửi: `/Users/admin/Desktop/Ảnh màn hình 2026-12-10 lúc 21.59.10.png`
(màn hình làm bài Nghe Part 4, câu có 2 dropdown "Chọn...", 2 nút dưới cùng "Kiểm tra đáp án" và
"Tiếp theo"). Nút "Kiểm tra đáp án" có chữ xanh nhạt trên nền xanh rất nhạt — nhìn như chữ bị chìm
vào nền, tương phản yếu so với nút "Tiếp theo" (chữ trắng/nền xanh đậm) ngay bên dưới.

## Vị trí trong code
- `src/components/Runner.tsx:154-160` — nút dùng class `className="btn alt"`.
- `src/styles.css` — `.btn.alt { background: var(--soft); color: var(--softink); box-shadow: none; }`
  với `--soft: #e8effe` và `--softink: #1d4ed8` (chế độ sáng). Về số, độ tương phản giữa 2 màu này
  (~6.8:1) đạt chuẩn AA, nhưng **nền của nút lại gần giống màu nền trang** (`--bg: #f3f5fa` so với
  `--soft: #e8effe`) nên mắt khó phân biệt ranh giới nút, và không có `box-shadow`/viền để tách nút
  khỏi nền — tổng thể nhìn "chìm", nhất là cạnh nút "Tiếp theo" tương phản mạnh ngay bên dưới.
- Class `.btn.alt` được dùng ở nhiều chỗ khác nữa (ví dụ nút "Luyện trộn ngẫu nhiên" ở `App.tsx`), nên
  sửa CSS chung sẽ ảnh hưởng toàn bộ các nút dùng class này — cần xem lại tất cả sau khi sửa.

## Đề xuất hướng sửa (Dev quyết định chi tiết)
- Thêm viền rõ cho `.btn.alt` (ví dụ `border: 1.5px solid var(--softink)` hoặc màu đậm hơn) để tách
  khỏi nền trang, hoặc tăng độ đậm màu nền (`--soft` đậm hơn một chút) mà vẫn giữ `--softink` đủ tương
  phản.
- Cân nhắc đổi `color` sang đậm hơn nữa (ví dụ `#1e40af`) nếu vẫn thấy nhạt sau khi thêm viền.

## Việc QC cần kiểm sau khi Dev sửa
1. Mở lại đúng màn hình Nghe Part 4 (hoặc bất kỳ phần có nút "Kiểm tra đáp án") ở cả chế độ sáng và tối
   (`prefers-color-scheme: dark`) — chữ rõ ràng, không bị chìm vào nền ở cả 2 chế độ.
2. Các chỗ khác dùng `.btn.alt` (ví dụ "Luyện trộn ngẫu nhiên") cũng được kiểm tra lại, không bị lỗi
   tương tự sau khi đổi CSS chung.
3. Không phá vỡ phân cấp thị giác: nút `.btn.alt` (hành động phụ) vẫn rõ ràng **kém nổi bật hơn** nút
   `.btn` chính (ví dụ "Tiếp theo") — chỉ tăng độ rõ, không biến nó thành nút chính.

## Kết quả Dev 2026-12-10

Đã thêm viền theo màu chữ cho `.btn.alt` trong `src/styles.css`, giữ màu nền và phân cấp với nút chính. Kiểm tra local trên Chromium ở giao diện sáng và tối: viền hiện, nút chính vẫn nổi bật hơn. `npm run build` đạt.
