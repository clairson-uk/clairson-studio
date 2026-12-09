-- One-time sign-in links for the private HQ page. Only a hash of each link is kept.
CREATE TABLE IF NOT EXISTS hq_tokens (h TEXT PRIMARY KEY, at TEXT NOT NULL, exp INTEGER NOT NULL, used INTEGER NOT NULL DEFAULT 0);
