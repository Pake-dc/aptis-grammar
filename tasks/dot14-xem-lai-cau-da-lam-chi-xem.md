# Dot 14 — Thêm nút "Xem lại câu đã làm" (chỉ xem, không sửa được)

## Yêu cầu
Người dùng: "thêm 1 nút xem lại được không nhỉ, kiểu như bấm next qua nhưng vẫn
back lại để xem lại nhưng chỉ xem chứ không sửa được".

Khác với nút "Câu trước" cũ (cho sửa lại đáp án, thực sự lùi vị trí làm bài
`run.i`), nút mới chỉ xem lại các câu đã trả lời trong phần hiện tại, không
cho đổi đáp án, và không làm mất vị trí đang làm.

## Thay đổi code

- `src/components/QuestionBody.tsx`: thêm prop `locked?: boolean`, tính
  `effRev = rev || Boolean(locked)` dùng riêng để tắt tương tác (input/select/
  nút chọn/chạm xếp câu r2/AiSendHelp/ScoreInput) — **không** đụng tới các khối
  hiện đáp án đúng/giải thích (`why`, `TranscriptBox`...), những khối đó vẫn
  chỉ bật theo `rev` gốc. Nhờ vậy "khoá không sửa" và "hiện đáp án" tách biệt
  hoàn toàn — xem lại giữa bài thi không bị lộ đáp án đúng.
- `src/components/Runner.tsx`: thêm state `reviewIdx: number | null`.
  - Nút "Câu trước" cũ bị thay bằng "Xem lại câu đã làm" → `setReviewIdx(run.i - 1)`,
    không đổi `run.i`.
  - Khi `reviewIdx !== null`: hiện `QuestionBody` của câu đó với `rev={false}
    locked`, có thẻ "Đang xem lại · không sửa được", nút Câu trước/Câu sau để
    lướt qua các câu *đã làm* (giới hạn `0..run.i-1`), và nút "Quay lại làm
    tiếp" → `setReviewIdx(null)` để về đúng câu đang làm, không mất tiến trình.
  - `reviewIdx` tự reset về `null` khi đổi phần (`run.s` đổi) để không bị kẹt
    review của phần cũ.

## Kiểm tra

- `npx tsc -b`, `npm run build`, `python3 tools/check_data.py`: PASS (1608 id,
  không đổi gì về dữ liệu — chỉ sửa logic).
- Test tự động bằng Chrome headless (CDP), 2 kịch bản:
  1. **MCQ (Ngữ pháp)**: trả lời Q1 chọn "where" → Tiếp theo sang Q2 → "Xem lại
     câu đã làm" → đúng câu Q1 hiện lại, đáp án "where" vẫn giữ trạng thái
     chọn (`opt sel`), cả 3 lựa chọn đều `disabled: true`; bấm thử lựa chọn
     khác không có tác dụng (className không đổi); "Quay lại làm tiếp" →
     đúng về lại Q2 đang làm (sống, chưa trả lời).
  2. **Đọc Part 2 (chạm-xếp câu, dạng `r2`)**: vào phần "Tính liên kết văn
     bản", làm Q1 → Tiếp theo sang Q2 → "Xem lại câu đã làm" → khu vực câu
     nguồn còn lại (pool) **bị ẩn hoàn toàn**, các ô xếp không còn icon
     kéo-thả (`⠿`) — đúng hành vi mong đợi (không cho chạm/sửa lại thứ tự);
     "Quay lại làm tiếp" → về lại đúng Q2 đang làm.

## Trạng thái
QC — đã test cả 2 dạng câu hỏi chính (chọn 1 đáp án và chạm-xếp câu) bằng
Chrome headless tự động, PASS cả hai. Code trực tiếp bởi Claude (Codex đang
bận). Chưa test cảm nhận thật trên điện thoại.
