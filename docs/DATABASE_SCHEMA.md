# Database schema
Full PostgreSQL design: `docs/schema.sql` (design only, not yet migrated or tested on PostgreSQL).
Running today: SQLite table `contributions` in `backend/app/main.py`; dictionary entries are read from `data/entries_review.json`.
Provenance: each entry links to a source and a page; every review and edit is a row, so history is never overwritten.
