# Task 9 — Thư viện Club (Writing.docx) + rà soát trùng đề + sửa lỗi pend s5/wc

**Trạng thái:** QC | **Ngày mở:** 2026-12-11 | **Vai trò:** Claude code trực tiếp (Codex đang bận,
theo chỉ thị chủ dự án từ task 7)

## Yêu cầu
- Nguồn mới: `../Source de thi/Source App/Writing.docx`.
- Kiểm tra 16 "đề" (`exams_writing_speaking.json`, `w1`-`w4`) có nội dung trùng với nguồn mới không;
  nếu trùng thì bỏ đề cũ, dùng nội dung mới.
- Bổ sung nội dung mới vào website.
- Kiểm tra toàn site 1 lần cuối trước khi chủ dự án coi là chính thức.

## Kết quả rà soát trùng
Dùng `difflib.SequenceMatcher` so khớp fuzzy từng `w1`-`w4` của 16 đề cũ với toàn bộ club trong nguồn
mới (cùng Part). Tỉ lệ khớp cao nhất chỉ 0.58 (ngẫu nhiên trùng cấu trúc câu), không có cặp nào trùng
nội dung thật. **Kết luận: không có trùng lặp — không xoá/thay đề cũ nào.** Tên "club" (Cooking,
Walking, Art...) là quy ước chủ đề chuẩn của APTIS, trùng tên nhưng câu hỏi khác nhau.

## Nội dung mới: "Thư viện Club"
Parse `Writing.docx` (1936 dòng, lộn 2 định dạng khác nhau ở Part 2) thành 4 phần mới, cộng vào menu
Viết (giữ nguyên w1-w4/w5 cũ):
- `wc1` — 35 club, mỗi club 1 đoạn context + 5 câu hỏi ngắn (1-5 từ) + gợi ý trả lời.
- `wc2` — 47 club×phiên bản, câu hỏi + gợi ý mở đầu + bài mẫu đầy đủ + ý chính song ngữ.
- `wc3` — 37 club, mỗi club 2-3 câu hỏi (ảnh/tình huống) + gợi ý mở đầu + bài mẫu.
- `wc4` — 50 club, mỗi club 2 email (thân mật ~50 từ + trang trọng 120-150 từ) + bài mẫu đầy đủ.

Dữ liệu: `public/data/writing_club_p{1,2,3,4}.json`. UI mới: `src/components/WritingClubPractice.tsx`
(câu hỏi + ô nhập câu trả lời + nút gợi ý mở đầu/bài mẫu ẩn/hiện, dựa đúng mẫu UI trong 3 ảnh tham
khảo đính kèm docx). Gắn vào `types.ts`/`data.ts` (PART_META, PART_FILE, titleOf)/`QuestionBody.tsx`/
`tools/check_data.py` theo đúng kiến trúc Part/Topic/Session có sẵn — không cần sửa `getTopics()`.

**Khoảng trống nguồn gốc, giữ trống không bịa** (đúng ghi chú "Rà soát" trong docx):
- Walking Club phiên bản 2 (Part 2): thiếu bài mẫu + ý chính → `status: "provisional"`.
- Art Club — câu hỏi của Miguel (Part 3): thiếu gợi ý trả lời (xác nhận qua ảnh tham khảo `image3.png`
  trong docx — nguồn gốc cũng không có) → để trống trong task đó.
- Food Club phiên bản 2 (Part 3): docx ghi rõ "ảnh nguồn đính kèm để đối chiếu, chưa chép lại thành dữ
  liệu văn bản" → **không đưa vào**, bỏ qua hoàn toàn.
- Language Club phiên bản 2 (Part 4, theo ghi chú docx): có thể lệch ngữ cảnh/mẫu — giữ nguyên như
  docx ghi, không tự sửa.

## Lỗi phát hiện thêm & đã sửa (nằm trong phạm vi "kiểm tra toàn site 1 lần cuối")
`finishRun()` trong `App.tsx` tính `pend` (phần cần chấm điểm AI) bằng điều kiện
`PART_META[t].k === 'w' || 's'` — điều kiện này vô tình gồm cả `s5` (thư viện luyện nói, có sẵn từ
trước) và `wc1`-`wc4` (mới) dù cả hai **không phải đề thi thật**, không có field `x[]`. Nếu người dùng
hoàn thành 1 session s5/wc, màn kết quả bước "chấm AI" sẽ crash (`ws.x.map is not a function`). Đây là
lỗi **tiềm ẩn từ trước** (ảnh hưởng cả s5), không phải lỗi do task này gây ra, nhưng được phát hiện và
sửa trong lần rà soát cuối này. Sửa: `pend` chỉ lấy các PartCode KHÔNG có trong `PART_FILE` (tức đề
thi thật từ `exams_writing_speaking.json`), xuất `PART_FILE` từ `data.ts` để dùng ở `App.tsx`.

## Kiểm tra đã làm
- `npx tsc -b`: PASS.
- `python3 tools/check_data.py`: PASS — `wc1=35, wc2=47, wc3=37, wc4=50` (tổng 1727 id duy nhất).
- `npm run build`: PASS, `part_counts.json` tăng từ 22 → 26 part.
- Test chức năng thật bằng Chrome headless + CDP tự viết (không có Playwright/screenshot tool trong
  môi trường này): dựng server local phát `dist/`, click qua đủ 4 part `wc1-wc4`, xác nhận render đúng
  UI (câu hỏi, ô trả lời, nút gợi ý ẩn/hiện, ý chính song ngữ) và **0 lỗi console**. Test riêng nút
  "Nộp bài" ở `wc4`: xác nhận đi thẳng màn kết quả thường (không vào bước "chấm AI"), đúng như bugfix
  mong đợi.

## Còn lại
- Chưa có người dùng thật kiểm tra UI "Thư viện Club" trên điện thoại (chỉ test tự động bằng headless
  Chrome) — chờ chủ dự án xem qua.
- 4 khoảng trống nguồn gốc nêu trên vẫn trống — cần chủ dự án bổ sung tư liệu riêng nếu muốn hoàn
  thiện (không tự bịa theo quy tắc CLAUDE.md).
