#!/usr/bin/env python3
"""Tạo audio/{id}.m4a cho listening_p2.json và listening_p3.json bằng giọng hệ thống macOS (say) + ffmpeg.
Cần: macOS (lệnh `say`), ffmpeg (`brew install ffmpeg`). Không cần API, không mất phí.
Chạy lại chỉ khi lời thoại trong 2 file JSON trên thay đổi: python3 tools/gen_audio.py
"""
import json
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "data"
AUDIO_DIR = DATA / "audio"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

# Giọng hệ thống macOS, English (UK). Đổi tên giọng ở đây nếu muốn chất lượng khác
# (xem danh sách bằng `say -v '?' | grep en_GB`).
VOICE_MAN = "Daniel"
VOICE_WOMAN = "Shelley (Tiếng Anh (Vương quốc Anh))"
VOICES_P2 = [
    "Daniel",
    "Shelley (Tiếng Anh (Vương quốc Anh))",
    "Reed (Tiếng Anh (Vương quốc Anh))",
    "Sandy (Tiếng Anh (Vương quốc Anh))",
]
RATE = 165  # words per minute, vừa phải cho luyện nghe


def say_to_aiff(text: str, voice: str, out_path: pathlib.Path) -> None:
    subprocess.run(
        ["say", "-v", voice, "-r", str(RATE), "-o", str(out_path), text],
        check=True,
        capture_output=True,
    )


def build_item_audio(lines: list[tuple[str, str]], out_path: pathlib.Path) -> None:
    """lines: list of (voice, text). Ghép các dòng, nghỉ 600ms giữa người nói."""
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        concat_list = tmp / "list.txt"
        parts = []
        for i, (voice, text) in enumerate(lines):
            aiff = tmp / f"line_{i}.aiff"
            say_to_aiff(text, voice, aiff)
            wav = tmp / f"line_{i}.wav"
            subprocess.run(
                ["ffmpeg", "-y", "-i", str(aiff), "-ar", "44100", "-ac", "1", str(wav)],
                check=True, capture_output=True,
            )
            parts.append(wav)
            if i < len(lines) - 1:
                silence = tmp / f"sil_{i}.wav"
                subprocess.run(
                    ["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono",
                     "-t", "0.6", str(silence)],
                    check=True, capture_output=True,
                )
                parts.append(silence)
        with open(concat_list, "w") as f:
            for p in parts:
                f.write(f"file '{p}'\n")
        subprocess.run(
            ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list),
             "-c:a", "aac", "-b:a", "96k", str(out_path)],
            check=True, capture_output=True,
        )


def process_p2():
    p = DATA / "listening_p2.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    for item in items:
        lines = [(VOICES_P2[i % 4], f"Person {'ABCD'[i]}. {sp}") for i, sp in enumerate(item["sp"])]
        out = AUDIO_DIR / f"{item['id']}.m4a"
        print("l2:", item["id"], "->", out.name)
        build_item_audio(lines, out)
        item["audio"] = f"audio/{item['id']}.m4a"
    p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


def process_p3():
    p = DATA / "listening_p3.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    for item in items:
        lines = [(VOICE_MAN if who == "M" else VOICE_WOMAN, text) for who, text in item["d"]]
        out = AUDIO_DIR / f"{item['id']}.m4a"
        print("l3:", item["id"], "->", out.name)
        build_item_audio(lines, out)
        item["audio"] = f"audio/{item['id']}.m4a"
    p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


def process_p4():
    p = DATA / "listening_p4.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    for idx, item in enumerate(items):
        voice = VOICES_P2[idx % 4]
        lines = [(voice, item["script"])]
        out = AUDIO_DIR / f"{item['id']}.m4a"
        print("l4:", item["id"], "->", out.name)
        build_item_audio(lines, out)
        item["audio"] = f"audio/{item['id']}.m4a"
    p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    process_p2()
    process_p3()
    process_p4()
    print("Xong.")
