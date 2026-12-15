"""Pure-Python dictionary search. No third-party dependencies."""
import re, unicodedata

def normalize(text: str) -> str:
    t = unicodedata.normalize("NFC", (text or "").lower())
    t = t.replace("’", "'").replace("`", "'")
    return re.sub(r"\s+", " ", t).strip()

def _variants(field: str):
    return [v.strip() for v in re.split(r"[,;፥፤]", normalize(field)) if v.strip()]

def _score(field: str, q: str) -> int:
    best = 0
    for v in _variants(field):
        if v == q: return 100
        if v.startswith(q): best = max(best, 70)
        elif q in v.split(): best = max(best, 60)
        elif q in v: best = max(best, 30)
    return best

FIELDS = {"en": ["english"], "xon": ["afaa_xonso"], "am": ["amharic"],
          "any": ["english", "afaa_xonso", "amharic"]}

def search(entries, q, lang="any", dialect=None, limit=20):
    qn = normalize(q)
    if not qn: return []
    hits = []
    for e in entries:
        if dialect and e.get("dialect") != dialect: continue
        s = max((_score(e.get(f, ""), qn) for f in FIELDS.get(lang, FIELDS["any"])), default=0)
        if s: hits.append((s, e))
    hits.sort(key=lambda x: (-x[0], len(x[1].get("english", "")), x[1].get("english", "")))
    return [{**e, "score": s} for s, e in hits[:limit]]
