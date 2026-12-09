# Aptis Mỗi Ngày

Web app luyện thi Aptis ESOL General: Đọc, Nghe, Viết, Nói, Ngữ pháp. Thi thử có
đếm giờ, chấm điểm, xếp bậc CEFR. Ưu tiên điện thoại (PWA, Add to Home Screen).

## Chạy thử (dev)
```
npm install
npm run dev
```

## Build & chạy bản build qua mạng LAN (không cần Internet)
```
npm run build
python3 server.py       # hoặc start.sh / start.bat
```
Điện thoại cùng Wi-Fi mở địa chỉ hiện trong cửa sổ terminal.

## Deploy
Push lên nhánh `main` → GitHub Actions (`.github/workflows/pages.yml`) tự build
và deploy lên GitHub Pages: https://pake-dc.github.io/english-everyday-loop/

## Cấu trúc
- `src/`: mã nguồn React + TypeScript (App, Runner, QuestionBody, scoring, storage…)
- `public/data/*.json`: dữ liệu câu hỏi theo từng kỹ năng; `public/data/audio/`: file nghe
- `public/data/images/`: ảnh đề Viết/Nói
- `tools/check_data.py`: kiểm tra dữ liệu (đủ trường, không trùng `id`)
- `tools/gen_audio.py`: tạo giọng đọc cho Nghe P2/P3 bằng giọng hệ thống macOS (miễn phí)
- `../HANDOFF.md`: hiện trạng dữ liệu, phần còn thiếu
- `../AI_VIBE_CODE_STANDARD.md`: chuẩn điều phối AI cho dự án
- `../Source de thi/`: nơi cập nhật file đề gốc, quét vào app khi có lệnh
- `CLAUDE.md`, `AGENTS.md`: hướng dẫn cho AI khi sửa code trong thư mục này

## Lưu ý dữ liệu
- Không tự bịa đáp án/lời thoại/đề khi thiếu nguồn — xem mục 8 của `../HANDOFF.md`.
- Lịch sử làm bài lưu theo `id` câu hỏi trong `localStorage` (khóa `aptis_v2`,
  `aptis_active_v1`) — không đổi `id` đã phát hành.
