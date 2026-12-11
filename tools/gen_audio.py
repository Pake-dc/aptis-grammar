#!/usr/bin/env python3
"""Tạo audio/{id}.m4a cho các bài nghe (listening_p1-4.json) và câu hỏi Speaking Part 2
(speaking_p2_topics.json) bằng giọng Microsoft Edge Neural TTS (edge-tts) + ffmpeg.

Chuẩn âm thanh duy nhất của dự án — không dùng lệnh `say` của macOS nữa (giọng rè, không
chỉnh được tốc độ mượt). Mọi bài nghe mới sau này đều tạo audio bằng script này, từ đúng
transcript/script đã có trong JSON (không tự bịa transcript).

Cần: `pip install edge-tts` (đã có trong .venv), ffmpeg (`brew install ffmpeg`). Miễn phí,
không cần API key.

Chạy lại khi transcript/script trong các file JSON dưới đây thay đổi:
  ./.venv/bin/python tools/gen_audio.py
"""
import asyncio
import json
import os
import pathlib
import subprocess
import tempfile

import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "public" / "data"
AUDIO_DIR = pathlib.Path(os.environ.get("APTIS_AUDIO_OUTPUT_DIR", str(DATA / "audio")))
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

# Giọng Edge Neural (en-GB), rõ và tự nhiên hơn giọng hệ thống macOS.
VOICE_MAIN = "en-GB-SoniaNeural"  # giọng chính, dùng cho bài 1 người nói
VOICE_MAN = "en-GB-RyanNeural"
VOICE_WOMAN = "en-GB-SoniaNeural"
VOICES_4 = [
    "en-GB-SoniaNeural",
    "en-GB-RyanNeural",
    "en-GB-LibbyNeural",
    "en-GB-ThomasNeural",
]
RATE = "-12%"  # chậm hơn tốc độ bình thường ~12%, dễ nghe khi luyện tập
CONCURRENCY = 12
ITEM_CONCURRENCY = 4

semaphore = asyncio.Semaphore(CONCURRENCY)
item_semaphore = asyncio.Semaphore(ITEM_CONCURRENCY)


async def tts_to_mp3(text: str, voice: str, out_path: pathlib.Path) -> None:
    async with semaphore:
        comm = edge_tts.Communicate(text, voice, rate=RATE)
        await comm.save(str(out_path))


async def build_item_audio(lines: list[tuple[str, str]], out_path: pathlib.Path) -> None:
    """lines: list of (voice, text). Ghép các dòng, nghỉ 600ms giữa người nói."""
    with tempfile.TemporaryDirectory() as tmp:
        tmp = pathlib.Path(tmp)
        mp3s = [tmp / f"line_{i}.mp3" for i in range(len(lines))]
        await asyncio.gather(
            *[tts_to_mp3(text, voice, mp3s[i]) for i, (voice, text) in enumerate(lines)]
        )
        concat_list = tmp / "list.txt"
        parts = []
        for i, mp3 in enumerate(mp3s):
            wav = tmp / f"line_{i}.wav"
            subprocess.run(
                ["ffmpeg", "-y", "-i", str(mp3), "-ar", "24000", "-ac", "1", str(wav)],
                check=True, capture_output=True,
            )
            parts.append(wav)
            if i < len(mp3s) - 1:
                silence = tmp / f"sil_{i}.wav"
                subprocess.run(
                    ["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono",
                     "-t", "0.6", str(silence)],
                    check=True, capture_output=True,
                )
                parts.append(silence)
        with open(concat_list, "w") as f:
            for p in parts:
                f.write(f"file '{p}'\n")
        subprocess.run(
            ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list),
             "-ar", "24000", "-ac", "1", "-c:a", "aac", "-b:a", "36k",
             "-movflags", "+faststart", str(out_path)],
            check=True, capture_output=True,
        )


async def build_and_log(tag: str, lines: list[tuple[str, str]], out: pathlib.Path) -> None:
    async with item_semaphore:
        await build_item_audio(lines, out)
    print(tag, "->", out.name)


async def process_p1():
    p = DATA / "listening_p1.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    tasks = []
    for i, item in enumerate(items):
        if not item.get("script"):
            continue
        voice = VOICE_WOMAN if i % 2 == 0 else VOICE_MAN
        out = AUDIO_DIR / f"{item['id']}.m4a"
        tasks.append(build_and_log("l1: " + item["id"], [(voice, item["script"])], out))
        item["audio"] = f"audio/{item['id']}.m4a"
    await asyncio.gather(*tasks)
    p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


async def process_p2():
    p = DATA / "listening_p2.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    tasks = []
    for item in items:
        lines = [(VOICES_4[i % 4], f"Person {'ABCD'[i]}. {sp}") for i, sp in enumerate(item["sp"])]
        out = AUDIO_DIR / f"{item['id']}.m4a"
        tasks.append(build_and_log("l2: " + item["id"], lines, out))
        item["audio"] = f"audio/{item['id']}.m4a"
    await asyncio.gather(*tasks)
    p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


async def process_p3():
    p = DATA / "listening_p3.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    tasks = []
    for item in items:
        lines = [(VOICE_MAN if who == "M" else VOICE_WOMAN, text) for who, text in item["d"]]
        out = AUDIO_DIR / f"{item['id']}.m4a"
        tasks.append(build_and_log("l3: " + item["id"], lines, out))
        item["audio"] = f"audio/{item['id']}.m4a"
    await asyncio.gather(*tasks)
    p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


async def process_p4():
    p = DATA / "listening_p4.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    tasks = []
    for i, item in enumerate(items):
        voice = VOICE_WOMAN if i % 2 == 0 else VOICE_MAN
        out = AUDIO_DIR / f"{item['id']}.m4a"
        tasks.append(build_and_log("l4: " + item["id"], [(voice, item["script"])], out))
        item["audio"] = f"audio/{item['id']}.m4a"
    await asyncio.gather(*tasks)
    p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


async def process_s5():
    p = DATA / "speaking_p2_topics.json"
    items = json.loads(p.read_text(encoding="utf-8"))
    tasks = []
    for ti, item in enumerate(items):
        voice = VOICE_WOMAN if ti % 2 == 0 else VOICE_MAN
        for i, q in enumerate(item["q"], start=1):
            out = AUDIO_DIR / f"{item['id']}_c{i}.m4a"
            tasks.append(build_and_log("s5: " + out.name, [(voice, q["q"])], out))
            q["audio"] = f"audio/{item['id']}_c{i}.m4a"
    await asyncio.gather(*tasks)
    p.write_text(json.dumps(items, ensure_ascii=False, indent=1), encoding="utf-8")


async def main():
    await process_p1()
    await process_p2()
    await process_p3()
    await process_p4()
    await process_s5()
    print("Xong.")


if __name__ == "__main__":
    asyncio.run(main())
