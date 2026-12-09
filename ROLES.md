> **Đã lỗi thời (2026-12-09):** phần phân vai SA/BA/Dev chung cho mọi dự án nay
> nằm ở `../AI_VIBE_CODE_STANDARD.md` (dùng bản đó). File này giữ lại để tham
> khảo lịch sử; mô tả kiến trúc "HTML/JS thuần, khóa `aptis-g`" bên dưới **không
> còn đúng** — xem `CLAUDE.md` và `../HANDOFF.md` cho kiến trúc Vite/React hiện tại.

# Phân vai & Mẫu chia lệnh dự án Aptis Grammar

Tài liệu này quy định vai trò và các mẫu câu lệnh để điều phối 3 AI trong dự án **Aptis Grammar** (ưu tiên chạy đơn giản trên máy tính và làm bài mượt trên **iPhone 15 Pro Max** theo chuẩn Aptis).

## 1. Bảng phân vai (RACI)

| Vai trò | AI phụ trách | Phạm vi công việc |
| :--- | :--- | :--- |
| **SA (Solution Architect)** | **Gemini** | Kiến trúc tổng thể (HTML/CSS/JS thuần, Python chuẩn, không build, không CDN), schema `questions.js` & `localStorage` (`aptis-g`), chuẩn kỹ thuật iOS Safari / iPhone 15 Pro Max, chia task kỹ thuật, review diff của Dev và nghiệm thu cuối. |
| **BA / QC / UI-UX Design** | **Claude Code** | - **BA**: Đặc tả nghiệp vụ chuẩn Aptis, viết Acceptance Criteria (AC) cho từng hạng mục trong `SPEC.md`, rà soát nội dung/đánh `flag: true` khi nghi ngờ (không tự đổi đáp án).<br>- **UI/UX**: Thiết kế luồng màn hình và spec giao diện mobile-first cho iPhone 15 Pro Max (`430×932`, safe-area, vùng chạm `≥ 44px`, Dark Mode).<br>- **QC**: Viết checklist test, kiểm thử theo AC trên viewport mobile, chạy `python tools/check_data.py`. |
| **Dev (Developer)** | **Codex** | Viết và sửa code trong `public/index.html`, `public/questions.js`, `server.py`, `start.sh` theo spec của SA và thiết kế của BA/UI-UX. Bảo toàn `id` câu hỏi và khóa `aptis-g`; chạy `python tools/check_data.py` sau mọi lần sửa dữ liệu. |

## 2. Nguyên tắc bất biến
- Đọc `README.md` và `SPEC.md` trước khi sửa.
- Giữ đơn giản: HTML/CSS/JS thuần, máy chủ Python chuẩn, không build, không CDN.
- Ưu tiên màn hình điện thoại (iPhone 15 Pro Max), giao diện tiếng Việt.
- Không đổi `id` câu hỏi hay khóa `localStorage` `aptis-g`.
- Máy chủ chỉ phục vụ thư mục `public/`.
- Sửa dữ liệu xong bắt buộc chạy `python tools/check_data.py`.
- Không tự đổi đáp án; nghi ngờ thì đánh `flag: true` và báo người dùng.

---

## 3. Các mẫu câu chia lệnh (Copy-Paste)

### A. Lệnh cho SA (Gemini) — Mở task & Chốt kiến trúc
```text
[Vai trò: SA - Gemini]
Đọc README.md, SPEC.md, ROLES.md và hiện trạng mã nguồn.
Mục tiêu lần này: <tên tính năng / hạng mục>.
Hãy:
1. Chốt phạm vi kỹ thuật, tác động tới public/index.html, public/questions.js, server.py và localStorage (aptis-g).
2. Liệt kê các ràng buộc kỹ thuật (đặc biệt cho iPhone 15 Pro Max / iOS Safari).
3. Xuất ra đề bài ngắn gọn để giao cho BA/UI-UX (Claude Code) viết AC và thiết kế.
```

### B. Lệnh cho BA / UI-UX (Claude Code) — Viết AC & Thiết kế Mobile
```text
[Vai trò: BA / UI-UX Design - Claude Code]
Đọc README.md, SPEC.md, ROLES.md và định hướng từ SA cho task: <tên tính năng>.
Hãy thực hiện phần việc BA & UI/UX (chưa cần sửa code):
1. BA: Viết Acceptance Criteria (AC) chi tiết theo chuẩn thi Aptis và ràng buộc tiếng Việt.
2. UI/UX: Đặc tả bố cục, trạng thái màn hình, kích thước chữ/nút bấm (≥ 44px), safe-area và trải nghiệm 1 tay trên iPhone 15 Pro Max (430×932, iOS Safari).
3. Xuất ra spec rõ ràng để Dev (Codex) triển khai được ngay không cần đoán.
```

### C. Lệnh cho Dev (Codex) — Triển khai Code / Dữ liệu
```text
[Vai trò: Dev - Codex]
Đọc AGENTS.md, SPEC.md, ROLES.md và triển khai đúng theo:
- Kiến trúc SA: <tóm tắt / đính kèm từ SA>
- AC & UI/UX Spec: <tóm tắt / đính kèm từ Claude Code>

Yêu cầu bắt buộc:
- Chỉ dùng HTML/CSS/JS thuần (hoặc Python chuẩn nếu sửa server), không build, không CDN.
- Không đổi id câu hỏi, không đổi khóa localStorage aptis-g.
- Nếu sửa public/questions.js, chạy python tools/check_data.py và báo kết quả.
- Báo cáo ngắn gọn các file đã sửa và những điểm cần QC kiểm tra.
```

### D. Lệnh cho QC (Claude Code) — Kiểm thử & Nghiệm thu
```text
[Vai trò: QC - Claude Code]
Kiểm tra phần Dev (Codex) vừa làm cho task: <tên tính năng>.
Hãy đối chiếu với AC và thiết kế iPhone 15 Pro Max:
1. Chạy python tools/check_data.py (nếu có sửa dữ liệu) và kiểm tra console/logic JS.
2. Rà soát hiển thị & thao tác trên viewport mobile (430×932), safe-area, Dark Mode, localStorage aptis-g.
3. Kết luận PASS / FAIL kèm danh sách lỗi cụ thể (nếu có) để Dev sửa hoặc gửi SA nghiệm thu.
```

### E. Lệnh cho SA (Gemini) — Review cuối & Hướng dẫn chạy iPhone
```text
[Vai trò: SA - Gemini]
Dev và QC đã hoàn tất task <tên tính năng>.
Hãy review tổng thể thay đổi so với kiến trúc ban đầu và hướng dẫn tôi cách chạy nhanh trên Mac + mở làm thử trên iPhone 15 Pro Max.
```
