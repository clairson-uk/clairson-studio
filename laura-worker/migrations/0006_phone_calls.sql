-- Laura answers the phone (6 Dec 2026): one row per inbound call.
CREATE TABLE IF NOT EXISTS phone_calls (
  sid TEXT PRIMARY KEY,
  at TEXT NOT NULL,
  caller TEXT,
  transcript TEXT,
  status TEXT
);
