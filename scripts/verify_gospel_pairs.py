"""Verify each Thai day matches the reviewed Korean literal counterpart."""
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1] / "data/gospel-canonical-v1"
feeds = {lang: json.loads((root / f"{lang}.json").read_text()) for lang in ["ko", "th", "ko-literal"]}
days = {lang: data["days"] for lang, data in feeds.items()}
assert all(v["schema"] == 1 and v["language"] == k for k, v in feeds.items())
assert len(days["th"]) == 366 and "02-29" in days["th"] and all(v.keys() == days["th"].keys() for v in days.values())
for key, entry in days["th"].items():
    pair = days["ko-literal"][key]
    canonical = json.dumps([entry["title"], entry["body"], entry["prayer"]], ensure_ascii=False, separators=(",", ":"))
    assert hashlib.sha256(canonical.encode()).hexdigest() == pair["thaiSha256"], f"{key}: recheck the literal edition after changing Thai"
    for section in ["body", "prayer"]:
        assert len(pair[section]) == len(entry[section]) > 0 and all(isinstance(p, str) and p.strip() for p in pair[section]), (key, section)
print("366 synchronized Thai–literal pairs, including leap day.")
