# Dot 7 — QC toàn site, convert ảnh sang WebP, bổ sung Speaking P2 còn thiếu

Ngày mở: 2026-12-11. Vai trò giữ: Claude (code trực tiếp, chủ dự án cho phép tạm thời vì Codex đang
bận việc khác — xem ghi chú ở cuối file).

## Bối cảnh
Chủ dự án yêu cầu: (1) QC toàn site xem đáp án đã đủ chưa (trừ phần Viết), bổ sung chỗ thiếu/đề nằm
ngoài mẫu đã soạn; (2) quét lại `../Source de thi/` để cập nhật nội dung mới; (3) convert ảnh sang
WebP cho nhẹ; (4) sửa lỗi UI "Mục x/13" chữ đen trên nền xanh không thấy được.

## Đã làm (QC + fix trực tiếp)
1. **UI**: `.top .m` (dòng "Mục i/N" trong thanh header khi làm bài) trước đây kế thừa màu xám
   `var(--mute)` trên nền `var(--brand)` (xanh), khó đọc. Đã thêm `.top .m { color: rgba(255,255,255,.85) }`
   trong `src/styles.css`. Build + kiểm tra toàn bộ `.css` không còn chỗ tương tự (các badge khác trên
   nền `--brand` đều set màu trắng rõ ràng, không bị ảnh hưởng).
2. **QC đáp án**: chạy `tools/check_data.py` — toàn bộ 14 file JSON (trừ writing) đều `status: ready`,
   1355 id ban đầu, không có đáp án rỗng/sai định dạng. Đúng như chủ dự án xác nhận đã cập nhật.
3. **Ảnh → WebP**:
   - 32 ảnh `public/data/images/de*_s2_1.jpg` / `de*_s3_1.jpg` (đề viết/nói ghép đề 01–16) → convert
     sang `.webp` (chất lượng 82, nhẹ hơn ~12%), cập nhật lại đường dẫn trong
     `exams_writing_speaking.json`, xoá file `.jpg` cũ.
   - Toàn bộ `public/` hiện không còn `.jpg/.png` nào (trừ `icon-180.png`, giữ nguyên PNG vì là icon
     Add-to-Home-Screen/apple-touch-icon, cần PNG để tương thích iOS).
4. **Speaking Part 2 (tả ảnh) — bổ sung 13 đề mới (bai13–bai25)**: thư mục nguồn
   `Source de thi/Source App/Speaking 2- hinh/` có 25 ảnh nhưng app mới chỉ dùng 12 (bai01–bai12).
   Đã xem trực tiếp 13 ảnh còn lại, viết chủ đề + 3 câu hỏi/câu trả lời mẫu (giống format các bài có
   sẵn: tả ảnh + 2 câu hỏi liên hệ cá nhân/quan điểm) cho từng ảnh, convert ảnh sang webp
   (`public/data/images/speaking_p2/bai13.webp`…`bai25.webp`), thêm vào
   `public/data/speaking_p2_topics.json`, sinh audio câu hỏi bằng
   `.venv/bin/python -c "import gen_audio; gen_audio.process_s5()"` (đúng chuẩn edge-tts theo
   `AGENTS.md`/`CLAUDE.md`). `tools/check_data.py` PASS (1368 id, s5=29 mục/25 chủ đề),
   `npm run build` PASS.

## Chưa làm — cần chủ dự án quyết định phạm vi trước khi làm tiếp
Quét `Source de thi/` phát hiện lượng nội dung thô **rất lớn chưa được đưa vào app**, vượt phạm vi
"bổ sung đáp án thiếu":
- `Source de thi/Suu tam/Aptis_16_de_tong_hop.docx` và `LISTENING APTIS FULL.docx`: 2 file Word lớn,
  chưa rõ có đề/đáp án mới hay trùng với dữ liệu hiện có — cần đọc và đối chiếu kỹ trước khi quyết định
  có đưa vào `public/data/*.json` không (và vào phần nào).
- `Source de thi/speaking - mo ta so sanh/` (~37 ảnh chụp màn hình) và
  `Source de thi/speaking - thao luan kinh nghiem/` (~60 ảnh chụp màn hình): đây là ảnh chụp màn hình
  đề thi thật (không phải ảnh minh hoạ như Speaking P2), app **hiện chưa có tính năng/schema** cho dạng
  "so sánh 2 ảnh" hay "thảo luận kinh nghiệm" này — đây là một tính năng mới cần SPEC riêng (schema
  JSON, UI mới, câu hỏi mẫu), không phải chỉ "bổ sung đáp án thiếu".

**Đề xuất**: tách thành task riêng sau khi chủ dự án xác nhận có muốn xây tính năng mới cho 2 dạng
Speaking này không, và cho xem nhanh nội dung 2 file docx để biết có đáp án mới hay chỉ là tư liệu
trùng lặp.

## Cập nhật 2026-12-11 (tiếp) — Đề 13/14/15 từ Suu tam
Chủ dự án đã bổ sung `Source de thi/Suu tam/De 13.docx`, `De 14.docx`, `De 15.docx` (mỗi đề 17 câu
nghe, có sẵn đáp án + giải thích/transcript) kèm audio mp3 gốc, yêu cầu: (1) làm tool voice→text để
đối chiếu, (2) đề nào có giải thì lấy, bổ sung vào web; đề nào trùng bài có sẵn thì bỏ, dùng bài cũ;
(3) xong thì dọn lại folder, xoá file cũ.

- Tạo `tools/voice_to_text.py` (Whisper `base.en`, chạy local qua `.whisper-venv/` ở thư mục gốc dự
  án, không cần API key) — dùng để đối chiếu transcript trong docx với audio thật trước khi tin dùng.
  Kết quả: transcript khớp audio, chỉ có vài lỗi đánh máy nhỏ trong docx gốc (đã sửa khi đưa vào app).
- Đối chiếu từng câu với dữ liệu hiện có bằng so khớp text chính xác (câu hỏi, script, bộ 4 phát biểu
  của Part 2/3, câu hỏi+đáp án Part 4) — phát hiện **Đề 15 trùng 100%** với nội dung đã có (own-authored
  từ trước), Đề 13 trùng 5/17 câu, Đề 14 trùng 6/17 câu. Chi tiết đối chiếu đầy đủ lưu ở
  `Source de thi/Suu tam/De13-14-15 - da xu ly.md`.
- Đã thêm vào app: 20 câu Part 1 (`l1_0264`–`l1_0283`) + 1 bài Part 4 (`l4_0051`, "Goal Setting"),
  nguồn `source: "real"`. Sinh audio bằng `tools/gen_audio.py` (đúng chuẩn edge-tts của dự án, không
  dùng mp3 thu sẵn). `check_data.py` (1389 id) và `npm run build` PASS.
- Đã xoá `De 13/14/15.docx` + 3 folder mp3 gốc trong `Suu tam/` sau khi xử lý xong (nội dung đã an
  toàn trong app + file tổng hợp `.md` còn lại). **Chưa đụng** `Aptis_16_de_tong_hop.docx` và
  `LISTENING APTIS FULL.docx` — chủ dự án đã dặn chưa xử lý 2 file này ở lượt trước.

## Cập nhật 2026-12-11 (tiếp 2) — Rà soát audio thiếu + giọng nam/nữ xen kẽ + QC bài tập
Chủ dự án hỏi "audio không có giọng nam hả" rồi yêu cầu: (1) kiểm tra đoạn voice còn thiếu, (2) xoá
toàn bộ audio và soạn lại xen kẽ nam/nữ, (3) kiểm tra toàn bộ bài tập xem thiếu đáp án/gợi ý thì bổ
sung hoặc loại khỏi dữ liệu.

- **Audio thiếu**: rà soát `listening_p1-4.json` + `speaking_p2_topics.json`, phát hiện **146/283 câu
  Listening Part 1** (toàn bộ nhóm `l1_0001`–`l1_0146`, các câu "own" soạn từ trước khi có tính năng
  audio) không có trường `script` → nút nghe bị disable hoàn toàn trên web (không phải lỗi bitrate, mà
  là chưa từng có lời thoại). Đã tự soạn script 3-5 câu tiếng Anh tự nhiên cho cả 146 câu, giữ đúng đáp
  án `a` đã có sẵn trong data (không đổi đáp án, chỉ viết lời thoại dẫn tới đáp án đó).
- **Giọng nam/nữ xen kẽ**: trước đây Part 1/Part 4/Speaking P2 (1 người kể) luôn dùng 1 giọng nữ cố
  định (`en-GB-SoniaNeural`). Sửa `tools/gen_audio.py`: những phần này giờ xen kẽ nữ/nam theo chỉ số
  chẵn/lẻ của từng câu (Part 1, Part 4) hoặc từng bài (Speaking P2, 3 câu hỏi 1 bài dùng cùng 1 giọng
  để nhất quán người kể). Part 2 (4 người, đã xen kẽ Sonia/Ryan/Libby/Thomas) và Part 3 (hội thoại
  Man/Woman) giữ nguyên logic cũ vì đã có nam/nữ rồi.
- **Xoá toàn bộ + tạo lại**: xoá sạch `public/data/audio/` (332 file cũ) rồi chạy lại
  `tools/gen_audio.py` từ đầu → 478 file mới (283 l1 + 43 l2 + 14 l3 + 51 l4 + 87 s5, tăng từ 332 vì
  146 câu l1 giờ mới có audio lần đầu). Dung lượng vẫn 69MB (24kHz mono/36kbps đúng chuẩn).
- **QC bài tập thiếu đáp án/gợi ý**: kiểm tra toàn bộ `grammar.json` (598), `reading_p1-3.json`
  (18/84/52, kể cả các câu lồng trong `i[]`/`q[]`), `vocab_v1-4.json` (20×4) — không có câu nào thiếu
  đáp án (`a`) hay giải thích (`e`)/hướng dẫn (`instr`). `exams_writing_speaking.json` (16 đề) chỉ gồm
  câu hỏi mở (`x[]`) cho Speaking/Writing, không có đáp án cố định nên không áp dụng.
- **Phát hiện ngoài phạm vi**: `public/data/listening_extra.json` (23+4+57 mục "part1_chi_co_dap_an",
  "part3_can_ra_lai", "part4_chi_co_dap_an") là file nháp **không được code nào trong `src/` đọc tới**
  — không phải bài tập đang hiển thị trên web. Các mục này chỉ có đáp án/chủ đề ngắn, thiếu hẳn lời
  thoại/phương án nhiễu nên không thể tự soạn thành bài tập đầy đủ mà không bịa — **để nguyên, chưa xử
  lý**, báo lại chủ dự án quyết định (bổ sung tư liệu gốc hay xoá file nháp này).
- `check_data.py` (1389 id) và `npm run build` đều PASS sau khi đổi.

## Ghi chú vai trò
Từ 2026-12-10 quy ước là Claude chỉ làm BA/QC, Dev do Codex đảm nhiệm. Task này là ngoại lệ một lần:
chủ dự án yêu cầu Claude code trực tiếp vì Codex đang bận việc khác (convert text-to-voice). Các task
sau quay lại quy ước cũ trừ khi được yêu cầu lại.
