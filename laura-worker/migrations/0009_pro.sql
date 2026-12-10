-- Laura Pro, test version (10 Dec 2026). Members, their saved business profile, what Laura made for them,
-- and one-time sign-in links (only a hash of each link is kept).
CREATE TABLE IF NOT EXISTS pro_members (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT UNIQUE NOT NULL, created TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'test');
CREATE TABLE IF NOT EXISTS pro_profiles (member_id INTEGER PRIMARY KEY, data TEXT NOT NULL, updated TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS pro_items (id INTEGER PRIMARY KEY AUTOINCREMENT, member_id INTEGER NOT NULL, kind TEXT NOT NULL, title TEXT NOT NULL, body TEXT NOT NULL, at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS pro_items_member ON pro_items (member_id, id);
CREATE TABLE IF NOT EXISTS pro_tokens (h TEXT PRIMARY KEY, email TEXT NOT NULL, exp INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0);
