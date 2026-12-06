-- Laura rings Isreal (6 Dec 2026): one row per call request.
CREATE TABLE IF NOT EXISTS calls (
  id TEXT PRIMARY KEY,
  at TEXT NOT NULL,
  ask TEXT NOT NULL,
  answer TEXT,
  status TEXT NOT NULL,
  call_sid TEXT
);
CREATE INDEX IF NOT EXISTS calls_at ON calls (at);
