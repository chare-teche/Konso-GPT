import json, os
from pathlib import Path

DATA = Path(os.environ.get("KONSO_DATA", Path(__file__).resolve().parents[2] / "data" / "entries_review.json"))

def load_entries(path=DATA):
    rows = json.load(open(path, encoding="utf-8"))
    return [r for r in rows if r.get("english") and r.get("afaa_xonso")]
