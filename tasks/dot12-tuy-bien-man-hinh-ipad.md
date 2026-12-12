# Đợt 12 — Tùy biến cho màn hình iPad bên cạnh iPhone

## Bối cảnh
Người dùng dùng thêm iPad Air 4 ngoài iPhone 15 Pro Max, giao diện đang cố định cứng theo khổ
điện thoại (`#app { max-width: 430px }`, đúng khổ iPhone 15 Pro Max — xem `CLAUDE.md`) nên trên
iPad bị kéo thành 1 cột hẹp giữa màn hình rộng, 2 bên trống rất nhiều.

## Việc đã làm
- Thêm `@media (min-width: 620px)` trong `src/styles.css`: nới `#app` từ 430px lên 680px, chỉ áp
  dụng từ 620px trở lên (iPad Air 4 portrait 820px CSS, landscape 1180px CSS) — **không đổi gì**
  ở khổ điện thoại (iPhone 15 Pro Max 430px CSS vẫn giữ nguyên như cũ).
- Không đổi font-size, không đổi bố cục lưới (2 cột kỹ năng, dropdown, nút đáp án...) — mọi thứ
  tự giãn rộng theo khung chứa mới, không cần sửa riêng từng màn hình.
- Thanh tab nổi dưới (`nav.bottom-nav`) giữ nguyên dạng dock hẹp 398px căn giữa — không nới theo,
  vì đây là thiết kế dạng nổi (floating), không bắt buộc khớp chiều rộng nội dung.

## Kiểm tra
- `tsc`/`build`/`check_data.py` đều PASS (không đổi dữ liệu/JS, chỉ CSS).
- Chụp màn hình thật qua Chrome headless (`Emulation.setDeviceMetricsOverride`) ở 2 kích thước:
  - iPhone 15 Pro Max (430×932 CSS, dpr 3): giao diện y hệt trước khi sửa.
  - iPad Air 4 (820×1180 CSS, dpr 2): cột nội dung rộng 680px, căn giữa, không bị trống quá nhiều
    hai bên; thử thêm màn Đọc Part 4 (đoạn văn dài) để xác nhận độ dài dòng chữ vẫn dễ đọc, không
    bị kéo dài quá mức.

## Còn lại
- Chưa test cảm nhận thật trên iPad Air 4 vật lý (môi trường này chỉ giả lập kích thước màn hình
  qua Chrome headless, không có thiết bị thật).
