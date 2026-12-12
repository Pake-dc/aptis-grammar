# Dot 15 — Bỏ đếm giờ ở các bài luyện tập nhỏ trong phần Kỹ năng

## Yêu cầu
Người dùng: "các bài kiểm tra nho nhỏ ở phần kỹ năng bỏ bộ đếm thời gian nhé,
chỗ thi thử mới đếm giờ thôi".

## Thay đổi code

- `src/App.tsx` (`startSession`): trước đây mọi phiên (luyện tập nhỏ và Thi
  thử) đều gọi `sectionEndTime(firstSec, now)` để tạo deadline — khiến bài
  luyện nhỏ vẫn có đồng hồ đếm ngược và còn bị tự chuyển phần/kết thúc âm thầm
  khi hết giờ. Sửa thành chỉ tạo deadline khi `opts.mock` true (`end: opts.mock
  ? sectionEndTime(...) : 0`) — bài luyện nhỏ không giới hạn thời gian nữa,
  không chỉ ẩn đồng hồ trên giao diện mà còn bỏ hẳn cơ chế tự chuyển phần do
  hết giờ (vì `run.end === 0` thì các điều kiện `run.end && calcRealLeft() <= 0`
  trong `Runner.tsx` không bao giờ đúng).
- `src/components/Runner.tsx`: bọc khối hiển thị đồng hồ (`leftSec`/`totalLeftSec`)
  trong điều kiện `run.mock ? ... : null` để không hiện số dù lỡ có deadline.

## Kiểm tra

- `npx tsc -b`, `npm run build`, `python3 tools/check_data.py`: PASS (1608 id,
  không đổi dữ liệu).
- Test bằng Chrome headless (CDP):
  - Bài luyện nhỏ "Luyện trộn · Ngữ pháp": `document.querySelector('.timer')`
    → `null` (không có đồng hồ nào).
  - Thi thử "Nhanh" (5 phút): vẫn hiện đúng `01:00` (đồng hồ phần) và
    `Tổng 05:00` (đồng hồ tổng) như trước — không bị ảnh hưởng.

## Trạng thái
QC — đã test tự động bằng Chrome headless, PASS cả 2 trường hợp. Code trực
tiếp bởi Claude (Codex đang bận). Đã deploy.
