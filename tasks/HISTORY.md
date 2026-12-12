# Lịch sử làm việc — Aptis Grammar

Nhật ký theo thời gian (mới nhất lên trên) cho quy trình giao task (SA/BA → Dev/Codex → QC), các lỗi
phát hiện, và các lần kiểm tra web thật (`pake-dc.github.io/english-everyday-loop`). Khác với
`TASKS.md` (bảng trạng thái hiện tại của từng task) — file này là log, không sửa lại các dòng cũ, chỉ
thêm dòng mới ở trên cùng.

---

- **2026-12-11** — Task 10: chủ dự án gửi 9 ảnh chụp, yêu cầu 7 thay đổi giao diện. (1) Đọc Part 2:
  thay nút ↑↓ bằng kiểu "chạm để xếp" (ô trống + khu câu nguồn xáo trộn), thêm field `placed` cho
  RunItem, `grade()` ưu tiên đọc `placed` fallback `ord` (không ảnh hưởng lịch sử cũ). (2) Viết Part
  1/3: sửa lỗi câu hỏi hiện lặp 2 lần (đề chung + nhãn ô trả lời) — lọc trùng theo đúng văn bản. (3)
  Thêm ô nhập điểm AI (0-50) ngay dưới mỗi bài Viết/Nói thật (không áp dụng Thư viện Club). (4) Xoá
  hẳn trang "Chấm Viết và Nói" riêng (step 'ai' của RunState/ResultView) vì điểm giờ nhập ngay lúc
  làm bài; điểm kỹ năng w/s tính trung bình các điểm đã nhập trong phiên. (5) Khoá nút Tiếp
  theo/Nộp bài ở bài Viết/Nói thật tới khi nhập điểm AI. (6) Thêm đồng hồ đếm tổng thời lượng cả bài
  thi thử bên cạnh đồng hồ từng phần (2 ô). (7) Thay danh sách dài "Xem lại và giải thích" (liệt kê
  mọi câu) bằng 1 nút "Xem lại N câu sai" mở ô duyệt từng câu sai có Câu trước/Câu tiếp. (8) Thêm nút
  giải thích ngắn cách tính điểm Aptis ở tab Kết quả. Test bằng Chrome headless/CDP tự viết: chạm xếp
  câu đúng/sai đều hoạt động, nút Nộp bài khoá/mở đúng theo điểm AI, 2 đồng hồ cùng hiện — 0 lỗi
  console. `tsc -b` + `npm run build` + `check_data.py` đều PASS (không đổi dữ liệu, chỉ đổi UI/logic).
- **2026-12-11** — Task 9: nguồn mới `Writing.docx`. Rà soát trùng với 16 đề cũ bằng so khớp fuzzy —
  kết luận **không trùng** (chỉ trùng tên chủ đề "club" theo quy ước APTIS, câu hỏi khác nhau), không
  xoá/thay đề cũ nào. Parse 1936 dòng docx (2 định dạng khác nhau ở Part 2) thành "Thư viện Club" mới
  (`wc1`-`wc4`, 169 mục: 35+47+37+50), gắn vào kiến trúc Part/Topic/Session có sẵn, component mới
  `WritingClubPractice.tsx`. Giữ trống đúng 4 khoảng thiếu nguồn gốc (Walking V2, Art Club-Miguel, Food
  Club V2 "ảnh nguồn", Language Club V2) — không bịa. Nhân lúc rà soát cuối phát hiện và sửa lỗi tiềm ẩn
  từ trước: `pend` (bước chấm AI) tính sai gồm cả `s5`/`wc1`-`wc4` (không có field `x[]`) → sẽ crash màn
  kết quả nếu người dùng hoàn thành; sửa bằng cách chỉ nhận PartCode có trong `exams_writing_speaking.json`
  (xuất `PART_FILE`). Test bằng Chrome headless + CDP tự viết (không có Playwright/screenshot tool):
  click qua đủ 4 part mới, xác nhận UI đúng, 0 lỗi console; test riêng nút "Nộp bài" ở `wc4` xác nhận
  không còn crash. `check_data.py` (wc1=35/wc2=47/wc3=37/wc4=50) + `tsc -b` + `npm run build` đều PASS.
- **2026-12-11** — Dev (Codex): triển khai task 6. SW cache-first cho asset có hash, SWR cho JSON, HTML timeout 1,5 giây; sửa lỗi trang trắng offline do module script có `Vary: Origin`; font tải không chặn render; số chủ đề lấy từ metadata sinh tự động. Audio hiện 332/332 file mono 24 kHz, 65 MB sau khi task 7 bổ sung dữ liệu song song. Build, kiểm tra dữ liệu, kiểm tra browser offline/SWR/timeout và ASR A/B 5 phần đạt; chờ QC nghe trên iPhone thật.
- **2026-12-10** — BA: nhận góp ý kỹ thuật chi tiết từ chủ dự án về hiệu năng (4 điểm: SW network-first
  toàn bộ, font chặn render, tải hết JSON 1 kỹ năng khi chỉ cần đếm số lượng, audio 96kbps/44.1kHz quá
  nặng). Tự xác minh lại từng điểm trong code trước khi ghi spec (không chép nguyên văn không kiểm
  chứng) — cả 4 điểm đều đúng thực tế, có số đo cụ thể (JSON mỗi kỹ năng 105-332 KB, audio 178 MB tổng,
  l2_0024.m4a 2.67 MB/87kbps thực đo). Ghi vào `dot6-toi-uu-hieu-nang-tai-trang.md`, nối tiếp task 5,
  giao Dev (Codex).
- **2026-12-10** — QC: đối chiếu code Dev (Codex) với task 3/4/5 trước khi deploy. Task 4: PASS, viền
  thêm cho `.btn.alt` đúng hướng, không tác dụng phụ ở 5 chỗ dùng class này. Task 5: đã áp dụng đúng 2
  biện pháp phòng ngừa đã ghi, chưa kết luận lỗi gốc (vẫn chờ chủ dự án xác nhận bước chậm). Task 3: đúng
  phạm vi cho phép (không có `sampleB1` giả nào trong data), có thêm 1 thay đổi UX ngoài spec (xem từng
  câu qua tab thay vì hiện cùng lúc 3 câu) — đã báo chủ dự án để xác nhận. `check_data.py` + `npm run
  build` đều pass. Đã commit (`c269140`) và deploy lên `pake-dc.github.io/english-everyday-loop`.
- **2026-12-10** — Dev (Codex): xử lý task 3 phần có thể làm khi chưa có nguồn B1: hỗ trợ `sampleB1` tùy chọn, UI chuyển B1/B2 có điều kiện, chọn từng câu và tự đọc audio khi chuyển câu. Kiểm tra local các luồng audio và UI bằng dữ liệu thử; không thêm mẫu B1 giả. Task 3 còn chờ nguồn B1 và đặc tả riêng cho A2(c).
- **2026-12-10** — Dev (Codex): sửa task 4 bằng viền cho `.btn.alt`; kiểm tra local ở chế độ sáng/tối. Chuyển task sang QC.
- **2026-12-10** — Dev (Codex): áp dụng hai biện pháp phòng ngừa của task 5: không cache audio/byte-range trong service worker, preconnect Google Fonts. Vẫn chờ người dùng xác định bước tải chậm. `npm run build` và `python3 tools/check_data.py` đạt.
- **2026-12-10** — Đổi quy ước: chuyển `dot3`–`dot5` từ thư mục con sang file `.md` phẳng trong
  `tasks/` (giữ nguyên `dot1`, `dot2` dạng thư mục cũ để không vỡ link); tạo file `HISTORY.md` này theo
  yêu cầu chủ dự án để tách log hoạt động ra khỏi nội dung spec/bug từng task.
- **2026-12-10** — QC: kiểm tra web thật bằng `curl` sau khi nghe báo "web load rất chậm". Kết quả: lần
  đo đầu chậm (JS 268 KB ~17s) do `x-cache: MISS` ở CDN GitHub Pages (Fastly), đo lại ngay sau đó chỉ
  ~0.26s — chưa thấy lỗi hệ thống rõ ràng trong code. Ghi vào `dot5-hieu-nang-tai-trang.md`, đang chờ
  chủ dự án xác nhận cụ thể "chậm" ở bước nào (mở link lần đầu / chuyển màn hình / bấm nghe audio).
- **2026-12-10** — QC: phát hiện lỗi nút "Kiểm tra đáp án" (`class btn.alt`) chữ xanh nhạt trên nền
  xanh rất nhạt, nhìn chìm — từ ảnh chủ dự án gửi (`Ảnh màn hình 2026-12-10 lúc 21.59.10.png`, màn Nghe
  Part 4). Ghi vào `dot4-qc-nut-kiem-tra-dap-an-mo.md`, giao Dev (Codex), chưa fix.
- **2026-12-10** — BA: đối chiếu màn làm câu Speaking Part 2 với ảnh web tham khảo
  (`Source de thi/speaking - mo ta bay to y kien/Ảnh màn hình 2026-12-10 lúc 14.02.53.png`). Phát hiện
  app chỉ có 1 bản câu trả lời mẫu, tham khảo có 2 bản (B1/B2 trở lên); cũng thiếu 6 tính năng khác
  (dropdown phiên bản, đếm lượt luyện, lưu bài, tra từ, tự đọc câu hỏi, ghi âm thử). Xem toàn bộ 60 ảnh
  trong thư mục nguồn — xác nhận ~58 ảnh chỉ là ảnh chủ đề (stock photo) dùng làm hình đề, không có nội
  dung bản B1. Ghi spec vào `dot3-speaking-p2-ban-mau-2-cap.md`, chưa có nguồn nội dung B1 nên chưa giao
  Dev code phần đó — cần chủ dự án cung cấp.
- **2026-12-10** — Đối chiếu tên các phần (`r2`, `l1`-`l4`, `v1`, `w1`-`w4`, `s2`-`s4`) với tên đầu mục
  thật của aptistrainer.net (17 ảnh chụp màn hình chủ dự án gửi, thư mục `layout tham khao/`) — đổi tên
  13 phần cho khớp (chi tiết xem lịch sử commit `git log --oneline -- src/data.ts`, không lặp lại ở đây
  vì đã code trực tiếp từ phiên trước khi áp dụng quy ước BA/QC-only này).
- **2026-12-10** — Chủ dự án yêu cầu: từ nay Claude Code chỉ giữ vai trò BA/QC (tìm vấn đề, viết spec,
  báo lỗi), không tự sửa code trực tiếp nữa — dev do Codex đảm nhiệm. Áp dụng từ task `dot3` trở đi.
- **2026-12-11** — Task 7 (tiếp): phát hiện 146/283 câu Listening Part 1 chưa từng có script audio
  (nút nghe bị disable) → soạn script cho cả 146 câu (giữ đúng đáp án cũ). Sửa `gen_audio.py` để Part
  1/Part 4/Speaking P2 xen kẽ giọng nữ/nam theo index thay vì luôn 1 giọng nữ. Xoá sạch audio cũ (332
  file), tạo lại toàn bộ (478 file, 69MB). QC toàn bộ grammar/reading/vocab: không thiếu đáp án/giải
  thích. Phát hiện `listening_extra.json` là file nháp không dùng tới trong `src/`, thiếu tư liệu để
  tự soạn — để nguyên, báo lại chủ dự án.
- **2026-12-11** — Task 8: chủ dự án yêu cầu màn hình làm bài Nói/Viết gộp thành 1 khung hình để chụp
  gửi AI chat chấm điểm. Gộp đề + ảnh + ô trả lời (Viết) hoặc đề + ảnh (Nói) + dòng hướng dẫn AI vào
  1 `<div className="card">` trong `QuestionBody.tsx`, nêu rõ tên Part + thang điểm 0–50 ngay trong
  khung. Đồng hồ luyện nhịp nói để riêng (không cần trong ảnh chụp). tsc+build PASS, chưa test trực
  quan trên thiết bị thật.
- **2026-12-12** — Task 11: 8 điểm từ ảnh chụp người dùng gửi. (1) Thêm Đọc Part 4 từ
  `Reading - van ban dai.docx` (49/51 đề dùng được, 2 đề thiếu nguyên văn nguồn tự ghi chú nên bỏ
  qua, không bịa) — phát hiện bug nghiêm trọng khi test bằng Chrome headless: bước quy đổi JSON
  cuối làm toàn bộ 49 đề có đáp án sai thành số 0 hết, đã viết lại và xác nhận lại trước khi báo
  xong. (2) Gọn khung đề Viết/Nói (`.examcard`) cho vừa 1 ảnh chụp. (3)(4) Viết lại ô vàng gợi ý
  thành prompt gửi thẳng AI (định dạng trả điểm "Điểm: XX/50"). (5) Thêm lại ô nhập điểm AI ngay
  trong "Kết quả" cho kỹ năng Viết/Nói còn thiếu điểm (`pend`) — bù lại chỗ Đợt 10 đã bỏ trang
  riêng. (6) Đọc/Viết âm thầm +2 phút vào deadline thật, đồng hồ hiển thị không đổi. (7) Sửa
  `.timer` thiếu `color` khiến đồng hồ tổng trắng-trên-trắng không đọc được. (8) Thêm popup hướng
  dẫn gửi ảnh cho ChatGPT/Claude/Gemini. tsc+build+check_data PASS (1608 id, r4=49), test chức
  năng bằng Chrome headless (CDP tự dựng, không có Playwright trong môi trường này) PASS toàn bộ.
- **2026-12-12** — Task 12: người dùng dùng thêm iPad Air 4, giao diện cố định 430px (khổ iPhone)
  bị trống nhiều 2 bên trên màn rộng. Thêm `@media (min-width: 620px)` nới `#app` lên 680px, chỉ
  áp dụng từ khổ tablet trở lên, không đổi gì ở khổ điện thoại. Xác nhận bằng ảnh chụp thật qua
  Chrome headless (`Emulation.setDeviceMetricsOverride`) ở cả khổ iPhone 15 Pro Max (không đổi) và
  iPad Air 4 portrait (cột nội dung rộng hơn, đọc đoạn văn Đọc Part 4 vẫn thoải mái).
- **2026-12-12** — Task 13: người dùng báo "Ngữ pháp xong nhảy thẳng qua Nghe, mất phần Đọc" +
  điểm đề Nhanh/Vừa/Dài chấm /200 không hợp lý + muốn bỏ ô nhập text ở đề Viết thật. Soát code +
  test Chrome headless xác nhận KHÔNG có lỗi skip phần (thứ tự g→r→l→w→s luôn đúng) — nghi vấn
  đề "Nhanh" chỉ có 1 câu Đọc nên dễ lướt qua nhanh khi bấm liên tục qua hộp thoại xác nhận. Thêm
  `mockId` xuyên suốt để phân biệt "Thi thử" đầy đủ với 3 đề luyện ngắn: đề ngắn không còn hiện
  CEFR/thang A0-C/quy đổi 0-50-200 giả (dễ sai lệch với mẫu 1-2 câu), thay bằng số câu đúng thật;
  "Thi thử" đầy đủ giữ nguyên không đổi (xác nhận bằng Chrome headless). Bỏ ô nhập text/textarea ở
  đề Viết thật (Part 1-4), chỉ còn câu hỏi + gợi ý "viết câu trả lời trực tiếp khi chat với AI,
  không nhập ở đây" — không đụng Thư viện Club (wc1-4, tính năng tự luyện riêng). tsc+build+
  check_data PASS.
- **2026-12-12** — Task 14: người dùng muốn 1 nút xem lại câu đã làm (chỉ xem, không sửa) thay
  cho "Câu trước" cũ (cho sửa lại đáp án). Thêm prop `locked` vào `QuestionBody.tsx` tách biệt với
  `rev`: `effRev = rev || locked` dùng để tắt tương tác, còn khối hiện đáp án đúng/giải thích vẫn
  chỉ bật theo `rev` gốc — xem lại giữa bài không lộ đáp án. `Runner.tsx` thêm state `reviewIdx`,
  nút mới "Xem lại câu đã làm" mở màn chỉ-xem (có "Câu trước"/"Câu sau" lướt các câu đã làm, nút
  "Quay lại làm tiếp" để về đúng câu đang làm, không đổi `run.i`). Test bằng Chrome headless (CDP)
  2 kịch bản: MCQ (đáp án đã chọn vẫn hiện `opt sel`, các nút đều `disabled`, bấm thử đáp án khác
  không có tác dụng) và Đọc Part 2 chạm-xếp câu (khu câu nguồn pool bị ẩn, icon kéo-thả `⠿` không
  còn) — cả 2 đều PASS, quay lại đúng vị trí đang làm. tsc+build+check_data PASS (1608 id, không
  đổi dữ liệu).
- **2026-12-12** — Task 15: người dùng muốn bỏ đếm giờ ở các bài luyện tập nhỏ trong phần Kỹ
  năng, chỉ "Thi thử" mới đếm giờ. Phát hiện `startSession` trước đó luôn tạo deadline
  (`sectionEndTime`) cho mọi phiên kể cả luyện tập nhỏ — không chỉ hiện đồng hồ mà còn có thể tự
  chuyển phần/kết thúc âm thầm khi hết giờ. Sửa thành chỉ tạo deadline khi `opts.mock` true, và ẩn
  khối hiển thị đồng hồ trong `Runner.tsx` khi `!run.mock`. tsc+build+check_data PASS, test Chrome
  headless: luyện tập nhỏ không còn phần tử `.timer` nào, "Thi thử" Nhanh vẫn đếm đúng `01:00` +
  `Tổng 05:00` như cũ. Đã commit và deploy.
