-- Free daily question count per visitor. "who" is a one-way hash of the visitor's address with a secret salt; rows older than 2 days are deleted.
CREATE TABLE IF NOT EXISTS usage (day TEXT NOT NULL, who TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, who));
