"""Kiểm tra public/questions.js sau mỗi lần sửa. Chạy: python tools/check_data.py"""
import collections, json, pathlib
p = pathlib.Path(__file__).resolve().parent.parent / "public" / "questions.js"
text = p.read_text(encoding="utf-8")
data = json.loads(text[text.index("["):text.rindex("]") + 1])
ids = [q["id"] for q in data]
assert len(ids) == len(set(ids)), "trùng id"
for q in data:
    assert q["src"] in ("de", "bank"), q["id"]
    assert len(q["o"]) == 3 and q["a"] and set(q["a"]) <= {0, 1, 2}, q["id"]
    assert q["q"] and q["why"], q["id"]
print("OK", collections.Counter(q["src"] for q in data), "cần rà:", sum(bool(q.get("flag")) for q in data))
