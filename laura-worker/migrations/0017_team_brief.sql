-- What each chat is working on, so Laura knows the whole team on calls (Isreal, 11 Dec 2026)
CREATE TABLE IF NOT EXISTS team_brief (chat TEXT PRIMARY KEY, status TEXT NOT NULL, at TEXT NOT NULL);
ALTER TABLE calls ADD COLUMN brief TEXT;
