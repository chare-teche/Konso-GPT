-- Planned PostgreSQL schema (design, not yet migrated)
CREATE TYPE verification_status AS ENUM ('DICTIONARY_VERIFIED','NATIVE_SPEAKER_VERIFIED','MULTIPLE_SPEAKER_VERIFIED','USER_PROVIDED_UNVERIFIED','AI_GENERATED_UNVERIFIED','NEEDS_REVIEW');
CREATE TABLE roles (id serial PRIMARY KEY, name text UNIQUE NOT NULL);
CREATE TABLE users (id serial PRIMARY KEY, email text UNIQUE NOT NULL, password_hash text NOT NULL, role_id int REFERENCES roles, created_at timestamptz DEFAULT now(), deleted_at timestamptz);
CREATE TABLE contributors (id serial PRIMARY KEY, user_id int REFERENCES users, display_name text, public boolean DEFAULT false);
CREATE TABLE sources (id serial PRIMARY KEY, title text NOT NULL, author text, year int, notes text);
CREATE TABLE dictionary_pages (id serial PRIMARY KEY, source_id int REFERENCES sources, page int NOT NULL, pdf_page int, UNIQUE (source_id, page));
CREATE TABLE dialects (id serial PRIMARY KEY, name text UNIQUE NOT NULL);
CREATE TABLE language_entries (id serial PRIMARY KEY, lang text NOT NULL, text text NOT NULL, part_of_speech text, definition text, dialect_id int REFERENCES dialects,
  source_id int REFERENCES sources, page_id int REFERENCES dictionary_pages, status verification_status NOT NULL DEFAULT 'NEEDS_REVIEW', notes text, created_at timestamptz DEFAULT now());
CREATE TABLE translations (id serial PRIMARY KEY, from_entry int REFERENCES language_entries, to_entry int REFERENCES language_entries, sense int DEFAULT 1, status verification_status NOT NULL DEFAULT 'NEEDS_REVIEW', source_tag text);
CREATE TABLE examples (id serial PRIMARY KEY, entry_id int REFERENCES language_entries, sentence text NOT NULL, translation text, status verification_status NOT NULL DEFAULT 'NEEDS_REVIEW');
CREATE TABLE audio_files (id serial PRIMARY KEY, entry_id int REFERENCES language_entries, speaker_id int REFERENCES contributors, uri text NOT NULL, consent_given_at timestamptz NOT NULL, consent_text text NOT NULL, status verification_status NOT NULL DEFAULT 'NEEDS_REVIEW');
CREATE TABLE pronunciation_records (id serial PRIMARY KEY, entry_id int REFERENCES language_entries, ipa text, audio_id int REFERENCES audio_files);
CREATE TABLE corrections (id serial PRIMARY KEY, entry_id int REFERENCES language_entries, proposed jsonb NOT NULL, contributor_id int REFERENCES contributors, state text DEFAULT 'PENDING');
CREATE TABLE reviews (id serial PRIMARY KEY, target_table text NOT NULL, target_id int NOT NULL, reviewer_id int REFERENCES users, decision text NOT NULL, comment text, at timestamptz DEFAULT now());
CREATE TABLE lessons (id serial PRIMARY KEY, title text NOT NULL, topic text, published boolean DEFAULT false, reviewed_by int REFERENCES users);
CREATE TABLE exercises (id serial PRIMARY KEY, lesson_id int REFERENCES lessons, kind text, prompt text, answer_entry int REFERENCES language_entries);
CREATE TABLE quiz_questions (id serial PRIMARY KEY, lesson_id int REFERENCES lessons, question text, options jsonb, correct int);
CREATE TABLE learning_progress (id serial PRIMARY KEY, user_id int REFERENCES users, lesson_id int REFERENCES lessons, score int, at timestamptz DEFAULT now());
CREATE TABLE conversations (id serial PRIMARY KEY, user_id int REFERENCES users, started_at timestamptz DEFAULT now());
CREATE TABLE messages (id serial PRIMARY KEY, conversation_id int REFERENCES conversations, role text, body text, sources jsonb, at timestamptz DEFAULT now());
CREATE TABLE feedback (id serial PRIMARY KEY, message_id int REFERENCES messages, user_id int REFERENCES users, rating int, comment text);
CREATE TABLE audit_logs (id bigserial PRIMARY KEY, actor_id int REFERENCES users, action text NOT NULL, target text, detail jsonb, at timestamptz DEFAULT now());
