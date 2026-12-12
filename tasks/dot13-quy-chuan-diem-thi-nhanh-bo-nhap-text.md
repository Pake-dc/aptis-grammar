# Đợt 13 — Điều tra skip Đọc, quy chuẩn điểm thi ngắn, bỏ nhập text gửi AI

## 1. Điều tra "Grammar xong nhảy thẳng qua Nghe, mất phần Đọc"
Soát toàn bộ logic chuyển phần (`App.tsx`, `Runner.tsx`) và cả 4 bộ đề (`MOCK_CONFIGS` trong
`data.ts`): thứ tự luôn cố định Ngữ pháp → Đọc → Nghe → Viết → Nói, không có đoạn code nào tự
động bỏ qua 1 phần. Dựng kịch bản Chrome headless bấm qua toàn bộ đề "Nhanh" để xác nhận trực
tiếp: màn "Đọc · Phần 2/5 · Mục 1/1" hiện ra đúng.

**Kết luận: không phải lỗi code.** Nguyên nhân khả dĩ nhất: đề "Nhanh" (5 phút) có đúng **1 câu
Đọc duy nhất**, và mỗi lần chuyển phần đều có hộp thoại xác nhận "Đồng ý". Bấm nhanh liên tục dễ
khiến phần Đọc (1 câu) lướt qua trong chớp mắt, tạo cảm giác bị bỏ qua dù vẫn hiện ra. Đã báo lại
cho chủ dự án, chưa đổi số câu Đọc trong đề Nhanh (chờ xác nhận có đúng là đang dùng chế độ này).

## 2. Quy chuẩn điểm cho đề luyện Nhanh/Vừa/Dài
Trước đây mọi bài (kể cả đề 5-9 câu) đều quy ra 0–50 điểm/kỹ năng rồi cộng thành /200 + xếp CEFR
y như "Thi thử" đầy đủ (162 phút, 52 câu) — không hợp lý khi mẫu quá nhỏ (ví dụ 1 câu Đọc đúng
→ báo "50/50").

- Thêm `mockId` (`'5'|'30'|'60'|'full'`) xuyên suốt `ActiveSession`/`RunState`/`HistoryEntry`,
  lưu/khôi phục qua `storage.ts`, gán khi bấm chọn đề ở `startMock()`.
- `ResultView.tsx`: khi `mockId` khác `'full'` (đề Nhanh/Vừa/Dài) — **không** hiện huy hiệu CEFR,
  không hiện thang A0–C, không quy đổi 0–50/kỹ năng; thay bằng **số câu Ngữ pháp/Đọc/Nghe làm
  đúng thật** (vd "2/11") kèm dòng giải thích vì sao không xếp CEFR được. Viết/Nói vẫn giữ nguyên
  điểm AI chấm 0–50 (không bị ảnh hưởng, vì đó là AI chấm độc lập từng bài, không phải ngoại suy
  từ số câu).
- `App.tsx`: "Bậc gần nhất" ở trang chủ, hero "Xếp hạng gần nhất" và danh sách lịch sử ở tab Kết
  quả cũng bỏ qua các lượt Nhanh/Vừa/Dài khi tìm CEFR gần nhất / hiển thị huy hiệu, đổi dòng điểm
  trong danh sách lịch sử thành số câu đúng thật cho các lượt đó.
- `scoring.ts` không đổi gì (giữ nguyên `total()`/`rank()`/`lvl()` cho "Thi thử" đầy đủ và các
  trường hợp khác).

## 3. Bỏ ô nhập text ở đề Viết thật (gửi AI)
Theo yêu cầu: các đề Viết thật (Part 1–4, không gồm Thư viện Club tự luyện) không còn ô nhập
text trong web nữa — người thi đọc câu hỏi trên web rồi **gõ câu trả lời trực tiếp trong khung
chat AI** (ChatGPT/Claude/Gemini...), không gõ vào web. Web chỉ còn hiện câu hỏi + gợi ý độ dài
("1–5 từ · viết câu trả lời trực tiếp khi chat với AI, không nhập ở đây"). Không đụng tới Thư
viện Club (wc1–wc4) — đó là tính năng tự luyện riêng, có ô nhập để tự so sánh với bài mẫu, không
liên quan AI chấm.

## Kiểm tra
- `tsc`/`build`/`check_data.py` đều PASS.
- Chrome headless: chạy hết 1 lượt "Nhanh" → màn kết quả hiện "Số câu làm đúng (Ngữ pháp + Đọc +
  Nghe) 2/11", không còn CEFR/thang A0-C, từng thẻ kỹ năng hiện đúng phân số thật (không phải
  "/50"), Viết/Nói vẫn "AI chấm 35/50" bình thường.
- Chạy "Thi thử" đầy đủ tới màn kết quả: vẫn hiện "A2 · Xếp hạng CEFR · 80/200" + thang A0-C như
  cũ (không bị ảnh hưởng — xác nhận không hồi quy).
- Giả lập lịch sử có cả 1 lượt Nhanh và 1 lượt Thi thử: tab Kết quả hiện đúng "B2" (gần nhất) lấy
  từ lượt Thi thử, không bị lượt Nhanh ghi đè; danh sách bên dưới hiện đúng "7/11" cho dòng Nhanh
  và "B2 · 160/200" cho dòng Thi thử.
- Màn hình Viết Part 1 (đề thi thật): xác nhận 0 ô `input[type=text]`/`textarea` còn trong khung
  đề.
