-- Group questions into conversations, and keep a tidy summary of each one.
ALTER TABLE questions ADD COLUMN convo TEXT;
CREATE INDEX IF NOT EXISTS questions_convo ON questions (convo);
CREATE TABLE IF NOT EXISTS convos (
  convo TEXT PRIMARY KEY, first_at TEXT, last_at TEXT, turns INTEGER,
  business TEXT, place TEXT, problem TEXT, wants TEXT, fit TEXT, warmth TEXT,
  summary TEXT, lead INTEGER DEFAULT 0, summarised_at TEXT
);
