import json
import os
from pathlib import Path

# The backend is deployed with "backend" as its Vercel root directory.
# Keep a copy of the dictionary in backend/data so it is included in the deployment.
BUNDLED_DATA = Path(__file__).resolve().parents[1] / "data" / "entries_review.json"
REPOSITORY_DATA = Path(__file__).resolve().parents[2] / "data" / "entries_review.json"


def _data_path():
    configured = os.environ.get("KONSO_DATA", "").strip()
    candidates = ([Path(configured)] if configured else []) + [BUNDLED_DATA, REPOSITORY_DATA]
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    searched = ", ".join(str(p) for p in candidates)
    raise FileNotFoundError(f"Konso dictionary data file not found. Searched: {searched}")


def load_entries(path=None):
    data_path = Path(path) if path is not None else _data_path()
    with data_path.open(encoding="utf-8") as source:
        rows = json.load(source)
    return [row for row in rows if row.get("english") and row.get("afaa_xonso")]
