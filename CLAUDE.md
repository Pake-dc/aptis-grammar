# Hướng dẫn cho AI

- Đọc `../AI_VIBE_CODE_STANDARD.md` (điều phối SA/BA-UX-QC/Dev) và `../HANDOFF.md`
  (hiện trạng dữ liệu, phần còn thiếu) trước khi sửa.
- Stack hiện tại: **Vite + React + TypeScript**, build ra `dist/`, deploy GitHub
  Pages qua `.github/workflows/pages.yml`. Không còn ở dạng HTML/JS thuần nữa.
- Ưu tiên màn hình điện thoại (iPhone 430×932, safe-area). Giao diện tiếng Việt,
  nội dung đề tiếng Anh.
- Không đổi `id` dữ liệu hay khóa localStorage đang dùng: `aptis_v2` (tiến
  trình/lịch sử), `aptis_active_v1` (phiên đang làm dở).
- Dữ liệu ở `public/data/*.json`; nguồn gốc (file Word/PDF) nằm ở
  `../Source de thi/` — chỉ quét/cập nhật vào app khi được yêu cầu rõ ràng.
- Sửa dữ liệu xong phải chạy `python3 tools/check_data.py` và `npm run build`.
- Không tự bịa đáp án/lời thoại/đề; thiếu thì để trống, báo lại chủ dự án.
- Audio luyện nghe: tạo bằng `tools/gen_audio.py` (giọng hệ thống, miễn phí);
  giọng người thật/TTS trả phí thì bỏ vào `../Voice luyen nghe/` chờ xử lý.
