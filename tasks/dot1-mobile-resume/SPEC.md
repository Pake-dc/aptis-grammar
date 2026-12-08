# Đặc tả Đợt 1 — Mobile UI/UX & Giữ bài đang làm

Vai trò: BA / UI-UX Design (Claude Code). Trạng thái: **chưa code**, giao cho Dev (Codex) triển khai theo spec này.
Phạm vi: 2 mục tiêu SA đã chốt — (1) Tối ưu UI/UX Mobile & Add-to-Home-Screen cho iPhone 15 Pro Max; (2) Giữ bài đang làm khi tải lại trang (mục 5, SPEC.md).
Ràng buộc bất biến (theo ROLES.md/CLAUDE.md): HTML/CSS/JS thuần, không build, không CDN; không đổi `id` câu hỏi; không đổi khóa localStorage `aptis-g`; server chỉ phục vụ `public/`.

---

## PHẦN A — BA: Acceptance Criteria

### A1. Mục tiêu 1 — Mobile UI/UX & Add-to-Home-Screen (iPhone 15 Pro Max, 430×932, iOS Safari)

**AC-1.1 Safe area**
- Khi mở app (cả trong Safari và sau khi "Thêm vào màn hình chính"), nội dung không bị Dynamic Island che ở trên, không bị Home Indicator che ở dưới.
- Vùng nút điều hướng dưới cùng (Câu trước/Câu sau/Nộp bài) luôn có khoảng đệm ≥ khoảng an toàn đáy, chạm được ngay cả khi thanh Home Indicator hiện.

**AC-1.2 Add to Home Screen**
- Sau khi thêm vào màn hình chính, app mở full-screen, không hiện thanh địa chỉ Safari, có icon riêng (không phải icon trang trắng mặc định).
- Thanh trạng thái (status bar) có màu phù hợp sáng/tối, không đè chữ trắng lên nền trắng hoặc ngược lại.
- Tên hiển thị dưới icon ngắn gọn, đúng tiếng Việt không dấu lỗi font (ví dụ "Aptis Grammar").

**AC-1.3 Vùng chạm & cỡ chữ**
- Mọi nút bấm, lựa chọn đáp án, ô số thứ tự câu trong lưới điều hướng có vùng chạm tối thiểu 44×44px.
- Cỡ chữ của input/select/button ≥ 16px để Safari iOS không tự zoom khi focus.
- Khoảng cách giữa 2 nút liền kề ≥ 8px để tránh bấm nhầm bằng ngón tay cái.

**AC-1.4 Thanh điều hướng 1 tay**
- 3 nút Câu trước / Câu sau / Nộp bài nằm ở vùng dễ bấm bằng ngón cái khi cầm điện thoại 1 tay (phần dưới màn hình), không nằm sát mép trên.
- Nút "Nộp bài" có màu nhấn khác biệt, không đứng cạnh "Câu sau" theo cách dễ bấm nhầm (có khoảng cách hoặc phân nhóm rõ).
- Khi cuộn xem lưới câu hỏi (grid 25 ô), thanh điều hướng vẫn trong tầm bấm 1 tay mà không phải cuộn lại lên.

**AC-1.5 Dark Mode**
- App tự chuyển theo cài đặt hệ thống iOS (Sáng/Tối), không cần nút gạt riêng (đã có qua `prefers-color-scheme`, giữ nguyên hành vi, chỉ kiểm thử lại sau khi đổi CSS layout).
- Trong cả 2 chế độ, độ tương phản chữ/nền đủ đọc (không chữ xám nhạt trên nền xám nhạt).

### A2. Mục tiêu 2 — Giữ bài đang làm khi tải lại trang

**Luồng chuẩn:**
1. Người dùng đang làm đề (đã bấm "Bắt đầu làm đề" hoặc "Ôn câu sai"), đã trả lời 0 hoặc nhiều câu, **chưa nộp bài**.
2. Người dùng tải lại trang / đóng và mở lại tab / app bị iOS giải phóng khỏi RAM rồi mở lại.
3. App phát hiện có bài đang làm dở trong `localStorage['aptis-g']` → hỏi người dùng tiếp tục hay bỏ.

**AC-2.1 Phát hiện & khôi phục**
- Khi tải lại trang giữa lúc đang làm đề, app không tự quay về màn hình đầu một cách im lặng — phải cho người dùng chọn "Tiếp tục bài đang làm" hoặc "Bỏ, về trang đầu".
- Nếu chọn tiếp tục: khôi phục đúng danh sách câu hỏi (theo `id`, giữ nguyên thứ tự), đúng thứ tự lựa chọn A/B/C đã trộn trước đó (không trộn lại), đúng các câu đã trả lời, đúng câu đang xem (vị trí hiện tại), đúng thời gian còn lại của đồng hồ (không reset về 15:00).
- Nếu chọn bỏ: xoá dữ liệu bài đang làm, về màn hình đầu, không ảnh hưởng `wrong`/`history`.

**AC-2.2 Đếm ngược thời gian**
- Thời gian còn lại tính theo thời điểm kết thúc tuyệt đối (`end = Date.now() + 15*60000` tại lúc bắt đầu), không theo "còn bao nhiêu giây" lưu tĩnh — để khi tải lại sau một khoảng thời gian, đồng hồ hiển thị đúng thời gian thật đã trôi qua, không bị "đứng yên" hoặc cộng ngược thời gian offline.
- Nếu khi khôi phục mà thời gian đã hết (người dùng rời đi quá 15 phút): app tự nộp bài ngay bằng dữ liệu đã lưu (không cho vào lại màn hình làm bài), giống hành vi hết giờ khi đang mở app.
- Bài "Ôn câu sai" không tính giờ (`timed=false`) → không áp dụng tự nộp khi hết giờ, nhưng vẫn khôi phục được vị trí/đáp án đã làm.

**AC-2.3 Thoát / Nộp bài**
- Bấm "Thoát" giữa bài làm: xoá dữ liệu bài đang làm khỏi `aptis-g`, về màn hình đầu. (Thoát = huỷ bài, không tính là nộp, không lưu vào `history`.)
- Bấm "Nộp bài" (sau khi xác nhận nếu còn câu trống) hoặc tự nộp khi hết giờ: xoá dữ liệu bài đang làm khỏi `aptis-g` ngay khi vào màn hình kết quả, ghi `wrong`/`history` như hiện tại.
- Ở màn hình kết quả (đã nộp), tải lại trang không được hỏi "tiếp tục bài đang làm" — vì bài đã kết thúc. (Màn kết quả không cần khôi phục, người dùng có thể bấm "Về trang đầu" lại.)

**AC-2.4 Không phá dữ liệu cũ**
- Trường mới cho bài đang làm là một khoá riêng trong object `aptis-g` (ví dụ `inprogress`), tách biệt hoàn toàn khỏi `wrong` (mảng id câu sai) và `history` (mảng lịch sử điểm) đã có.
- Dữ liệu `inprogress` hỏng/không đọc được (JSON lỗi, thiếu field, câu `id` không còn tồn tại trong `questions.js`) → app coi như không có bài đang làm, vào thẳng màn hình đầu, không crash, không hiện hỏi khôi phục.
- Sau khi nâng cấp, người dùng cũ có `aptis-g` chỉ chứa `wrong`/`history` (chưa có `inprogress`) vẫn dùng app bình thường.

**AC-2.5 Chuẩn đề Aptis (không đổi)**
- Vẫn giữ 25 câu / 3 lựa chọn / 15 phút cho đề chính thức như hiện tại — tính năng khôi phục không làm thay đổi số câu, số lựa chọn, hay cách chấm điểm.

---

## PHẦN B — UI/UX Spec cho iPhone 15 Pro Max (430×932)

### B1. Meta & iOS

Thêm vào `<head>` của `public/index.html`:

```html
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#f4f5f8" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#12141c" media="(prefers-color-scheme: dark)">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Aptis Grammar">
<link rel="apple-touch-icon" href="icon-180.png">
```

- `icon-180.png` (180×180, nền đặc, không bo góc — iOS tự bo) đặt tại `public/icon-180.png`. Nếu chưa có icon thiết kế, dùng icon tạm chữ "AG" trên nền `--acc` (#3d3aa8), QC sẽ thay sau.
- Màu `theme-color` lấy đúng theo biến `--bg` sáng/tối hiện có trong CSS, để thanh trạng thái/khung Safari đồng bộ nền app — không cần thêm biến mới.
- Không thêm `manifest.webmanifest` (giữ đơn giản, không build) — meta tag `apple-*` đã đủ cho add-to-home-screen trên iOS Safari.

### B2. Safe-area trong CSS

```css
body{
  padding-top:env(safe-area-inset-top);
  padding-bottom:env(safe-area-inset-bottom);
  padding-left:env(safe-area-inset-left);
  padding-right:env(safe-area-inset-right);
}
```

- Thanh điều hướng dưới (`.row` chứa Câu trước/Câu sau và Thoát/Nộp bài) cần thêm đệm riêng để không dính sát Home Indicator khi app chạy full-screen (đã thêm home-screen):
  `padding-bottom: calc(12px + env(safe-area-inset-bottom))` cho khối chứa nút cuối cùng trên mỗi màn hình.
- Không cần `position:fixed` cho thanh điều hướng — giữ layout cuộn tự nhiên như hiện tại (đơn giản, đúng tinh thần "không build/không phức tạp"), chỉ đảm bảo đệm an toàn ở cuối trang.

### B3. Vùng chạm & cỡ chữ

- Giữ `font:16px/1.55` ở `body` (đã đạt chuẩn ≥16px, không đổi).
- `button,select` hiện có `padding:11px 14px` + line-height 1.55 → chiều cao thực tế khoảng 42–44px; **tăng thành `padding:12px 14px`** để chắc chắn đạt ≥44px chiều cao chạm trên mọi nút (main, opt, grid, prev/next/quit/end).
- Riêng ô số trong lưới điều hướng 25 câu (`.grid button`, hiện `padding:8px 0`, kích thước ô theo `minmax(40px,1fr)`): tăng lên **`minmax(44px,1fr)`** và `padding:10px 0` để đạt tối thiểu 44×44px, tránh bấm nhầm số câu liền kề trên màn 430px rộng (25 ô ÷ hàng ~6-7 ô/hàng).

### B4. Thanh điều hướng 1 tay (màn làm bài)

Bố cục màn hình làm bài, từ trên xuống (không đổi thứ tự khối, chỉ chỉnh khoảng cách/safe-area):

```
┌ [safe-area top] ───────────────────┐
│ Câu 3/25                  12:45    │  ← .row đầu, không cần to, không phải vùng bấm chính
├─────────────────────────────────────┤
│  [Câu hỏi]                         │  ← .card, nội dung câu + 3 đáp án A/B/C
│  A. ...                            │
│  B. ...                            │
│  C. ...                            │
├─────────────────────────────────────┤
│ [Câu trước]        [Câu sau]       │  ← .row, 2 nút chia đôi chiều ngang, dễ bấm ngón cái
├─────────────────────────────────────┤
│ 1 2 3 4 5 6 7 ... 25 (lưới)        │  ← .grid, cuộn trong card nếu cần, không phải vùng bấm ưu tiên
├─────────────────────────────────────┤
│ [Thoát]              [Nộp bài]     │  ← .row cuối, nút Nộp bài tách biệt rõ (màu --acc), có safe-area-bottom
└ [safe-area bottom] ─────────────────┘
```

- Giữ đúng thứ tự khối hiện tại trong `show()` (câu hỏi → prev/next → grid → quit/end) — đây đã là bố cục hợp lý cho 1 tay vì 2 cặp nút quan trọng nhất (chuyển câu, nộp bài) nằm ở phần dưới màn hình, nơi ngón cái dễ chạm khi cầm điện thoại lớn (15 Pro Max cao 932px).
- Chỉ cần: (a) tăng khoảng cách giữa nút "Nộp bài" và "Câu sau" phía trên nó — hiện 2 `.row` liền nhau có `margin:12px 0` của `.card`/khối giữa đủ tách, giữ nguyên; (b) đệm an toàn đáy như B2.
- Không di chuyển "Nộp bài" lên trên cùng — giữ dưới cùng để tránh bấm nhầm khi đang cuộn xem lưới câu.

### B5. Màn hình khôi phục bài đang làm (mới)

Khi app phát hiện `inprogress` hợp lệ lúc tải trang, **trước khi** vào lại màn hình đầu hoặc màn làm bài, hiện màn hình xác nhận:

```
┌─────────────────────────────────────┐
│  Bạn có bài đang làm dở              │
│                                       │
│  Câu 8/25 · còn 06:42                │
│  (hoặc "Ôn câu sai · câu 3/12"       │
│   nếu không tính giờ)                │
│                                       │
│  [ Tiếp tục làm bài ]  ← nút .main   │
│  [ Bỏ, làm đề mới ]    ← nút thường  │
└─────────────────────────────────────┘
```

- Đây là 1 màn hình riêng (không phải modal/overlay), dùng lại class `.card`, nút `.main` cho hành động chính "Tiếp tục làm bài" — nhất quán với style hiện có (không thêm overlay/dialog mới để giữ đơn giản).
- Nút "Tiếp tục làm bài" to, ở trên, vì đây là hành động mong đợi nhiều hơn. Nút "Bỏ, làm đề mới" nhỏ hơn/nhạt hơn, ở dưới, có thể cần xác nhận phụ (ví dụ đổi label tạm thời giống cơ chế "bấm lần nữa để nộp" đã có ở nút Nộp bài) để tránh bấm nhầm mất bài đang làm.
- Nếu hết giờ ngay tại thời điểm phát hiện (AC-2.2), **không hiện màn hình này** — tự nộp bài và vào thẳng màn kết quả.

### B6. Dark Mode

- Không cần thêm biến màu mới cho màn hình khôi phục (B5) — dùng lại `--card/--line/--ink/--mute/--acc` hiện có, tự động đúng sáng/tối.
- Icon add-to-home-screen (B1) nên có nền đặc (không trong suốt) để hiển thị ổn định bất kể hệ thống sáng/tối — không phụ thuộc CSS biến.

---

## PHẦN C — Gợi ý schema dữ liệu cho Dev (không bắt buộc cách đặt tên, chỉ mô tả hợp đồng dữ liệu)

Thêm 1 khoá mới trong object lưu ở `localStorage['aptis-g']`, song song với `wrong`/`history` hiện có:

```js
d.inprogress = {
  ids:   [12, 345, 67, ...],   // id câu hỏi theo đúng thứ tự đang làm (map lại từ ALL theo id, không lưu nguyên câu hỏi để tránh phình dữ liệu nếu questions.js đổi)
  order: [[1,0,2], [0,2,1], ...], // thứ tự A/B/C đã trộn cho từng câu, theo index gốc trong q.o
  ans:   [1, undefined, 0, ...],  // đáp án người dùng đã chọn theo index gốc, giống mảng S.ans hiện tại
  i:     7,                        // câu đang xem
  end:   1234567890123,            // Date.now() tại thời điểm hết giờ tuyệt đối, 0 nếu không tính giờ (redo)
  timed: true
}
```

- Lưu lại mỗi lần người dùng trả lời 1 câu hoặc chuyển câu (không cần debounce phức tạp — ghi localStorage đồng bộ như `save()` hiện tại là đủ nhẹ).
- Khi khôi phục: map `ids` → tìm lại object câu hỏi đầy đủ từ `ALL` theo `id` (để lấy nội dung câu/đáp án mới nhất nếu `questions.js` có sửa nội dung nhưng giữ `id`); nếu 1 id không tìm thấy trong `ALL` → coi `inprogress` không hợp lệ, bỏ qua (theo AC-2.4).
- Xoá `d.inprogress` (set `undefined`/xoá key, không set `null` để tránh phình JSON) khi: bấm "Thoát", bấm "Nộp bài", tự nộp khi hết giờ, hoặc người dùng chọn "Bỏ, làm đề mới" ở màn hình khôi phục.

---

## Việc QC cần kiểm sau khi Dev triển khai
1. `python tools/check_data.py` nếu có đụng tới `questions.js` (không nên cần cho đợt này).
2. Trên viewport 430×932 (hoặc thiết bị thật): safe-area trên/dưới, add-to-home-screen icon + full-screen + theme-color, vùng chạm nút/grid ≥44px, không bị zoom khi focus select.
3. Giả lập "tải lại giữa bài": reload khi đang làm câu giữa đề, khi đã gần hết giờ (test cả case hết giờ trong lúc tắt app), khi đang làm "Ôn câu sai". Kiểm tra `wrong`/`history` cũ (tạo sẵn trước khi test) không bị mất sau các thao tác trên.
4. Thoát/Nộp bài sau khi khôi phục → `inprogress` phải bị xoá khỏi `localStorage['aptis-g']` (kiểm bằng DevTools/Web Inspector qua Mac kết nối iPhone, hoặc Safari desktop giả lập).
