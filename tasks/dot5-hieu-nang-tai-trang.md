# QC Đợt 5 — Điều tra web load chậm

Vai trò: QC (Claude Code). Trạng thái: **đang điều tra, chưa kết luận chắc chắn nguyên nhân chính** —
cần người dùng xác nhận thêm 1 chi tiết (xem "Câu hỏi cần trả lời" cuối file) trước khi giao Dev sửa.

## Đã đo được gì

Đo trực tiếp vào `https://pake-dc.github.io/english-everyday-loop/` bằng `curl` (không phải trình
duyệt thật, không có cache trình duyệt):
- Lần đo đầu: `index.html` TTFB ~3.6s; file JS chính (268 KB) tải mất ~17s (~15 KB/s — rất chậm).
- Lần đo lại ngay sau đó: cùng file JS tải trong ~0.26s (~1 MB/s bình thường), header trả về
  `x-cache: MISS` ở lần đầu — tức lần đầu rơi vào edge cache miss của CDN GitHub Pages (Fastly), lần
  sau đã có cache nên nhanh bình thường.
- `cache-control: max-age=600` (CDN chỉ giữ cache 10 phút) — nếu quay lại sau hơn 10 phút rảnh tay,
  có thể gặp lại 1 lần tải chậm do cache miss, nhưng đây là giới hạn của GitHub Pages/Fastly, **không
  sửa được từ phía code app**.

→ Dữ liệu đo được đến giờ chưa cho thấy một lỗi hệ thống rõ ràng trong code; nhiều khả năng lần người
dùng thấy chậm trùng với 1 lần cache-miss ngẫu nhiên của CDN, hoặc mạng cục bộ lúc đó. Tuy nhiên vẫn có
vài điểm đáng ngờ trong code nên liệt kê để Dev xem xét phòng ngừa, kể cả khi không phải nguyên nhân
chính:

## Các điểm đáng ngờ trong code (nên xem, kể cả khi không phải nguyên nhân chính)

1. **Service worker cache mọi response (`public/sw.js`)** — mỗi request GET cùng origin, kể cả file
   audio `.m4a` (hiện ~178 MB tổng cộng trong `public/data/audio/`), sau khi tải xong đều được
   `caches.put()` lưu lại vào Cache Storage của trình duyệt (dòng 22-30). Nếu người dùng nghe nhiều bài,
   Cache Storage phình to dần theo thời gian dùng — có thể làm chậm dần các thao tác ghi cache hoặc gây
   áp lực bộ nhớ trên điện thoại cũ, dù không ảnh hưởng lần tải trang đầu tiên.
2. **Font Google tải chặn render** — `index.html` có `<link href="https://fonts.googleapis.com/...">`
   không có `rel="preconnect"` cho `fonts.googleapis.com`/`fonts.gstatic.com` — thêm 1-2 vòng round-trip
   DNS/TLS trước khi chữ hiển thị đúng font, có thể thấy "giật" nhẹ lúc mở trang trên mạng chậm.
3. **Repo git nặng (291 MB, chủ yếu do lịch sử audio cũ tích luỹ qua nhiều lần tạo lại)** — không ảnh
   hưởng người dùng cuối (GitHub Pages serve từ artifact build, không phải từ git), nhưng làm
   `git clone`/thao tác git chậm dần, và tăng dung lượng Actions build. Không khẩn cấp nhưng nên biết.

## Câu hỏi cần trả lời trước khi giao Dev sửa
Để Dev sửa đúng chỗ, cần biết cụ thể "chậm" là ở bước nào:
- (a) Mở link lần đầu trong ngày (tải trang trắng → hiện nội dung)?
- (b) Chuyển giữa các màn hình trong app (ví dụ bấm vào 1 kỹ năng, mở danh sách bài)?
- (c) Bấm nghe audio (từ lúc bấm đến lúc có tiếng)?
- (d) Khác — mô tả cụ thể hành động và thời điểm thấy chậm.

Nếu người dùng xác nhận là (b) hoặc (c), cần điều tra thêm (ví dụ xem lại cách tải JSON theo từng phần
trong `src/data.ts`, hoặc cách phát audio trong `src/audio.ts`) — chưa điều tra sâu phần này vì đang chờ
xác nhận phạm vi.

## Biện pháp phòng ngừa đã triển khai 2026-12-10

- Service worker đổi sang `aptis-shell-v3`, bỏ qua audio và request byte-range để tránh lưu hàng trăm MB audio vào Cache Storage. Khi bản mới kích hoạt, cache v2 cũ được xóa theo cơ chế `activate` hiện có.
- Thêm `preconnect` cho Google Fonts trong `index.html` để giảm thời gian thiết lập kết nối trước khi tải font.
- Đây là hai cải thiện có nguyên nhân cụ thể trong code. Chưa thể kết luận chúng giải quyết hiện tượng “load chậm” mà người dùng gặp, vì chưa biết chậm tại bước nào.
