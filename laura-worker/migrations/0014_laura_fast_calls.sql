-- Faster phone turns and Laura's memory (11 Dec 2026)
ALTER TABLE calls ADD COLUMN pending TEXT;
CREATE TABLE IF NOT EXISTS laura_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, note TEXT NOT NULL);
