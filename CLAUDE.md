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
- Audio luyện nghe/nói: **chuẩn duy nhất là `tools/gen_audio.py` dùng edge-tts**
  (Microsoft Edge Neural TTS, qua `.venv/bin/python tools/gen_audio.py`), giọng
  chính `en-GB-SoniaNeural` (nữ) xen kẽ `en-GB-RyanNeural` (nam) theo từng bài (so le
  theo index chẵn/lẻ) cho Part 1, Part 4, Speaking P2; tốc độ chậm hơn ~12% (`RATE = "-12%"`) cho dễ nghe.
  File đầu ra là AAC mono 24 kHz / 36 kbps trong `.m4a`, có `faststart` để phát sớm.
  Không dùng lệnh `say` của macOS nữa (giọng rè, không chỉnh tốc độ mượt được).
  Mọi bài nghe/câu hỏi nói mới đều phải tự sinh audio từ transcript/script đã
  có trong JSON bằng script này — không có file ghi âm sẵn, không tự bịa
  transcript. Giọng người thật thu sẵn (nếu có) thì bỏ vào
  `../Voice luyen nghe/` chờ xử lý riêng.
