-- Laura Pro (10 Dec 2026): this week's social media trends (refreshed by web search every few days)
-- and Laura's own house notes (rewritten weekly from how members use and change her work).
CREATE TABLE IF NOT EXISTS pro_trends (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, body TEXT NOT NULL, sources TEXT NOT NULL DEFAULT '');
CREATE TABLE IF NOT EXISTS pro_notes (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, notes TEXT NOT NULL);
