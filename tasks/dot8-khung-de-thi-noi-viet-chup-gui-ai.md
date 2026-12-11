# Task 8 — Gộp khung đề Nói/Viết thành 1 ô, đủ thông tin để chụp gửi AI chấm

## Yêu cầu chủ dự án (2026-12-11)
> ở giao diện bài thi, tôi muốn thay đổi 1 chút. Với giao diện thi nói và thi viết, sau khi đề xuất
> hiện thì trong 1 khung hình, người dùng chỉ cần chụp lại và gửi AI chat ngoài web. Rồi sau đó trao
> đổi với AI thì sẽ có điểm, người dùng lấy điểm đó nhập vào trong bài kiểm tra. Tôi muốn các ô trên
> website đơn giản hơn và đầy đủ thông tin để AI chat ngoài kia đủ thông tin mà chấm điểm cho người
> thi thử.

Quy trình "chụp màn hình gửi AI chấm → nhập điểm /50" đã có sẵn ở màn hình **sau khi nộp bài**
(`ResultView.tsx`, `step: 'ai'`) nhưng chưa có ở **màn hình làm bài** (`QuestionBody.tsx`) — lúc đề
vừa hiện ra, màn hình bị chia thành nhiều ô rời: 1 card đề bài + (với Viết) các ô nhập liệu không có
khung + (với Nói) 1 card đồng hồ luyện nhịp nói + 1 ô ghi chú rời "chụp màn hình… xin điểm".

## Đã làm (Claude code trực tiếp, Codex đang bận)
Sửa `src/components/QuestionBody.tsx`, nhánh render Writing/Speaking (`WritingSpeakingTask`):

- **Viết (w1–w5)**: gộp đề bài + ảnh + toàn bộ ô trả lời của người dùng + dòng hướng dẫn AI vào
  **1 `<div className="card">` duy nhất** — chụp 1 khung là có đủ cả đề và bài làm.
- **Nói (s1–s4)**: gộp đề bài + ảnh + dòng hướng dẫn AI vào 1 card; đồng hồ luyện nhịp nói
  (`SpeakingTimer`) để riêng vì đó là công cụ bấm giờ cho người học, không cần có trong ảnh chụp gửi AI.
- Dòng hướng dẫn AI giờ nêu rõ **tên Part** (lấy từ `PART_META[t].n`, ví dụ "Part 2 · Mô tả, bày tỏ ý
  kiến") và thang điểm 0–50, để AI chat nhận được ảnh là biết ngay đang chấm phần nào của Aptis, không
  cần người dùng giải thích thêm:
  - Viết: "Chụp màn hình khung này (đề + bài làm của bạn), gửi cho AI chat bất kỳ…, xin chấm theo
    thang điểm Aptis {Part} (0–50 điểm). Nhập điểm AI trả về vào bài kiểm tra sau khi nộp bài."
  - Nói: tương tự, thay "bài làm" bằng "nói câu trả lời của bạn trước AI chat".

## QC
- `npx tsc -b` và `npm run build` đều PASS, không đổi file dữ liệu nào.
- Không đổi luồng `ResultView.tsx` (`step: 'ai'`) — màn hình nhập điểm sau khi nộp bài giữ nguyên.

## Chưa làm / cần xác nhận
- Chưa test trực quan trên điện thoại thật (không có công cụ chụp màn hình trình duyệt trong môi
  trường này) — cần chủ dự án mở thử 1 đề Nói và 1 đề Viết để xác nhận khung hình đã đủ rõ/đẹp khi
  chụp màn hình.
- Dòng hướng dẫn AI hiện là văn bản chung (không đổi theo từng đề cụ thể) — nếu muốn thêm tiêu chí
  chấm điểm chi tiết hơn (band descriptor APTIS) vào ngay trong khung, cần đặc tả thêm nội dung đó.
