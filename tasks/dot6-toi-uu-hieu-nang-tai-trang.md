# Đợt 6 — Tối ưu hiệu năng tải trang (4 điểm, đã xác minh thực tế)

Vai trò: BA/QC (Claude Code). Trạng thái: **chưa code**, giao Dev (Codex). Đây là phần việc tiếp theo
của [dot5-hieu-nang-tai-trang.md](dot5-hieu-nang-tai-trang.md) — 2 biện pháp của đợt 5 (bỏ cache audio
trong SW, preconnect font) vẫn giữ nguyên, 4 điểm dưới đây bổ sung thêm, không thay thế.

Góp ý kỹ thuật do chủ dự án gửi; đã tự kiểm chứng lại từng điểm trong code hiện tại (không chép nguyên
văn mà không xác minh) — số liệu dưới đây là số đo thật, không phải số đoán.

---

## 1. `public/sw.js` — Network-First cho mọi file, kể cả JS/CSS/JSON đã có hash cố định

**Đã xác minh:** `public/sw.js` hiện tại (sau đợt 5) vẫn `fetch(e.request)` ra mạng trước cho **mọi**
request cùng origin trừ audio, chỉ fallback cache khi mất mạng (`.catch(() => caches.match(...))`).
Vite đặt tên file JS/CSS kèm hash nội dung (ví dụ `index-DWLREcDt.js`) — nội dung đổi thì tên file đổi,
nên các file này **không bao giờ cần network-first**, cache-first là an toàn tuyệt đối. CDN GitHub Pages
chỉ giữ cache 10 phút (`cache-control: max-age=600`, đã đo ở đợt 5), nên quay lại sau >10 phút rảnh tay
dễ gặp lại 1 lần tải chậm do cache-miss CDN.

**AC-6.1** `/assets/*.js`, `/assets/*.css` (tên file có hash, bất biến theo nội dung): dùng **Cache-First**
— nếu đã có trong Cache Storage, trả ngay, không gọi mạng; chỉ fetch mạng khi chưa có trong cache.

**AC-6.2** `/data/*.json`: dùng **Stale-While-Revalidate** — trả ngay bản cache nếu có (hiển thị tức
thì), đồng thời âm thầm fetch bản mới ghi đè cache cho lần sau. Lưu ý: các JSON này **không có hash
trong tên file** (ví dụ `listening_p1.json` cố định tên) — nếu BA/Dev cập nhật nội dung JSON (thêm câu
hỏi mới), SWR vẫn đảm bảo người dùng thấy bản mới ở lần mở tiếp theo, không bị kẹt mãi với bản cũ.

**AC-6.3** `index.html` (và `./` — index.html là entry chính): Network-First nhưng có **timeout ngắn
~1.5s**, hết hạn thì fallback ngay về bản cache (nếu có) thay vì tiếp tục chờ mạng — áp dụng
`Promise.race` giữa `fetch()` và 1 timer. Nếu không có cache (lần đầu mở) thì vẫn phải chờ mạng bình
thường, không có gì để fallback.

**AC-6.4** Đổi `CACHE` version string (ví dụ `'aptis-shell-v4'`) để buộc activate xoá cache cũ, tránh
lẫn lộn hành vi cache cũ/mới.

## 2. `index.html` — Google Fonts vẫn chặn render dù đã có `preconnect`

**Đã xác minh:** dòng
`<link href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:..." rel="stylesheet" />` vẫn là
`rel="stylesheet"` thường — trình duyệt vẫn phải tải xong CSS này rồi mới render trang, bất kể đã có
`preconnect` ở 2 dòng trên (preconnect chỉ rút ngắn thời gian DNS/TLS, không loại bỏ việc chặn render).

**AC-6.5** Đổi sang kiểu tải không chặn render, ví dụ:
```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap" media="print" onload="this.media='all'" />
<noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@400;500;600;700;800&display=swap" /></noscript>
```
Trang hiện chữ ngay bằng font hệ thống, font Be Vietnam Pro load xong thì áp dụng sau (không giật layout
nhiều vì đã có `font-display: swap` trong URL Google Fonts).

## 3. Mở 1 kỹ năng là tải JSON của **toàn bộ Part** trong kỹ năng đó cùng lúc

**Đã xác minh:** `src/App.tsx` dòng ~83-93, `useEffect` phụ thuộc `sk` gọi
`Promise.all(ps.map(... (await getTopics(t)).length))` cho **mọi** part thuộc kỹ năng đang mở, chỉ để
lấy `partCounts[t]` hiển thị "X chủ đề" trên mỗi nút. Đo thực tế dung lượng JSON phải tải cho mỗi kỹ
năng (cộng dồn các part cùng `k`):

| Kỹ năng | Các file JSON | Tổng dung lượng |
|---|---|---|
| Đọc (r) | reading_p1/p2/p3.json | **275 KB** |
| Nghe (l) | listening_p1/p2/p3/p4.json | **332 KB** |
| Từ vựng (v) | vocab_v1/v2/v3/v4.json | 105 KB |
| Ngữ pháp (g) | grammar.json | 175 KB |

→ Bấm vào "Nghe" là tải ngay 332 KB JSON chỉ để đếm số lượng, trước khi người dùng chọn Part nào.

**AC-6.6** Tạo 1 file metadata nhẹ tĩnh (ví dụ `public/data/part_counts.json`, sinh lúc build hoặc lúc
cập nhật data bằng 1 script nhỏ, không phải tay) chứa số lượng chủ đề/bộ đề của mỗi `PartCode` — app chỉ
tải file nhẹ này (vài trăm byte) khi mở màn hình kỹ năng, **không** gọi `getTopics()` cho từng part nữa
ở bước này.

**AC-6.7** `getTopics(t)` (tải JSON đầy đủ của 1 part) chỉ gọi khi người dùng **thực sự bấm vào** đúng
Part đó (hành vi hiện tại của `useEffect` phụ thuộc `part` ở dòng ~95-109 — giữ nguyên, không đổi).

**AC-6.8** Nếu sau này data part thay đổi (thêm/bớt câu), file metadata tĩnh phải có cách tự cập nhật
theo (ví dụ sinh ra từ 1 script Python trong `tools/`, chạy cùng lúc với `check_data.py`) — không để
số liệu hiển thị bị lệch so với dữ liệu thật do quên cập nhật tay.

## 4. Audio quá nặng: 44.1 kHz / 96 kbps cho giọng nói mono

**Đã xác minh:** `tools/gen_audio.py` dòng 79-80 dùng `ffmpeg -c:a aac -b:a 96k` (và bước trung gian
`-ar 44100 -ac 1`, đã mono sẵn). File `l2_0024.m4a` thực tế **2.67 MB**, 44100 Hz, AAC 87 kb/s thực đo
(gần mức khai 96k), dài ~4 phút — bitrate này dư thừa nhiều so với nhu cầu nghe rõ giọng nói đơn kênh.
Tổng `public/data/audio/` hiện **178 MB** (272 file).

**AC-6.9** Đổi tham số encode trong `gen_audio.py`: `-ar 24000` (hoặc giữ nguyên nếu edge-tts source
không hỗ trợ resample sạch, Dev tự kiểm tra chất lượng) + `-b:a 36k` (AAC mono), hoặc chuyển sang
`.mp3` mono 48 kbps nếu nghe thử thấy ổn hơn — **phải nghe thử A/B vài file trước/sau khi đổi** để đảm
bảo giọng vẫn nghe rõ, không méo, không rè trước khi áp dụng hàng loạt (đừng chỉ tin số bitrate).

**AC-6.10** Sau khi chốt tham số, **xoá toàn bộ `public/data/audio/*.m4a` cũ và chạy lại
`tools/gen_audio.py`** để tạo lại toàn bộ 272 file theo chuẩn mới (giống cách đã làm ở lần đổi sang
edge-tts trước đây) — không sửa tay từng file. Mục tiêu giảm từ 178 MB xuống khoảng 60-70 MB.

**AC-6.11** Cập nhật `CLAUDE.md` (dòng ghi chuẩn audio) với thông số bitrate/sample rate mới, để các lần
tạo audio sau này (bài mới) theo đúng chuẩn nhẹ, không quay lại 96 kbps.

---

## Việc QC cần kiểm sau khi Dev triển khai
1. Mở DevTools → Network: file JS/CSS có `(from ServiceWorker)` ngay cả khi tắt mạng tạm thời (sau lần
   đầu đã cache) — xác nhận AC-6.1 cache-first hoạt động.
2. Sửa 1 giá trị trong 1 file JSON bất kỳ, deploy lại, mở lại trang (đã có cache cũ) → vẫn thấy nội
   dung cũ hiện ngay lập tức, nhưng tải lại lần 2 đã thấy bản mới (AC-6.2 SWR).
3. Dùng Network throttling "Slow 3G" trong DevTools, mở trang lần đầu (chưa có cache) → không bị treo
   màn trắng quá ~1.5-2s trước khi có fallback hoặc nội dung (AC-6.3).
4. Mở màn hình Nghe/Đọc → kiểm tra tab Network, xác nhận **không** có request tải toàn bộ
   `listening_p1.json`/`listening_p2.json`/... ngay khi vừa mở màn hình kỹ năng, chỉ có 1 file metadata
   nhỏ (AC-6.6/6.7).
5. Nghe thử vài file audio sau khi encode lại (ít nhất 1 file mỗi part l1-l4, s5) trên loa điện thoại
   thật — xác nhận giọng vẫn rõ, không méo/rè (AC-6.9).
6. `du -sh public/data/audio` sau khi tạo lại — xác nhận giảm đáng kể so với 178 MB hiện tại.
7. `python3 tools/check_data.py` và `npm run build` pass.

## Kết quả triển khai 2026-12-11

- `public/sw.js` dùng cache-first cho JS/CSS có hash, stale-while-revalidate cho JSON, network-first có fallback cache sau 1,5 giây cho HTML. Cache là `aptis-shell-v4`. Lúc cài đặt, SW lưu cùng HTML và đúng hai asset có hash mà HTML tham chiếu để tránh trang trắng nếu mất mạng ngay sau lần mở đầu. Đã xử lý `Vary: Origin` ở request module.
- `index.html` tải Google Fonts bằng `media="print"` rồi chuyển sang `all` khi tải xong; có đường dự phòng `<noscript>`.
- `tools/gen_part_counts.mjs` dùng chính `getTopics()` của app để sinh `public/data/part_counts.json` lúc build. `App.tsx` chỉ tải metadata khi mở kỹ năng; JSON đầy đủ chỉ tải khi mở Part. `npm run check:data` kiểm tra metadata không bị cũ.
- `tools/gen_audio.py` tạo AAC mono 24 kHz/36 kbps với `faststart`; `CLAUDE.md` ghi chuẩn mới. Trong lúc task 7 đồng thời bổ sung câu hỏi, tổng số audio tăng từ 272 lên 332. Đã tạo lại và thay thế các file chuẩn cũ còn lại; kiểm tra toàn bộ 332 file đều là mono 24 kHz, không thiếu tham chiếu, tổng thư mục `public/data/audio/` là **65 MB**.
- Kiểm tra local bằng Chromium: mất mạng sau lần mở đầu vẫn mở được app; JS/CSS nằm trong SW cache; mở màn Nghe chỉ tải `part_counts.json`, chọn Part 2 mới tải `listening_p2.json`; JSON sửa trên server hiện ở lần mở kế tiếp; server cố tình trễ 4 giây nhưng HTML cache hiện sau khoảng 1,75 giây.
- So sánh 20–25 giây audio cũ/mới ở 5 phần l1/l2/l3/l4/s5 bằng Whisper `base.en`: transcript nhận dạng trùng nhau (độ tương đồng từ = 1,0). Đây là kiểm tra độ rõ lời nói tự động; **QC vẫn cần nghe A/B trên iPhone thật** để xác nhận cảm nhận âm thanh, đặc biệt méo/rè.
- `npm run build`, `npm run check:data`, `node --check public/sw.js`, `git diff --check` đạt. Chưa deploy trong lượt Dev này.
