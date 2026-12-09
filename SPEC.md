> **Đã lỗi thời (2026-12-09):** mô tả app bản đầu (25 câu, khóa `aptis-g`,
> định dạng `questions.js`). App hiện tại đã lớn hơn nhiều (đủ Đọc/Nghe/Viết/
> Nói/Ngữ pháp, thi thử, Vite/React). Xem `../HANDOFF.md` cho đặc tả hiện hành.

# Đặc tả (lịch sử — bản đầu, chỉ còn Ngữ pháp)

## Đã có
- Đề 25 câu, 15 phút, tỉ lệ đề/ngân hàng chọn được (mặc định 10/15)
- Trộn câu và lựa chọn; chuyển câu tự do; tự nộp khi hết giờ
- Chấm điểm, giải thích; câu từ 16 đề có lý do sai từng lựa chọn
- Ôn câu sai, lịch sử điểm (localStorage, khóa `aptis-g`)

Thời lượng 15 phút là lựa chọn của app (đề thật tính chung 25 phút cho Grammar và Vocabulary).

## Làm tiếp (theo thứ tự)
1. Bổ sung lý do sai từng lựa chọn cho 600 câu ngân hàng (trường `wrong`)
2. Rà soát đáp án ngân hàng và các câu `flag`
3. Thêm câu dạng văn nói (hội thoại) giống mẫu trong hướng dẫn thi
4. Thống kê điểm yếu theo chủ điểm
5. Giữ bài đang làm khi tải lại trang

## Định dạng câu hỏi
`{id, src:"de"|"bank", topic, q, o:[3 chuỗi], a:[chỉ số đúng], why, wrong?:{chỉ số: lý do}, flag?}`
