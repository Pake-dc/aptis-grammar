"""Kiểm tra toàn bộ dữ liệu JSON trong public/data/. Chạy: python3 tools/check_data.py"""
import json
import pathlib
import sys

DATA = pathlib.Path(__file__).resolve().parent.parent / "public" / "data"
all_ids: list[str] = []


def load(name: str):
    p = DATA / name
    assert p.exists(), f"Thiếu file {p}"
    return json.loads(p.read_text(encoding="utf-8"))


def check_meta(item: dict, ctx: str):
    assert isinstance(item.get("id"), str) and item["id"], f"{ctx}: thiếu id"
    assert item.get("source") in ("own", "real"), f"{ctx}: source không hợp lệ"
    assert item.get("status") in ("ready", "provisional", "draft"), f"{ctx}: status không hợp lệ"
    all_ids.append(item["id"])


def main():
    g = load("grammar.json")
    for idx, q in enumerate(g):
        check_meta(q, f"grammar[{idx}]")
        assert q.get("t") and q.get("q"), f"{q['id']}: thiếu t hoặc q"
        assert isinstance(q.get("o"), list) and len(q["o"]) == 3, f"{q['id']}: cần 3 lựa chọn"
        assert q.get("a") in (0, 1, 2), f"{q['id']}: đáp án a={q.get('a')} không hợp lệ"

    r1 = load("reading_p1.json")
    for idx, item in enumerate(r1):
        check_meta(item, f"reading_p1[{idx}]")
        assert item.get("t") and isinstance(item.get("i"), list) and len(item["i"]) == 5, f"{item['id']}: cần 5 câu"
        for j, sub in enumerate(item["i"]):
            assert sub.get("q") and isinstance(sub.get("o"), list) and len(sub["o"]) == 3, f"{item['id']}[{j}]: cần 3 lựa chọn"
            assert sub.get("a") in (0, 1, 2), f"{item['id']}[{j}]: đáp án không hợp lệ"

    r2 = load("reading_p2.json")
    for idx, item in enumerate(r2):
        check_meta(item, f"reading_p2[{idx}]")
        assert item.get("t") and item.get("f"), f"{item['id']}: thiếu t hoặc f"
        assert isinstance(item.get("s"), list) and len(item["s"]) == 5, f"{item['id']}: cần 5 câu sắp xếp"

    r3 = load("reading_p3.json")
    for idx, item in enumerate(r3):
        check_meta(item, f"reading_p3[{idx}]")
        assert item.get("t") and isinstance(item.get("p"), list) and len(item["p"]) == 4, f"{item['id']}: cần 4 đoạn văn"
        assert isinstance(item.get("q"), list) and len(item["q"]) >= 6, f"{item['id']}: thiếu câu hỏi"
        for j, sub in enumerate(item["q"]):
            assert sub.get("q") and sub.get("a") in (0, 1, 2, 3), f"{item['id']}[{j}]: đáp án không hợp lệ"

    r4 = load("reading_p4.json")
    for idx, item in enumerate(r4):
        check_meta(item, f"reading_p4[{idx}]")
        assert item.get("title") and item.get("instr"), f"{item['id']}: thiếu title hoặc instr"
        headings = item.get("headings")
        p = item.get("p")
        a = item.get("a")
        assert isinstance(headings, list) and len(headings) >= 7, f"{item['id']}: cần >=7 heading"
        assert isinstance(p, list) and len(p) == 7, f"{item['id']}: cần 7 đoạn văn"
        assert isinstance(a, list) and len(a) == 7, f"{item['id']}: cần 7 đáp án"
        for j, v in enumerate(a):
            assert isinstance(v, int) and 0 <= v < len(headings), f"{item['id']}[{j}]: đáp án không hợp lệ"
        e = item.get("e")
        if e is not None:
            assert isinstance(e, list) and len(e) == 7, f"{item['id']}: e phải có 7 mục nếu có"

    l1 = load("listening_p1.json")
    for idx, q in enumerate(l1):
        check_meta(q, f"listening_p1[{idx}]")
        assert q.get("q") and isinstance(q.get("o"), list) and len(q["o"]) == 3, f"{q['id']}: cần 3 lựa chọn"
        assert q.get("a") in (0, 1, 2), f"{q['id']}: đáp án không hợp lệ"

    l2 = load("listening_p2.json")
    for idx, item in enumerate(l2):
        check_meta(item, f"listening_p2[{idx}]")
        assert item.get("t") and isinstance(item.get("sp"), list) and len(item["sp"]) == 4, f"{item['id']}: cần 4 người nói"
        assert isinstance(item.get("q"), list) and len(item["q"]) >= 4, f"{item['id']}: thiếu câu hỏi"
        for j, sub in enumerate(item["q"]):
            assert sub.get("q") and sub.get("a") in (0, 1, 2, 3), f"{item['id']}[{j}]: đáp án không hợp lệ"

    l3 = load("listening_p3.json")
    for idx, item in enumerate(l3):
        check_meta(item, f"listening_p3[{idx}]")
        assert item.get("t") and isinstance(item.get("d"), list) and len(item["d"]) > 0, f"{item['id']}: thiếu hội thoại"
        assert isinstance(item.get("q"), list) and len(item["q"]) >= 3, f"{item['id']}: thiếu câu hỏi"
        for j, sub in enumerate(item["q"]):
            assert sub.get("q") and sub.get("a") in (0, 1, 2), f"{item['id']}[{j}]: đáp án không hợp lệ"

    l4 = load("listening_p4.json")
    for idx, item in enumerate(l4):
        check_meta(item, f"listening_p4[{idx}]")
        assert item.get("t") and item.get("script"), f"{item['id']}: thiếu t hoặc script"
        assert isinstance(item.get("q"), list) and len(item["q"]) >= 1, f"{item['id']}: thiếu câu hỏi"
        for j, sub in enumerate(item["q"]):
            assert sub.get("q") and isinstance(sub.get("o"), list) and len(sub["o"]) == 3, f"{item['id']}[{j}]: cần 3 lựa chọn"
            assert sub.get("a") in (0, 1, 2), f"{item['id']}[{j}]: đáp án không hợp lệ"

    vocab = {}
    for vk in ("v1", "v2", "v3", "v4"):
        vd = load(f"vocab_{vk}.json")
        vocab[vk] = vd
        for idx, item in enumerate(vd):
            check_meta(item, f"vocab_{vk}[{idx}]")
            assert item.get("t") == vk and item.get("instr"), f"{item['id']}: thiếu t hoặc instr"
            assert isinstance(item.get("o"), list) and len(item["o"]) == 10, f"{item['id']}: cần 10 lựa chọn"
            assert isinstance(item.get("q"), list) and len(item["q"]) == 5, f"{item['id']}: cần 5 câu"
            for j, sub in enumerate(item["q"]):
                assert sub.get("q") and isinstance(sub.get("a"), int) and 0 <= sub["a"] < 10, f"{item['id']}[{j}]: đáp án không hợp lệ"

    s5 = load("speaking_p2_topics.json")
    for idx, item in enumerate(s5):
        check_meta(item, f"s5[{idx}]")
        assert item.get("t") == "s5" and item.get("topic"), f"{item['id']}: thiếu t hoặc topic"
        assert isinstance(item.get("img"), list), f"{item['id']}: thiếu img"
        for img in item.get("img", []):
            assert (DATA / img).exists(), f"{item['id']}: thiếu ảnh {img}"
        assert isinstance(item.get("q"), list) and len(item["q"]) == 3, f"{item['id']}: cần 3 câu"
        for j, sub in enumerate(item["q"]):
            assert sub.get("q") and sub.get("starter") and sub.get("sample"), f"{item['id']}[{j}]: thiếu nội dung"
            if sub.get("audio"):
                assert (DATA / sub["audio"]).exists(), f"{item['id']}[{j}]: thiếu audio {sub['audio']}"

    wc1 = load("writing_club_p1.json")
    for idx, item in enumerate(wc1):
        check_meta(item, f"wc1[{idx}]")
        assert item.get("club") and item.get("context"), f"{item['id']}: thiếu club/context"
        assert isinstance(item.get("tasks"), list) and item["tasks"], f"{item['id']}: thiếu tasks"
        for j, sub in enumerate(item["tasks"]):
            assert sub.get("q") and sub.get("hint"), f"{item['id']}[{j}]: thiếu q/hint"

    wc2 = load("writing_club_p2.json")
    for idx, item in enumerate(wc2):
        check_meta(item, f"wc2[{idx}]")
        assert item.get("club") and item.get("question"), f"{item['id']}: thiếu club/question"

    wc3 = load("writing_club_p3.json")
    for idx, item in enumerate(wc3):
        check_meta(item, f"wc3[{idx}]")
        assert item.get("club") and item.get("instruction"), f"{item['id']}: thiếu club/instruction"
        assert isinstance(item.get("tasks"), list) and item["tasks"], f"{item['id']}: thiếu tasks"
        for j, sub in enumerate(item["tasks"]):
            assert sub.get("raw_q"), f"{item['id']}[{j}]: thiếu raw_q"

    wc4 = load("writing_club_p4.json")
    for idx, item in enumerate(wc4):
        check_meta(item, f"wc4[{idx}]")
        assert item.get("club") and item.get("context"), f"{item['id']}: thiếu club/context"
        assert isinstance(item.get("tasks"), list) and len(item["tasks"]) == 2, f"{item['id']}: cần 2 task email"
        for j, sub in enumerate(item["tasks"]):
            assert sub.get("instr") and sub.get("model_answer"), f"{item['id']}[{j}]: thiếu instr/model_answer"

    ex = load("exams_writing_speaking.json")
    for idx, e in enumerate(ex):
        check_meta(e, f"exams[{idx}]")
        for sk in ("w", "s"):
            for part, obj in e.get(sk, {}).items():
                check_meta(obj, f"exams[{idx}].{sk}.{part}")
                assert isinstance(obj.get("x"), list), f"{obj['id']}: thiếu x"
                for img in obj.get("img", []):
                    assert (DATA / img).exists(), f"{obj['id']}: thiếu ảnh {img}"

    hot = load("hot_topics.json")
    assert all(k in hot for k in ("r2", "r3", "l2", "l3", "w")), "hot_topics.json thiếu nhóm"

    assert len(all_ids) == len(set(all_ids)), "Phát hiện trùng id!"
    print(
        f"OK: {len(all_ids)} id duy nhất | "
        f"g={len(g)}, r1={len(r1)}, r2={len(r2)}, r3={len(r3)}, r4={len(r4)}, "
        f"l1={len(l1)}, l2={len(l2)}, l3={len(l3)}, l4={len(l4)}, "
        f"v1={len(vocab['v1'])}, v2={len(vocab['v2'])}, v3={len(vocab['v3'])}, v4={len(vocab['v4'])}, "
        f"s5={len(s5)}, ex={len(ex)}, "
        f"wc1={len(wc1)}, wc2={len(wc2)}, wc3={len(wc3)}, wc4={len(wc4)}"
    )


if __name__ == "__main__":
    try:
        main()
    except AssertionError as err:
        print("LỖI DỮ LIỆU:", err, file=sys.stderr)
        sys.exit(1)
