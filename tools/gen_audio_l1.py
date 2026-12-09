#!/usr/bin/env python3
"""Tạo audio/{id}.m4a cho các câu Nghe P1 có `script` (đơn giọng, không hội thoại).
Dùng giọng hệ thống macOS (say) + ffmpeg. Không cần API, không mất phí.
Chạy: python3 tools/gen_audio_l1.py
"""
import json
import pathlib
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "data"
AUDIO_DIR = DATA / "audio"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

VOICES = [
    "Daniel",
    "Shelley (Tiếng Anh (Vương quốc Anh))",
    "Reed (Tiếng Anh (Vương quốc Anh))",
]
RATE = 165


def say_to_m4a(text: str, voice: str, out_path: pathlib.Path) -> None:
    aiff = out_path.with_suffix(".tmp.aiff")
    subprocess.run(
        ["say", "-v", voice, "-r", str(RATE), "-o", str(aiff), text],
        check=True, capture_output=True,
    )
    subprocess.run(
        ["ffmpeg", "-y", "-i", str(aiff), "-c:a", "aac", "-b:a", "96k", str(out_path)],
        check=True, capture_output=True,
    )
    aiff.unlink(missing_ok=True)


def main():
    p = DATA / "listening_p1.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    changed = False
    for idx, item in enumerate(items):
        if not item.get("script") or item.get("audio"):
            continue
        voice = VOICES[idx % len(VOICES)]
        out = AUDIO_DIR / f"{item['id']}.m4a"
        print("l1:", item["id"], "->", out.name)
        say_to_m4a(item["script"], voice, out)
        item["audio"] = f"audio/{item['id']}.m4a"
        changed = True
    if changed:
        p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")
    print("Xong.")


if __name__ == "__main__":
    main()
