"""Retrieval-first answers with an anti-hallucination guard.
The answer is built only from retrieved dictionary records. No record -> no translation."""
from .search import search

LABELS = {"DICTIONARY_VERIFIED": "Dictionary verified", "NEEDS_REVIEW": "Dictionary entry (extraction not yet reviewed)"}

def answer(entries, message, dialect=None):
    hits = search(entries, message.strip().strip("?.! \"'“”"), "any", dialect, 3)
    if not hits:
        return {"answer": "I could not find an entry for this in the dictionary, so I will not guess. A native speaker needs to confirm it.",
                "status": "NO_MATCH", "sources": [], "needs_confirmation": True}
    lines, sources = [], []
    for h in hits:
        lines.append(f"{h['english']} ({h.get('part_of_speech') or '?'}) = {h['afaa_xonso']} | {h['amharic']}")
        sources.append({"id": h["id"], "page": h["page"], "source": h["source"], "status": h["verification_status"],
                        "label": LABELS.get(h["verification_status"], h["verification_status"])})
    return {"answer": "\n".join(lines), "status": hits[0]["verification_status"], "sources": sources, "needs_confirmation": hits[0]["verification_status"] != "DICTIONARY_VERIFIED"}

class LLMProvider:
    """Adapter point. Plug a real LLM here later; it must only rephrase retrieved records."""
    def rephrase(self, question: str, records: list) -> str:
        raise NotImplementedError
