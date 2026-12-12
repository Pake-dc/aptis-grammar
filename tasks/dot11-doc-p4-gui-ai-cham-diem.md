# Đợt 11 — Thêm Đọc Part 4, gửi AI chấm, các điểm UX nhỏ

## Bối cảnh
Người dùng gửi 5 ảnh màn hình báo 8 điểm cần sửa. Claude code trực tiếp (Codex đang bận), tiếp
nối vai trò Dev tạm thời từ các đợt trước.

## Việc đã làm

1. **Phần 4 Đọc hiểu văn bản dài ("đang cập nhật" → có nội dung thật)**
   - Nguồn: `Source de thi/Source App/Reading - van ban dai.docx` (APTIS Matching Headings),
     51 đề trong file, 49 đề dùng được (2 đề ID 02/03 thiếu nguyên văn đoạn văn, đúng như file
     nguồn tự ghi chú — không tự bịa thay thế).
   - Thêm `PartCode 'r4'`, `ReadingP4Item` (`src/types.ts`), `PART_META`/`PART_FILE`/`titleOf`
     (`src/data.ts`), render UI dropdown theo từng đoạn văn (`QuestionBody.tsx`), `grade()` case
     (`scoring.ts`), validation (`tools/check_data.py`). Dữ liệu: `public/data/reading_p4.json`.
   - **Bug phát hiện khi test bằng Chrome headless, đã sửa trước khi deploy**: bước quy đổi JSON
     cuối (từ bản parse docx sang schema `a: number[]`) bị lỗi — **cả 49/49 đề đều có đáp án toàn
     số 0** và giải thích rỗng, dù dữ liệu đã parse đúng ở bước trung gian. Viết lại script quy đổi
     cẩn thận hơn (map chữ cái heading → index qua đúng danh sách headings của từng đề, không map
     nhầm), xác nhận lại: không còn đề nào toàn 0, không đáp án trùng lặp trong 1 đề, 0/343 đoạn
     thiếu giải thích. Test lại qua Chrome: chọn đáp án đúng/sai đều lên `ok`/`no` chính xác.

2. **Khung đề Viết/Nói gọn lại cho vừa 1 ảnh chụp màn hình** (`.examcard` trong `styles.css` +
   `QuestionBody.tsx`): giảm khoảng cách dọc giữa các câu, thu nhỏ padding/font ô nhập, ảnh đề.

3. **Ô vàng gợi ý → viết lại thành prompt gửi thẳng cho AI** (không còn là hướng dẫn cho người
   dùng nữa): "Bạn là giám khảo Aptis ESOL... Trả lời cuối cùng theo đúng định dạng: 'Điểm: XX/50'"
   — để khi AI đọc ảnh chụp là hiểu ngay yêu cầu, và trả điểm theo đúng format dễ nhập lại.

4. **Thêm ô nhập điểm AI ngay trong "Kết quả"** khi kỹ năng Viết/Nói chưa có điểm (`pend`) — trước
   đây sau khi Đợt 10 bỏ trang "Chấm Viết và Nói" riêng, không còn cách nào sửa điểm thiếu cho các
   lượt làm cũ. Thêm lại ô nhập + nút "Lưu" ngay trong từng thẻ kỹ năng ở `ResultView.tsx`, ghi
   thẳng vào `HistoryEntry.sc`/`pend`, không khôi phục trang riêng cũ.

5. **Đọc/Viết: âm thầm +2 phút vào deadline thật**, đồng hồ hiển thị vẫn trừ đúng 2 phút đó nên
   người dùng luôn thấy đúng thời lượng gốc. `sectionEndTime()` (`App.tsx`) cộng buffer vào
   `run.end`; `Runner.tsx` tách `calcRealLeft()` (dùng để tự chuyển phần) khỏi `calcLeft()` (hiển
   thị, đã trừ buffer).

6. **Sửa ô "Tổng" đồng hồ tổng bị trắng-trên-trắng không đọc được**: `.timer` thiếu `color` nên
   chữ kế thừa màu trắng của header xanh — thêm `color: var(--ink)`.

7. **Thêm popup "Cách gửi ảnh này cho AI chấm"** trong khung đề Viết/Nói: hướng dẫn ngắn cho
   ChatGPT/Claude/Gemini.

## Kiểm tra
- `npx tsc -b`, `python3 tools/check_data.py` (1608 id, `r4=49`), `npm run build` — đều PASS.
- Test chức năng bằng Chrome headless (CDP) tự dựng (không có Playwright/chụp màn hình trong môi
  trường này): Đọc P4 chọn đáp án đúng/sai lên đúng màu; khung Viết có prompt AI + nút hướng dẫn +
  khoá nút Tiếp theo tới khi nhập điểm; đồng hồ tổng đổi màu đọc được; +2 phút buffer xác nhận qua
  `localStorage` (`run.end` thật dài hơn đồng hồ hiển thị đúng 120s); nhập điểm AI cho 1 lượt làm
  cũ giả lập (pend) lưu đúng vào lịch sử và cập nhật xếp hạng ngay lập tức.

## Còn lại
- Chưa test cảm nhận thật trên điện thoại (đặc biệt độ gọn của khung chụp 1 màn hình, môi trường
  này không chụp màn hình thiết bị thật được).
