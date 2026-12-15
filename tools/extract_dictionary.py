#!/usr/bin/env python3
"""Column-aware extractor for the English-Afaa Xonso-Amharic School Dictionary (2022).
Writes REVIEW datasets only. Every record is NEEDS_REVIEW. Original spelling is preserved.
Usage: python tools/extract_dictionary.py <dictionary.pdf> [out_dir]"""
import csv, json, re, sys, collections


SOURCE = "English – Afaa Xonso – Amharic School Dictionary (2022)"
PAGE_OFFSET = 27          # printed page = pdf page - 27
FIRST_PDF_PAGE = 28       # first entry page (A)
HEADER_BOTTOM = 70        # words above this y are running headers / page numbers
MID = 212                 # column gutter x
ETH = re.compile(r"[\u1200-\u137F]")
TAG = re.compile(r"\{\s*([A-Za-z]+(?:\s*,\s*[A-Za-z]+)*)\s*\}")

def lines_of(words):
    words = sorted(words, key=lambda w: (w["top"], w["x0"]))
    out, cur, last = [], [], None
    for w in words:
        if last is None or w["top"] - last > 5:
            if cur: out.append(sorted(cur, key=lambda x: x["x0"]))
            cur = []
        cur.append(w); last = w["top"]
    if cur: out.append(sorted(cur, key=lambda x: x["x0"]))
    return out

def column_entries(words):
    """Return list of entries (each a list of word dicts) for one column, + leading continuation."""
    if not words: return [], []
    left = min(w["x0"] for w in words)
    cont, entries = [], []
    for ln in lines_of(words):
        if ln[0]["x0"] <= left + 5:
            entries.append(list(ln))
        elif entries:
            entries[-1].extend(ln)
        else:
            cont.extend(ln)
    return entries, cont

def is_bold(w): return "Bold" in w["fontname"] and "Italic" not in w["fontname"]
def is_ital(w): return "Italic" in w["fontname"]

def split_page(page):
    ws = [w for w in page.extract_words(extra_attrs=["fontname", "size"]) if w["top"] > HEADER_BOTTOM and w["size"] < 13]
    return [w for w in ws if w["x0"] < MID], [w for w in ws if w["x0"] >= MID]

def collect(pdf, first, last):
    """Yield (pdf_page, entry_words) in reading order; stitch continuations across columns/pages."""
    ents = []
    for pn in range(first, last + 1):
        page = pdf.pages[pn - 1]
        for col in split_page(page):
            entries, cont = column_entries(col)
            if cont and ents: ents[-1][1].extend(cont)
            for e in entries: ents.append((pn, e))
    return ents

def parse_senses(rest, section_tag=None):
    parts = re.split(r"(?:^|\s)(\d)\)\s", rest)
    senses = []
    if len(parts) == 1: parts = ["", "1", rest]
    for i in range(1, len(parts), 2):
        no, txt = int(parts[i]), parts[i + 1].strip()
        tag = None
        m = TAG.search(txt)
        if m: tag = re.sub(r"\s*,\s*", ",", m.group(1)); txt = (txt[:m.start()] + txt[m.end():]).strip()
        m = ETH.search(txt)
        xon, am = (txt[:m.start()].strip(), txt[m.start():].strip()) if m else (txt.strip(), "")
        senses.append({"sense": no, "afaa_xonso": xon, "amharic": am, "source_tag": tag})
    return senses

def parse_forward(pn, words):
    i = 0
    while i < len(words) and is_bold(words[i]): i += 1
    head = " ".join(w["text"] for w in words[:i])
    j = i
    while j < len(words) and is_ital(words[j]): j += 1
    pos = " ".join(w["text"] for w in words[i:j])
    rest = " ".join(w["text"] for w in words[j:])
    rest = re.sub(r"\{\s*", "{", rest); rest = re.sub(r"\s*\}", "}", rest)
    return head, pos, rest

def parse_reverse(words):
    i = 0
    while i < len(words) and is_bold(words[i]): i += 1
    xon = " ".join(w["text"] for w in words[:i])
    rest = " ".join(w["text"] for w in words[i:])
    segs = []
    for seg in rest.split(";"):
        seg = seg.strip()
        m = ETH.search(seg)
        en, am = (seg[:m.start()].strip(), seg[m.start():].strip()) if m else (seg, "")
        segs.append((en, am))
    return xon, segs

def find_reverse_start(pdf, first, last):
    for pn in range(first, last + 1):
        l, r = split_page(pdf.pages[pn - 1])
        starts = [e[0] for e in (column_entries(l)[0] + column_entries(r)[0])]
        if starts and sum("Charis" in s["fontname"] for s in starts) / len(starts) > 0.7:
            return pn
    return None

def main(pdf_path, out="data"):
    import pdfplumber
    with pdfplumber.open(pdf_path) as pdf:
        n = len(pdf.pages)
        rev = find_reverse_start(pdf, FIRST_PDF_PAGE, n)
        fwd_last = (rev - 1) if rev else n
        fwd = collect(pdf, FIRST_PDF_PAGE, fwd_last)
        rv = collect(pdf, rev, n) if rev else []
    records, flags = [], collections.Counter()
    for k, (pn, words) in enumerate(fwd):
        head, pos, rest = parse_forward(pn, words)
        for s in parse_senses(rest):
            issues = []
            if not head: issues.append("no_headword")
            if not pos: issues.append("no_pos")
            if not s["afaa_xonso"]: issues.append("no_xonso")
            if not s["amharic"]: issues.append("no_amharic")
            if not s["source_tag"]: issues.append("no_source_tag")
            if ETH.search(s["afaa_xonso"]): issues.append("ethiopic_in_xonso")
            for x in issues: flags[x] += 1
            records.append({"id": f"fwd-{pn}-{k}-{s['sense']}", "english": head, "part_of_speech": pos,
                "afaa_xonso": s["afaa_xonso"], "amharic": s["amharic"], "sense": s["sense"],
                "definition": "", "example": "", "dialect": "Karatte", "source": SOURCE,
                "source_tag": s["source_tag"], "page": pn - PAGE_OFFSET, "pdf_page": pn,
                "verification_status": "NEEDS_REVIEW", "issues": issues, "notes": ""})
    reverse = []
    for k, (pn, words) in enumerate(rv):
        xon, segs = parse_reverse(words)
        for en, am in segs:
            reverse.append({"id": f"rev-{pn}-{k}", "afaa_xonso": xon, "english": en, "amharic": am,
                "dialect": "Karatte", "source": SOURCE, "page": pn - PAGE_OFFSET, "pdf_page": pn,
                "verification_status": "NEEDS_REVIEW", "issues": [] if (xon and en) else ["incomplete"]})
    # duplicate detection on (english, xonso)
    seen = collections.Counter((r["english"].lower(), r["afaa_xonso"].lower()) for r in records)
    for r in records:
        if seen[(r["english"].lower(), r["afaa_xonso"].lower())] > 1: r["issues"].append("possible_duplicate")
    import os; os.makedirs(out, exist_ok=True)
    json.dump(records, open(f"{out}/entries_review.json", "w"), ensure_ascii=False, indent=1)
    json.dump(reverse, open(f"{out}/reverse_index_review.json", "w"), ensure_ascii=False, indent=1)
    cols = ["id","english","part_of_speech","afaa_xonso","amharic","sense","dialect","source_tag","page","pdf_page","verification_status","issues","notes"]
    with open(f"{out}/entries_review.csv", "w", newline="", encoding="utf-8-sig") as f:
        w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore"); w.writeheader()
        for r in records: w.writerow({**r, "issues": ";".join(r["issues"])})
    flagged = sum(1 for r in records if r["issues"])
    rep = {"pdf_pages": n, "forward_pages": [FIRST_PDF_PAGE, fwd_last], "reverse_start_pdf_page": rev,
           "forward_records": len(records), "reverse_records": len(reverse), "flagged_records": flagged, "issue_counts": dict(flags)}
    json.dump(rep, open(f"{out}/extraction_report.json", "w"), indent=1)
    print(json.dumps(rep, indent=1))

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else "data")
