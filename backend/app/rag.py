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

def llm_explain(question: str, records: str, timeout: int = 20, model: str | None = None, system: str | None = None):
    """Optional. Needs env LLM_API_KEY (never stored in code). The model may only use the records given."""
    import os, httpx
    key = os.environ.get("LLM_API_KEY")
    if not key: return None
    r = httpx.post("https://api.anthropic.com/v1/messages", timeout=timeout,
        headers={"x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"},
        json={"model": model or os.environ.get("LLM_MODEL", "claude-sonnet-5-5"), "max_tokens": 300,
              "system": system or "You explain Afaa Xonso dictionary records for learners. Use ONLY the records provided. Never add Konso words, spellings or translations that are not in the records. If the records do not answer the question, say so. Keep it under 80 words.",
              "messages": [{"role": "user", "content": f"Question: {question}\n\nDictionary records:\n{records}"}]})
    r.raise_for_status()
    return "".join(b.get("text", "") for b in r.json().get("content", []) if b.get("type") == "text").strip() or None
