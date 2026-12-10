#!/usr/bin/env python3
"""Tạo audio .mp3 giọng Anh-Anh tự nhiên (Microsoft Edge Neural TTS) cho 117 câu Nghe P1
từ file `Source de thi/Source App/Listening-nhan biet thong tin.docx`
và lưu vào `Voice luyen nghe/l1/`.

Chạy bằng venv đã cài edge-tts:
  ./.venv/bin/python tools/gen_edge_tts_l1.py
"""
import asyncio
import json
import pathlib
import re
import subprocess
import tempfile

import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent
PROJECT_ROOT = ROOT.parent
DOCX_PATH = PROJECT_ROOT / "Source de thi" / "Source App" / "Listening-nhan biet thong tin.docx"
JSON_PATH = ROOT / "public" / "data" / "listening_p1.json"
OUT_DIR = PROJECT_ROOT / "Voice luyen nghe" / "l1"
OUT_DIR.mkdir(parents=True, exist_ok=True)

FEMALE_VOICES = ["en-GB-SoniaNeural", "en-GB-LibbyNeural"]
MALE_VOICES = ["en-GB-RyanNeural", "en-GB-ThomasNeural"]
RATE = "-5%"  # Hơi chậm nhẹ cho người luyện nghe dễ nhận diện nội dung

SPEAKER_RE = re.compile(
    r"^(Man|Woman|Male|Female|Boy|Girl|Police Officer|Officer|Staff|Clerk|Doctor|Teacher|Student|Speaker\s*\d*|Announcer|Narrator)\s*:\s*",
    re.IGNORECASE,
)


def parse_docx() -> list[tuple[str, str, str]]:
    txt = subprocess.check_output(
        ["textutil", "-convert", "txt", "-stdout", str(DOCX_PATH)]
    ).decode("utf-8")
    txt = txt.replace("\u2028", "\n").replace("\r\n", "\n")
    # Capture Transcript until Keyword: line
    pattern = re.compile(
        r"Câu\s+\d+/\d+\s+\|\s+(L1-S\d+-Q\d+)\n"
        r"Question:\s+(.*?)\n"
        r".*?Transcript:\s+(.*?)\nKeyword:",
        re.DOTALL,
    )
    return [(m.group(1), m.group(2).strip(), m.group(3).strip()) for m in pattern.finditer(txt)]


def pick_voice(speaker: str | None, idx: int) -> str:
    if speaker:
        s = speaker.lower()
        if any(k in s for k in ("woman", "female", "girl")):
            return FEMALE_VOICES[idx % len(FEMALE_VOICES)]
        if any(k in s for k in ("man", "male", "boy", "officer")):
            return MALE_VOICES[idx % len(MALE_VOICES)]
    all_voices = [FEMALE_VOICES[0], MALE_VOICES[0], FEMALE_VOICES[1], MALE_VOICES[1]]
    return all_voices[idx % len(all_voices)]


def split_turns(transcript: str, idx: int) -> list[tuple[str, str]]:
    lines = [ln.strip() for ln in transcript.split("\n") if ln.strip()]
    turns: list[tuple[str, str]] = []
    for ln in lines:
        m = SPEAKER_RE.match(ln)
        if m:
            speaker = m.group(1)
            text = ln[m.end():].strip()
            if text:
                turns.append((pick_voice(speaker, idx), text))
        else:
            voice = turns[-1][0] if turns else pick_voice(None, idx)
            if turns and not SPEAKER_RE.match(lines[0]):
                turns[-1] = (voice, f"{turns[-1][1]} {ln}")
            else:
                turns.append((voice, ln))
    return turns


async def synth_text(text: str, voice: str, out_mp3: pathlib.Path) -> None:
    communicate = edge_tts.Communicate(text, voice, rate=RATE)
    await communicate.save(str(out_mp3))


async def build_audio(turns: list[tuple[str, str]], out_mp3: pathlib.Path) -> None:
    if len(turns) == 1:
        voice, text = turns[0]
        await synth_text(text, voice, out_mp3)
        return

    with tempfile.TemporaryDirectory() as tmp:
        tmp_dir = pathlib.Path(tmp)
        parts: list[pathlib.Path] = []
        for i, (voice, text) in enumerate(turns):
            seg_mp3 = tmp_dir / f"seg_{i}.mp3"
            await synth_text(text, voice, seg_mp3)
            seg_wav = tmp_dir / f"seg_{i}.wav"
            subprocess.run(
                ["ffmpeg", "-y", "-i", str(seg_mp3), "-ar", "24000", "-ac", "1", str(seg_wav)],
                check=True,
                capture_output=True,
            )
            parts.append(seg_wav)
            if i < len(turns) - 1:
                sil = tmp_dir / f"sil_{i}.wav"
                subprocess.run(
                    ["ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", "0.45", str(sil)],
                    check=True,
                    capture_output=True,
                )
                parts.append(sil)

        concat_list = tmp_dir / "list.txt"
        concat_list.write_text("".join(f"file '{p}'\n" for p in parts), encoding="utf-8")
        subprocess.run(
            ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(concat_list), "-c:a", "libmp3lame", "-b:a", "96k", str(out_mp3)],
            check=True,
            capture_output=True,
        )


async def main() -> None:
    blocks = parse_docx()
    items = json.loads(JSON_PATH.read_text(encoding="utf-8"))
    by_q = {x.get("q", "").strip(): x["id"] for x in items if x.get("q") and x.get("id")}

    sem = asyncio.Semaphore(4)
    done = 0
    skipped = 0

    async def worker(idx: int, code: str, question: str, transcript: str) -> None:
        nonlocal done, skipped
        file_id = by_q.get(question, code)
        out_mp3 = OUT_DIR / f"{file_id}.mp3"
        if out_mp3.exists() and out_mp3.stat().st_size > 1000:
            skipped += 1
            return
        turns = split_turns(transcript, idx)
        async with sem:
            await build_audio(turns, out_mp3)
            done += 1
            if done % 15 == 0 or done + skipped == len(blocks):
                print(f"[{done + skipped}/{len(blocks)}] generated {out_mp3.name}")

    await asyncio.gather(*(worker(i, c, q, t) for i, (c, q, t) in enumerate(blocks)))
    print(f"Hoàn tất: tạo mới {done} file, bỏ qua {skipped} file đã có. Tổng: {len(blocks)} file trong {OUT_DIR}")


if __name__ == "__main__":
    asyncio.run(main())
