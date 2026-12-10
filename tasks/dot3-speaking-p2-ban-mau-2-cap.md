# Đặc tả Đợt 3 — Speaking Part 2: câu trả lời mẫu 2 cấp độ + các tính năng còn thiếu

Vai trò: BA/QC (Claude Code). Trạng thái: **đã triển khai khung B1/B2 có điều kiện và tự đọc câu hỏi; còn chờ nguồn nội dung B1**.
Nguồn đối chiếu: ảnh chụp web tham khảo (aptistrainer.net) tại
`../../Source de thi/speaking - mo ta bay to y kien/Ảnh màn hình 2026-12-10 lúc 14.02.53.png`
(màn hình làm câu 1/3 bài "Rạp chiếu phim", Speaking Part 2).
Dữ liệu hiện có trong app: `public/data/speaking_p2_topics.json` (16 bản ghi `s5_*`), hiển thị qua
màn `s5` trong `src/App.tsx`/`QuestionBody.tsx`.

---

## PHẦN A — Khoảng cách nội dung/tính năng so với tham khảo

### A1. Câu trả lời mẫu: hiện tại 1 bản → tham khảo có 2 bản theo cấp độ

Ảnh tham khảo cho thấy khối "Câu trả lời mẫu" có 2 tab:
- **Bản B1** — "Dễ học, câu đơn giản"
- **Bản B2 trở lên** — "Câu phong phú hơn" (đang chọn mặc định trong ảnh)

Dữ liệu hiện tại của ta (`speaking_p2_topics.json`, field `q[].sample`) **chỉ có 1 bản** (tương đương
"B2 trở lên" về độ phức tạp câu, xem ví dụ `s5_bai01_v1`, câu "Describe the picture"). Không có bản B1.

**AC-3.1** Thêm field `sampleB1` (câu trả lời mẫu bản dễ, câu đơn giản B1) song song với field `sample`
hiện tại (đổi tên thành `sampleB2` hoặc giữ `sample` = B2, thêm `sampleB1` mới — Dev/BA thống nhất khi
code để đỡ phải sửa toàn bộ chỗ gọi `sample`).

**AC-3.2** UI: khối "Câu trả lời mẫu" có 2 nút chuyển (segmented control) "Bản B1" / "Bản B2 trở lên",
mặc định chọn B2 (giữ hành vi hiện tại khi chưa có B1). Nếu một câu chưa có `sampleB1`, ẩn nút B1 hoặc
disable, không hiện trống.

**⚠️ Nguồn nội dung B1 cho 16 bản ghi hiện có:** BA **không tự bịa** câu trả lời mẫu B1 — cần nội dung
gốc. Thư mục `Source de thi/speaking - mo ta bay to y kien/` có ~60 ảnh nhưng phần lớn chỉ là ảnh chủ đề
(stock photo) dùng làm hình đề bài, **không phải** ảnh chụp thêm nội dung bản B1 cho từng câu — chỉ có
đúng 2 ảnh là ảnh UI thật (màn danh sách bài + màn câu 1/3 "Rạp chiếu phim"). Cần hỏi lại người quản lý
dự án nguồn gốc bản B1 cho từng câu (file Word/PDF gốc nào), nếu chưa có thì để trống field `sampleB1`
và ẩn nút B1 cho các câu đó.

### A2. Các tính năng trên màn hình làm câu — tham khảo có nhưng app hiện chưa có

Từ ảnh tham khảo, màn hình làm 1 câu Speaking Part 2 có các khối sau (thứ tự từ trên xuống); cột
"App hiện tại" là tình trạng tương ứng trong code đang chạy (`QuestionBody.tsx`, `s5`):

| # | Khối trong tham khảo | App hiện tại |
|---|---|---|
| 1 | Breadcrumb "Speaking" + tiêu đề "Rạp chiếu phim · Câu 1/3" | Có tương đương (tiêu đề bài + số câu) |
| 2 | Dropdown "Phiên bản 2 ▾" (chuyển bản ghi khi 1 chủ đề có 2 phiên bản) | **Chưa có** — 2 phiên bản hiện là 2 bài riêng trong danh sách chọn, không có dropdown chuyển ngay trong màn làm bài |
| 3 | "11 lượt" (số lần đã luyện câu này) | **Chưa có** bộ đếm lượt luyện riêng cho Speaking |
| 4 | "Lưu bài" (bookmark) | **Chưa có** tính năng đánh dấu/lưu bài yêu thích |
| 5 | Banner "Bôi đen 1 từ... chọn Tra từ để dịch nghĩa" (tra từ điển nhanh) | **Chưa có** — không có tính năng tra từ trong ứng dụng |
| 6 | Ảnh đề + câu hỏi "Describe this picture." | Có |
| 7 | Nút "Nghe câu hỏi" (phát audio câu hỏi) | Có (audio TTS câu hỏi, field `audio`) |
| 8 | Toggle "Tự đọc câu hỏi" (tự động phát audio khi vào câu, không cần bấm) | **Chưa có** |
| 9 | Card gợi ý mở đầu + nút "Nói thử câu này" (ghi âm thử tối đa 10s, không chấm điểm) | Có text gợi ý (`starter`), **chưa có** nút ghi âm thử |
| 10 | Khối "Câu trả lời mẫu" (ẩn/hiện, có loa phát audio mẫu) với 2 bản B1/B2 | Có nhưng chỉ 1 bản — xem A1 |

**AC-3.3** Ưu tiên triển khai theo thứ tự: (a) 2 cấp độ câu trả lời mẫu (A1) trước, vì ảnh hưởng nhiều
nhất đến giá trị học tập; (b) toggle "Tự đọc câu hỏi"; (c) các phần còn lại (dropdown phiên bản, lượt
đếm, lưu bài, tra từ, ghi âm thử) — các phần này đổi lớn về kiến trúc (cần lưu trạng thái lượt luyện,
cần quyền micro ghi âm), BA sẽ tách thành đặc tả riêng (đợt sau) nếu chủ dự án xác nhận cần làm.

---

## Việc QC cần kiểm sau khi Dev triển khai A1/A2(b)
1. Mở 1 câu Speaking Part 2 đã có `sampleB1` → thấy 2 nút B1/B2, bấm chuyển qua lại đúng nội dung.
2. Mở 1 câu **chưa có** `sampleB1` → không hiện nút B1 (hoặc disabled rõ ràng), không có ô trống.
3. Bật "Tự đọc câu hỏi" → audio câu hỏi tự phát khi vào câu mới, không phát lại khi quay lại câu cũ nếu
   đã nghe (tránh phát trùng gây khó chịu — Dev tự quyết định hành vi hợp lý, QC chỉ kiểm không bị lặp
   audio chồng nhau).
4. `python3 tools/check_data.py` và `npm run build` pass sau khi đổi schema JSON.

## Kết quả Dev 2026-12-10

- `SpeakingTopicSub.sampleB1` là trường tùy chọn. Chỉ hiện hai nút B1/B2 khi câu có nội dung B1; câu chưa có B1 tiếp tục hiện mẫu hiện tại. Không thêm mẫu B1 giả vào JSON.
- Màn luyện theo chủ đề hiển thị từng câu với nút Câu 1/2/3. Tùy chọn “Tự đọc câu hỏi khi chuyển câu” phát audio câu mới, dừng audio cũ, không tự phát lại câu đã nghe. Nếu trình duyệt chặn phát tự động, hiện hướng dẫn bấm nút nghe.
- Kiểm tra local: audio tự phát khi bật và khi chuyển câu, không phát lại khi quay về câu cũ; dùng dữ liệu thử để xác nhận nút B1 chỉ hiện khi có `sampleB1`. Build và kiểm tra dữ liệu đạt.
- **Còn thiếu:** nguồn mẫu B1 được duyệt cho các câu hiện có. Các tính năng A2(c) (phiên bản, lượt luyện, lưu bài, tra từ, ghi âm thử) vẫn chờ đặc tả riêng như phần A2 của task.
