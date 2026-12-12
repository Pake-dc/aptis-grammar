# Theo dõi task — Aptis Grammar

Mỗi task là **1 file `.md` phẳng** trong `tasks/`, tên dạng `dotN-ten-ngan.md` (không tạo thư mục con
nữa — 2 task đầu `dot1-mobile-resume/`, `dot2-vong-lap-on-tap/` còn ở dạng thư mục cũ từ trước, giữ
nguyên không đổi để khỏi vỡ đường link đang dùng, nhưng từ `dot3` trở đi dùng file phẳng).

Cập nhật bảng dưới mỗi khi mở task mới hoặc đổi trạng thái. Trạng thái: `Mở` (chưa giao Dev) → `Đang làm` (Dev đang code) → `QC` (chờ/đang kiểm thử) → `Xong`.

Lịch sử giao task/lỗi/kiểm tra web xem ở [HISTORY.md](HISTORY.md).

| # | Task | File | Vai trò đang giữ | Trạng thái | Ngày mở | Ghi chú |
| :-: | :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | Mobile UI/UX & Add-to-Home-Screen + Giữ bài đang làm khi tải lại trang | [dot1-mobile-resume/SPEC.md](dot1-mobile-resume/SPEC.md) | Chờ bạn test trên iPhone thật | QC | 2026-12-08 | Dev đã code, Claude Code QC đối chiếu AC: PASS. Chờ xác nhận test thiết bị thật. |
| 2 | Vòng lặp ôn tập liên tục ở màn kết quả + touch-action:manipulation | [dot2-vong-lap-on-tap/SPEC.md](dot2-vong-lap-on-tap/SPEC.md) | Chờ bạn test trên iPhone thật | QC | 2026-12-08 | Dev đã code, Claude Code QC đối chiếu AC: PASS. Chờ xác nhận test thiết bị thật. |
| 3 | Speaking Part 2: câu trả lời mẫu 2 cấp độ (B1/B2) + các tính năng còn thiếu so với web tham khảo | [dot3-speaking-p2-ban-mau-2-cap.md](dot3-speaking-p2-ban-mau-2-cap.md) | Chờ nguồn mẫu B1; chờ bạn xác nhận đổi UX xem từng câu qua tab | Đang làm | 2026-12-10 | QC: code đúng phạm vi, không có B1 giả. Đã deploy. Chưa có nội dung B1 được duyệt; các tính năng A2(c) chờ đặc tả riêng. |
| 4 | QC: nút "Kiểm tra đáp án" chữ bị chìm so với nền | [dot4-qc-nut-kiem-tra-dap-an-mo.md](dot4-qc-nut-kiem-tra-dap-an-mo.md) | Chờ bạn xác nhận trên web thật | QC | 2026-12-10 | QC: PASS (xem HISTORY.md). Đã deploy lên `pake-dc.github.io/english-everyday-loop`. |
| 5 | Điều tra web load chậm | [dot5-hieu-nang-tai-trang.md](dot5-hieu-nang-tai-trang.md) | Chờ bạn xác định bước bị chậm | Đang làm | 2026-12-10 | Đã bỏ cache audio lớn và thêm preconnect font, đã deploy; chưa kết luận nguyên nhân chậm mà người dùng gặp. |
| 6 | Tối ưu hiệu năng tải trang (SW cache-first/SWR, font không chặn render, tải JSON theo part, nén audio) | [dot6-toi-uu-hieu-nang-tai-trang.md](dot6-toi-uu-hieu-nang-tai-trang.md) | QC trên iPhone thật | QC | 2026-12-10 | Đã code và kiểm tra local: cache-first/SWR/HTML timeout, font async, metadata đếm Part, 332 audio 24 kHz/36 kbps (65 MB). Còn nghe thử trực tiếp trên iPhone. |
| 7 | QC toàn site, convert ảnh sang WebP, bổ sung Speaking P2 còn thiếu (bai13–25), sửa màu chữ "Mục x/13", Đề 13/14/15 từ Suu tam, bổ sung 146 script audio Listening P1 thiếu + giọng nam/nữ xen kẽ | [dot7-qc-toan-site-webp-speaking-p2.md](dot7-qc-toan-site-webp-speaking-p2.md) | Chờ chủ dự án xác nhận phạm vi 2 dạng Speaking mới + 2 file docx `Suu tam`; chờ quyết định `listening_extra.json` | QC | 2026-12-11 | Claude code trực tiếp (ngoại lệ, Codex đang bận). Build+check_data PASS. 478 audio file (69MB), đã xen kẽ giọng nam/nữ cho Part 1/4/Speaking P2. |
| 8 | Gộp khung đề Nói/Viết lúc làm bài thành 1 ô, đủ thông tin để chụp gửi AI chấm điểm | [dot8-khung-de-thi-noi-viet-chup-gui-ai.md](dot8-khung-de-thi-noi-viet-chup-gui-ai.md) | Chờ chủ dự án xem thử trên máy/điện thoại thật | QC | 2026-12-11 | Claude code trực tiếp (Codex đang bận). tsc+build PASS. Chưa test trực quan (không có công cụ chụp màn hình trong môi trường này). |
| 9 | Thư viện Club (Writing.docx): rà soát trùng đề (không trùng), thêm wc1-wc4 (169 mục), sửa lỗi `pend` chấm AI crash với s5/wc | [dot9-thu-vien-club-writing-docx.md](dot9-thu-vien-club-writing-docx.md) | Chờ chủ dự án xem thử trên điện thoại; 4 khoảng trống nguồn gốc chờ bổ sung tư liệu | QC | 2026-12-11 | Claude code trực tiếp (Codex đang bận). check_data+build PASS. Test chức năng bằng Chrome headless tự động: 0 lỗi console, nút Nộp bài không còn crash ở s5/wc. |
| 10 | 7 điểm sửa giao diện: Đọc P2 kéo/chạm thả, bỏ lặp câu hỏi Viết, nhập điểm AI ngay dưới mỗi bài, bỏ trang "Chấm Viết Nói" riêng, khoá Next tới khi nhập điểm, đồng hồ tổng + đồng hồ phần, thu gọn review chỉ hiện câu sai, nút giải thích cách tính điểm | [dot10-7-diem-sua-giao-dien.md](dot10-7-diem-sua-giao-dien.md) | Chờ chủ dự án thử trên điện thoại thật, đặc biệt thao tác chạm-xếp câu ở Đọc P2 | QC | 2026-12-11 | Claude code trực tiếp (Codex đang bận). tsc+build+check_data PASS. Test bằng Chrome headless: chạm xếp câu, khoá/mở nút Nộp bài theo điểm AI, 2 đồng hồ cùng hiện — đều đúng, 0 lỗi console. |

| 11 | Thêm Đọc Part 4 (49 đề Matching Headings), gọn khung Viết/Nói cho vừa 1 ảnh chụp, ô vàng viết lại thành prompt gửi AI, thêm ô nhập điểm AI cho lượt làm thiếu điểm, Đọc/Viết +2 phút âm thầm, sửa đồng hồ tổng trắng-trên-trắng, popup hướng dẫn gửi AI | [dot11-doc-p4-gui-ai-cham-diem.md](dot11-doc-p4-gui-ai-cham-diem.md) | Chờ chủ dự án thử cảm nhận thật trên điện thoại | QC | 2026-12-12 | Claude code trực tiếp (Codex đang bận). Phát hiện+sửa bug nghiêm trọng: toàn bộ 49 đề r4 lúc đầu quy đổi sai thành đáp án toàn số 0, đã viết lại script quy đổi và xác nhận lại trước khi deploy. tsc+build+check_data PASS, test chức năng bằng Chrome headless (CDP) PASS. |

| 12 | Tùy biến giao diện cho màn hình iPad Air 4 bên cạnh iPhone 15 Pro Max | [dot12-tuy-bien-man-hinh-ipad.md](dot12-tuy-bien-man-hinh-ipad.md) | Chờ chủ dự án thử cảm nhận thật trên iPad | QC | 2026-12-12 | Claude code trực tiếp (Codex đang bận). Thêm 1 media query nới `#app` lên 680px từ 620px CSS trở lên, không đổi gì ở khổ điện thoại. tsc+build+check_data PASS, chụp màn hình giả lập qua Chrome headless ở cả 2 khổ máy đều ổn. |

| 13 | Điều tra "mất phần Đọc" (không phải lỗi code), quy chuẩn điểm đề Nhanh/Vừa/Dài (bỏ quy 0-50/200 + CEFR không đáng tin với mẫu nhỏ), bỏ ô nhập text ở đề Viết thật (trả lời trực tiếp trong khung chat AI) | [dot13-quy-chuan-diem-thi-nhanh-bo-nhap-text.md](dot13-quy-chuan-diem-thi-nhanh-bo-nhap-text.md) | Chờ chủ dự án xác nhận có đang dùng đề Nhanh khi gặp hiện tượng "mất phần Đọc" | QC | 2026-12-12 | Claude code trực tiếp (Codex đang bận). tsc+build+check_data PASS, test bằng Chrome headless (CDP): đề Nhanh hiện số câu đúng thay vì CEFR giả, Thi thử đầy đủ không bị ảnh hưởng, đề Viết hết ô nhập text. |

## Quy ước file task
- Tên file: `dotN-ten-ngan.md`, nội dung tự quyết theo loại việc (đặc tả BA/AC, báo lỗi QC, hay cả hai
  gộp 1 file) — không bắt buộc tách `SPEC.md`/`QC.md` riêng như 2 task cũ nữa.
- Không xoá task cũ — đổi trạng thái thành `Xong` và để lại làm lịch sử tham khảo.
- Mọi lần mở/đóng/đổi trạng thái task, phát hiện lỗi mới, hay kiểm tra web (QC) đều ghi 1 dòng vào
  `HISTORY.md` — đây là nhật ký theo thời gian, khác với `TASKS.md` (bảng trạng thái hiện tại).
