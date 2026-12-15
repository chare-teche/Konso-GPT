# Dictionary extraction
The PDF has a clean text layer (267 pages, fonts embedded), so OCR is not needed. Layout: two columns per page, printed page = PDF page minus 27.
- PDF pages 28-189: English to Xonso to Amharic. Headword is bold, part of speech italic, then Xonso, Amharic and a source tag such as `{inkil}`.
- PDF pages 190-267: reverse index, Xonso headword (bold Charis) then English and Amharic, senses split by `;`.

Result of the last run: 3,415 forward records, 2,604 reverse records, 169 flagged.
Issue counts: {"no_headword": 1, "no_pos": 131, "no_amharic": 28, "no_source_tag": 66, "no_xonso": 3}.
Flags: no_headword, no_pos, no_xonso, no_amharic, no_source_tag, ethiopic_in_xonso, possible_duplicate.
Known limits: the front matter says about 3,310 entries; the extractor finds more records because multi-sense entries become one record per sense. Not yet checked against the book by a person.
Run: `python tools/extract_dictionary.py dictionary.pdf data`
