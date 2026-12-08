# Aptis Grammar

Web app luyện ngữ pháp: 25 câu, 3 lựa chọn, chấm điểm và giải thích. Máy tính làm máy chủ, điện thoại mở bằng trình duyệt.

## Chạy
1. Cài Python 3.8 trở lên.
2. Windows: bấm đúp `start.bat`. macOS/Linux: `./start.sh`.
3. Điện thoại cùng Wi-Fi mở địa chỉ `http://<IP>:8000` hiện trong cửa sổ.

Không mở được trên điện thoại: cho phép Python qua tường lửa (mạng Private), tắt VPN, không dùng Wi-Fi khách.
Máy chủ không có mật khẩu: chỉ chạy ở mạng nhà, không mở cổng ra Internet.

## Cấu trúc
- `public/index.html`: giao diện và logic
- `public/questions.js`: 670 câu (600 ngân hàng, 70 từ 16 đề)
- `server.py`: máy chủ
- `tools/check_data.py`: kiểm tra dữ liệu
- `SPEC.md`: yêu cầu và việc làm tiếp; `CLAUDE.md`, `AGENTS.md`: hướng dẫn cho AI

## Lưu ý nội dung
- Đáp án 70 câu từ 16 đề do Claude giải, đề gốc không có đáp án. Một số câu gốc đã được sửa lỗi nhỏ.
- Đề 12 và 13 không dùng vì file gốc không còn 3 lựa chọn.
- Phần lớn câu từ 16 đề nằm ở Reading Part 1, thiên về từ vựng hơn ngữ pháp.
- Đáp án 600 câu lấy theo tài liệu gốc, chưa được kiểm tra lại từng câu. Câu có `flag: true` (tài liệu tự ghi là mơ hồ) không được đưa vào đề.
- Ẩn gợi ý trong ngoặc có thể làm một số câu có hơn một đáp án hợp lý; tắt tùy chọn này nếu gặp.
- Điểm và câu sai lưu trong trình duyệt của từng thiết bị.
