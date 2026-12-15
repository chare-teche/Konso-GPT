# AI and RAG design
Now: keyword retrieval, then an answer built only from the retrieved records (`backend/app/rag.py`). No match returns `NO_MATCH` and asks for a native speaker.
Next: embeddings for fuzzy search; an `LLMProvider` adapter that may only rephrase retrieved records and must cite them; evaluation set from reviewed examples
(exact match, retrieval precision/recall, dialect correctness, native-speaker rating). No fine-tuning until the reviewed dataset and evaluation exist.
