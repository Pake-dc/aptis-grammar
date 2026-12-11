#!/usr/bin/env python3
"""Chuyển audio (mp3/m4a/wav...) thành text bằng OpenAI Whisper (chạy local, không cần API key).

Dùng để đối chiếu transcript/đáp án trong các đề sưu tầm (Word) với audio thật, trước khi đưa vào
app — không tự bịa đáp án, lấy đúng nội dung nghe được.

Cần: `python3 -m venv .whisper-venv && .whisper-venv/bin/pip install openai-whisper` (ffmpeg đã có
qua `brew install ffmpeg`). Model mặc định `base.en` (nhẹ, đủ tốt cho audio rõ ràng, giọng Anh).

Dùng:
  .whisper-venv/bin/python tools/voice_to_text.py <file_hoặc_thư_mục> [--model base.en] [--out thư_mục_txt]

Nếu truyền thư mục, quét đệ quy mọi .mp3/.m4a/.wav bên trong và ghi 1 file .txt cùng tên cạnh mỗi
audio (hoặc vào --out nếu chỉ định), kèm in ra console để xem nhanh.
"""
import argparse
import pathlib
import sys

AUDIO_EXT = {".mp3", ".m4a", ".wav", ".aac", ".flac", ".ogg"}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("path", help="File audio hoặc thư mục chứa audio")
    ap.add_argument("--model", default="base.en", help="Model whisper (tiny.en/base.en/small.en/...)")
    ap.add_argument("--out", default=None, help="Thư mục ghi .txt (mặc định: cạnh file audio)")
    args = ap.parse_args()

    import whisper

    p = pathlib.Path(args.path)
    files = [p] if p.is_file() else sorted(
        f for f in p.rglob("*") if f.suffix.lower() in AUDIO_EXT
    )
    if not files:
        print("Không tìm thấy file audio nào.", file=sys.stderr)
        sys.exit(1)

    print(f"Đang tải model {args.model}...")
    model = whisper.load_model(args.model)

    out_dir = pathlib.Path(args.out) if args.out else None
    if out_dir:
        out_dir.mkdir(parents=True, exist_ok=True)

    for f in files:
        result = model.transcribe(str(f), language="en", fp16=False)
        text = result["text"].strip()
        out_path = (out_dir / (f.stem + ".txt")) if out_dir else f.with_suffix(".txt")
        out_path.write_text(text, encoding="utf-8")
        print(f"\n=== {f} ===\n{text}")


if __name__ == "__main__":
    main()
