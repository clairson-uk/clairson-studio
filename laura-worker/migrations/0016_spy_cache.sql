-- Saved "top posts" research per account, so a username loads instantly next time and we can show what changed (Isreal, 11 Dec 2026)
CREATE TABLE IF NOT EXISTS spy_cache (acct TEXT PRIMARY KEY, data TEXT, t INTEGER, prev TEXT, prev_t INTEGER);
