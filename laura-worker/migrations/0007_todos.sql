-- Isreal's own to-do list for Laura's evening check-in calls (9 Dec 2026).
CREATE TABLE IF NOT EXISTS todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  item TEXT NOT NULL,
  added TEXT NOT NULL,
  done_at TEXT,
  asked INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS todos_open ON todos (done_at);
