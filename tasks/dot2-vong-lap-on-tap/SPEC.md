# Đặc tả Đợt 2 — Vòng lặp ôn tập liên tục ở màn hình kết quả

Vai trò: BA / UI-UX Design (Claude Code). Trạng thái: **chưa code**, giao Dev (Codex) triển khai theo spec này.
Phạm vi (SA chốt): thêm nhóm nút hành động vòng lặp ngay tại màn hình kết quả (`finish()`), để làm liên tục nhiều lượt trên iPhone 15 Pro Max không cần quay về trang đầu; thêm `touch-action: manipulation` cho `button, select`.
Ràng buộc bất biến (ROLES.md/CLAUDE.md): HTML/CSS/JS thuần, không build, không CDN; không đổi `id` câu hỏi; không đổi khóa `aptis-g`; không tự đổi đáp án.

---

## PHẦN A — BA: Acceptance Criteria

### A1. 5 hành động ở màn hình kết quả

Hiện ngay dưới dòng điểm số (`<h1>Đúng X/Y</h1>`), **trước** phần liệt kê chi tiết từng câu, theo đúng thứ tự ưu tiên:

| # | Nút | Điều kiện hiện | Nguồn câu hỏi | Tính giờ |
|---|-----|------------------|----------------|----------|
| 1 | Làm lại câu vừa sai (X câu) | X > 0 (lần nộp vừa rồi có câu sai hoặc bỏ trống) | Đúng các câu sai/bỏ trống của **lần vừa nộp** | Không |
| 2 | Ôn kho câu sai (Y câu) | Y > 0 (sau khi đã cộng/trừ lần vừa nộp, kho `wrong` còn câu) | Toàn bộ kho `wrong` trong `aptis-g` (giống nút "Ôn câu sai" ở trang đầu) | Không |
| 3 | Làm đề mới (N câu) | Luôn hiện | Đề mới random, giữ đúng tỉ lệ đề/ngân hàng (`mix`) và tuỳ chọn ẩn gợi ý (`hide`) đang dùng | Có, 15 phút |
| 4 | Làm lại đúng đề này | Luôn hiện | Đúng tập câu hỏi vừa làm (cùng `id`, cùng số lượng), trộn lại thứ tự lựa chọn A/B/C và xoá hết đáp án cũ | Giữ như lần vừa làm (đề chính thức → có giờ 15 phút mới; Ôn câu sai → không giờ) |
| 5 | Về trang đầu | Luôn hiện, là nút phụ (ít nổi bật nhất) | — | — |

**AC-2.1** X đếm trên **đúng lần vừa nộp** (không phải toàn bộ kho `wrong`) — ví dụ làm "Ôn kho câu sai" 12 câu, nộp sai 3 → nút 1 hiện "Làm lại câu vừa sai (3 câu)", không phải 12.

**AC-2.2** Y đếm trên **kho `wrong` sau khi đã cập nhật** kết quả lần vừa nộp (đúng hành vi `finish()` hiện tại: câu đúng bị xoá khỏi `wrong`, câu sai/bỏ trống được thêm vào). Nếu Y = 0, ẩn nút 2 hoàn toàn (không hiện nút với số 0).

**AC-2.3** Nút 1 và nút 2 **không loại trừ nhau** — có thể cùng hiện nếu cả 2 điều kiện đúng, dù tập câu có thể trùng/lồng nhau (câu vừa sai luôn là tập con của kho `wrong` mới). Không cần gộp hay khử trùng — để người dùng tự chọn phạm vi ôn (vừa sai = hẹp/mới nhất, kho sai = rộng/toàn bộ).

**AC-2.4** Nút 3 ("Làm đề mới") dùng **đúng cấu hình `mix`/`hide`** người dùng đã chọn ở trang đầu trước khi bắt đầu phiên hiện tại (không reset về mặc định 10/15 câu, không bật lại "Ẩn gợi ý" nếu người dùng đã tắt).

**AC-2.5** Nút 4 ("Làm lại đúng đề này") giữ nguyên **chính xác tập câu hỏi** (cùng `id`, cùng độ dài, cùng thứ tự câu) vừa làm — chỉ trộn lại thứ tự hiển thị A/B/C và xoá sạch đáp án đã chọn, không đổi nội dung câu. Nếu đề vừa làm là đề chính thức (có giờ), bấm nút này cho **đồng hồ 15 phút mới** (không cộng dồn thời gian đã dùng). Nếu đề vừa làm là "Ôn câu sai" (không giờ), lần làm lại cũng không giờ.

**AC-2.6** Bấm bất kỳ nút 1–4 đều **bắt đầu phiên làm bài mới ngay tại chỗ** (vào thẳng màn hình câu hỏi, không quay qua trang đầu), và phiên mới này **tự động được tính năng "giữ bài đang làm" (Đợt 1) bảo vệ** như mọi phiên khác — tức nếu tải lại trang giữa lúc đang làm vòng lặp này, vẫn khôi phục được đúng như bình thường. Không cần code thêm gì riêng cho việc này nếu Dev gọi lại đúng hàm `start()` hiện có.

**AC-2.7** Màn hình kết quả **không tự xoá** sau khi hiện (không có số đếm ngược/tự chuyển màn) — người dùng chủ động bấm 1 trong 5 nút.

**AC-2.8** Không có hành động nào trong nhóm này làm thay đổi cách tính điểm, số câu, số lựa chọn (vẫn 25 câu / 3 lựa chọn cho đề chính thức) hay sửa đáp án có sẵn.

### A2. Hiệu ứng chạm nhanh (`touch-action: manipulation`)

**AC-2.9** Thêm `touch-action: manipulation` cho mọi `button` và `select` toàn app (CSS chung, không chỉ màn kết quả) — mục đích bỏ độ trễ 300ms double-tap-to-zoom của Safari khi chạm, giúp bấm liên tục mượt hơn khi vòng lặp ôn tập nhiều lần.

**AC-2.10** Không có tác dụng phụ: input/select vẫn hoạt động bình thường (focus, change), không bị chặn pinch-zoom toàn trang (chỉ chặn double-tap-zoom trên riêng các phần tử `button`/`select`).

---

## PHẦN B — UI/UX Spec (430×932, không rối mắt)

### B1. Vị trí khối nút vòng lặp trong màn kết quả

Thứ tự khối trong `finish()`, từ trên xuống — chèn khối mới **giữa** tiêu đề điểm và phần chi tiết từng câu:

```
┌ [safe-area top] ─────────────────────┐
│  Đúng 20/25                          │  ← h1, giữ nguyên
├───────────────────────────────────────┤
│  [ Làm lại câu vừa sai (5 câu) ]     │  ← .main, nổi bật nhất, chỉ hiện nếu X>0
│  [ Ôn kho câu sai (18 câu)    ]      │  ← button thường, chỉ hiện nếu Y>0
│  [ Làm đề mới (25 câu)        ]      │  ← button thường
│  [ Làm lại đúng đề này        ]      │  ← button thường
│  ───────────────────────────         │  ← khoảng cách rõ, tách nhóm chính / phụ
│  [ Về trang đầu ]                     │  ← nút phụ, nhỏ/nhạt hơn (class .ghost)
├───────────────────────────────────────┤
│  Câu 1 · Sai · [chủ điểm]            │  ← phần chi tiết từng câu, giữ nguyên
│  ...                                  │
└ [safe-area bottom] ───────────────────┘
```

- Gom 5 nút vào **1 `.card`** duy nhất (không tách nhiều card nhỏ) để không rối mắt và không chiếm quá nhiều chỗ trước khi vào phần review — đúng tinh thần "gọn".
- 4 nút đầu xếp **dọc, full-width, mỗi nút 1 dòng** (không xếp ngang 2 nút/dòng) — vì nhãn nút có số đếm dài ("Làm lại câu vừa sai (5 câu)"), xếp ngang trên 430px sẽ bị bóp chữ/xuống dòng xấu.
- Nút "Về trang đầu" tách ra khỏi nhóm 4 nút chính bằng khoảng cách lớn hơn (margin-top ≥16px) hoặc một đường kẻ mảnh (`border-top`), để không bị bấm nhầm khi người dùng đang bấm liên tục các nút vòng lặp phía trên.

### B2. Phân cấp thị giác

- Nút 1 (Làm lại câu vừa sai): dùng class `.main` hiện có (nền `--acc`) — là hành động được kỳ vọng nhiều nhất sau khi nộp bài sai.
- Nút 2–4: dùng style `button` mặc định (nền `--card`, viền `--line`) — ngang hàng nhau về độ nổi bật, phân biệt bằng nội dung chữ.
- Nút 5 (Về trang đầu): thêm class mới `.ghost` — chữ màu `--mute`, không viền hoặc viền nhạt, nền trong suốt, để rõ là hành động "thoát khỏi vòng lặp" chứ không phải tiếp tục ôn tập.

CSS thêm (bổ sung vào khối `<style>` hiện có):

```css
button,select{touch-action:manipulation}
.ghost{background:transparent;border-color:transparent;color:var(--mute)}
.loop{display:flex;flex-direction:column;gap:8px}
.loop .ghost{margin-top:8px}
```

- Dùng `.loop` cho khối chứa 5 nút (flex-column, gap 8px) — nhất quán cách dùng `flex`/`gap` đã có ở `.row`, không cần thêm khái niệm layout mới.
- Vẫn giữ `min-height:44px` (đã có từ Đợt 1) cho mọi nút trong `.loop`, kể cả `.ghost` — nút phụ vẫn phải đủ vùng chạm 44px, chỉ nhạt về màu, không nhỏ về kích thước.

### B3. Nội dung nhãn nút (tiếng Việt, ngắn gọn)

- `Làm lại câu vừa sai (${X} câu)`
- `Ôn kho câu sai (${Y} câu)`
- `Làm đề mới (${N} câu)` — dùng biến `N` có sẵn (25), không ghi số cứng để nhất quán nếu sau này đổi.
- `Làm lại đúng đề này`
- `Về trang đầu`

Không thêm icon/emoji (giữ đúng phong cách chữ-thuần hiện có của app).

---

## PHẦN C — Hợp đồng dữ liệu/logic cho Dev (gợi ý triển khai, không bắt buộc cách viết)

Trong `finish()`, **trước khi** ghi đè `$.innerHTML`, cần giữ lại tham chiếu tới phiên vừa hoàn thành (vì `S` sẽ bị gán lại khi bấm nút vòng lặp gọi `start()`):

```js
const justWrongList = S.list.filter((q,i)=>!res[i]);      // X = justWrongList.length
const timedJustNow   = !!S.end;                             // để nút 4 giữ đúng có/không giờ
const sameList        = S.list;                              // để nút 4 dùng lại nguyên tập câu
```

- `w` (kho `wrong` sau cập nhật, biến đã có sẵn trong `finish()`) dùng trực tiếp cho Y: `const bank = ALL.filter(q=>w.has(q.id))`.
- Nút 1: `start(justWrongList, false)` — không cần shuffle thêm vì thứ tự không quan trọng với vài câu; có thể `shuffle(justWrongList)` cho tự nhiên (không bắt buộc).
- Nút 2: `start(shuffle(bank).slice(0,N), false)` — giống đúng logic nút "Ôn câu sai" ở `home()`, chỉ khác nguồn gọi.
- Nút 3: `start(shuffle([...pool('de').slice(0,mix),...pool('bank').slice(0,N-mix)]),true)` — tái dùng y nguyên logic trong `home()`'s nút "go" (có thể tách thành hàm chung `newExam()` để không lặp code 2 nơi, nhưng không bắt buộc).
- Nút 4: `start(sameList, timedJustNow)` — `start()` đã tự `shuffle([0,1,2])` lại cho từng câu và reset `ans=[]`, `end` tính lại từ `Date.now()` nếu `timedJustNow` — không cần code thêm gì đặc biệt.
- Nút 5: `home()` như cũ.
- Không cần gọi `discard()` trước khi bấm nút 1–4: `start()` đã tự gọi `persist()` ghi `d.inprogress` mới, tự nhiên ghi đè bản cũ (đã bị `finish()` xoá) — không có rủi ro dữ liệu rác.

---

## Việc QC cần kiểm sau khi Dev triển khai
1. Nộp bài với số câu sai khác 0 và bằng 0 → kiểm nút 1 hiện/ẩn đúng theo AC-2.1/AC-2.2.
2. Làm sạch hết `wrong` (sửa hết câu sai qua vài vòng) → kiểm nút 2 tự ẩn khi Y=0.
3. Đổi `mix`/`hide` ở trang đầu trước khi vào đề → nộp bài → bấm "Làm đề mới" → xác nhận đề mới vẫn theo đúng tỉ lệ/ẩn gợi ý đã chọn (AC-2.4).
4. Bấm "Làm lại đúng đề này" từ 1 đề có giờ → xác nhận đồng hồ chạy lại đúng 15:00 (không cộng dồn); từ phiên "Ôn câu sai" → xác nhận không có đồng hồ (AC-2.5).
5. Bấm bất kỳ nút 1–4 rồi tải lại trang giữa lúc làm → xác nhận tính năng khôi phục Đợt 1 vẫn hoạt động đúng cho vòng lặp mới (AC-2.6).
6. Trên 430×932: khối 5 nút không bị rối, nút "Về trang đầu" rõ ràng tách biệt về thị giác, không bấm nhầm khi thao tác liên tục 1 tay.
7. Double-tap nhanh vào nút không bị Safari zoom trang (AC-2.9), pinch-zoom toàn trang vẫn hoạt động bình thường (AC-2.10).
