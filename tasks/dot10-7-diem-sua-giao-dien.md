# Task 10 — 7 điểm sửa giao diện theo ảnh chụp chủ dự án gửi

**Trạng thái:** QC | **Ngày mở:** 2026-12-11 | **Vai trò:** Claude code trực tiếp (Codex đang bận)

Chủ dự án gửi 9 ảnh chụp màn hình, yêu cầu 7 thay đổi. Dưới đây từng điểm + cách làm.

## 1. Đọc Part 2 (tính liên kết văn bản): đổi sang kiểu "kéo thả"
Trước: danh sách 5 câu đã xếp sẵn thứ tự ngẫu nhiên, sửa bằng nút mũi tên ↑↓.
Sau: 5 ô trống (viền đứt nét) + khu "câu nguồn" (chip) xáo trộn bên dưới — chạm vào 1 câu trong khu
nguồn để xếp vào ô trống tiếp theo; chạm vào ô đã xếp để trả câu đó về lại khu nguồn.

Lưu ý kỹ thuật: môi trường di động không hỗ trợ tốt HTML5 drag-and-drop thật (API `draggable` không
hoạt động ổn định trên Safari iOS cảm ứng), nên chọn "chạm để xếp" (tap-to-place) thay vì kéo-thả vật
lý — vẫn đúng tinh thần ảnh tham khảo (ô trống + khu nguồn tách biệt) và chắc chắn hoạt động trên
điện thoại thật.

Dữ liệu: thêm field mới `placed?: number[]` trên `RunItem`/`StoredItem` (giữ nguyên `ord` làm thứ tự
xáo trộn của khu nguồn, không đổi). `grade()` ở `scoring.ts` ưu tiên đọc `placed`, nếu không có (dữ
liệu lịch sử cũ) thì dùng lại `ord` như trước — không ảnh hưởng điểm các lần làm bài cũ.

## 2 & 3. Màn Viết/Nói: bỏ lặp câu hỏi + nhập điểm AI ngay dưới mỗi bài
- Phát hiện đúng lỗi chủ dự án nêu: Part 1/Part 3 Viết hiện câu hỏi 2 lần (1 lần trong đoạn đề chung,
  1 lần làm nhãn in đậm cho ô trả lời). Sửa: đoạn đề chung lọc bỏ dòng nào trùng y nguyên văn bản với
  nhãn ô trả lời bên dưới.
- Thêm ô "Nhập điểm AI chấm (0–50)" ngay dưới khung "chụp màn hình gửi AI" của **mọi** bài Viết/Nói
  thật (w1-4, w5, s1-4) — không áp dụng cho Thư viện Club (wc1-4, vốn là thư viện luyện tập tự do,
  không phải đề thi).

## 4. Bỏ trang "Chấm Viết và Nói" riêng
Trang tổng hợp đề+bài làm+nút sao chép+nhập điểm cuối bài đã dư thừa vì mục 3 cho nhập điểm ngay lúc
làm bài. Xoá toàn bộ step `'ai'` của `RunState`/`ResultView` (~90 dòng). Khi nộp bài
(`finishRun` trong `App.tsx`), điểm kỹ năng Viết/Nói giờ tính bằng **trung bình** các điểm đã nhập
trực tiếp ở từng bài trong phiên; nếu còn bài chưa nhập điểm thì kỹ năng đó hiện "Chờ nhập điểm AI"
ở màn kết quả (không còn nút "Xem đề và sửa điểm AI" vì không còn trang đó).

**Điều kiện mới**: ở màn làm bài (`Runner.tsx`), nút "Tiếp theo"/"Nộp bài" bị khoá (xám, không bấm
được) cho tới khi nhập điểm AI của bài Viết/Nói thật hiện tại — tránh bỏ sót chưa chấm mà vẫn next.
Chỉ áp dụng cho w1-4/w5/s1-4, không áp dụng Thư viện Club hay các dạng trắc nghiệm khác (vốn đã
được phép bỏ trống/luyện tự do như trước).

## 5. Thêm đồng hồ đếm giờ tổng cho bài thi thử
Trước: mỗi phần (Ngữ pháp/Đọc/Nghe/Viết/Nói) có đồng hồ đếm lùi riêng theo thời lượng phần đó.
Sau: **vẫn giữ** đồng hồ phần riêng, **thêm** đồng hồ "Tổng" đếm lùi theo tổng thời lượng cả bài thi
(cộng dồn thời lượng mọi phần), không reset khi sang phần mới — hiện 2 ô đồng hồ chồng lên nhau ở góc
trên bên phải màn làm bài. Chỉ hiện khi đang làm bài thi thử (`run.mock`), không hiện ở chế độ luyện
tự do từng phần riêng lẻ (vốn chỉ có 1 phần, không cần tổng).

## 6. Màn kết quả: thu gọn "Xem lại và giải thích"
Trước: liệt kê **toàn bộ** câu đã làm (có thể hàng trăm câu Ngữ pháp/Đọc/Nghe) thành từng khối
`<details>` riêng, làm trang dài bất tận.
Sau: 1 nút "Xem lại N câu sai" (chỉ đếm câu sai, không đếm câu đúng) → mở ô xem từng câu sai 1 lúc,
có nút "Câu trước/Câu tiếp" để duyệt qua, không còn danh sách dài.

## 7. Nút giải thích cách tính điểm Aptis
Thêm nút nhỏ "ℹ️ Cách tính điểm Aptis" ở tab Kết quả, bấm vào hiện khối giải thích ngắn gọn: 4 kỹ
năng Nghe/Đọc/Viết/Nói mỗi phần 0–50, cộng tối đa 200 quy đổi CEFR theo mốc điểm thấp nhất trong 4 kỹ
năng; Ngữ pháp/Từ vựng không tính vào bậc CEFR, chỉ để luyện thêm.

## Kiểm tra đã làm
- `npx tsc -b`, `npm run build`, `python3 tools/check_data.py` đều PASS (1559 id duy nhất, không đổi
  so với trước — đây là thay đổi UI/logic, không đổi dữ liệu).
- Test chức năng bằng Chrome headless + CDP tự viết (không có Playwright/screenshot trong môi trường
  này):
  - Đọc Part 2: chạm 1 câu nguồn → 1 ô trống được điền, khu nguồn giảm 1 (5→4); chạm lại ô đã điền →
    trả về đúng trạng thái ban đầu (5/5). 0 lỗi console.
  - Viết Part 1 (đề thật, không phải Thư viện Club): xác nhận câu hỏi chỉ xuất hiện 1 lần (không còn
    lặp), nút "Nộp bài" bị khoá (`disabled: true`) trước khi nhập điểm, mở khoá (`disabled: false`)
    ngay sau khi nhập điểm vào ô mới.
  - Bài Thi thử "Nhanh": xác nhận có đúng 2 ô đồng hồ hiển thị cùng lúc (phần riêng "00:59" + tổng
    "Tổng 04:59"), 0 lỗi console.

## Còn lại
- Chưa có người dùng thật thử trên điện thoại (chỉ test tự động). Đặc biệt mục 1 (chạm để xếp câu)
  nên thử cảm giác thao tác thật trên iPhone xem có thuận tay không, vì đây là thay đổi tương tác
  lớn nhất trong 7 điểm.
- Mục 7 (giải thích cách tính điểm) viết theo đúng cấu trúc điểm trong `scoring.ts` (`CUT`, `LV`),
  không phải văn bản chính thức từ British Council — nếu chủ dự án có tài liệu chính thức khác, báo
  lại để chỉnh cho khớp.
