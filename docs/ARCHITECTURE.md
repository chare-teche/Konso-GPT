# Architecture
Offline-first. The app bundles the dictionary (`mobile/assets/dictionary.json`) and works without a server.
The optional FastAPI server adds shared contributions and review. Search logic is duplicated in `mobile/src/dictionary.ts`
and `backend/app/search.py` with the same ranking: exact (100), prefix (70), whole word (60), substring (30).

Decisions: (1) retrieval before generation, never the reverse; (2) dialects are separate values, never merged;
(3) every record carries source, page and verification status; (4) no paid service is required.
