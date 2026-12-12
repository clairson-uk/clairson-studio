-- Visit logger (12 Dec 2026): daily counts only, no person-level data. See src/visits.js.
CREATE TABLE IF NOT EXISTS visit_log (day TEXT NOT NULL, area TEXT NOT NULL, path TEXT NOT NULL, kind TEXT NOT NULL, label TEXT NOT NULL DEFAULT '', dev TEXT NOT NULL DEFAULT 'd', n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, area, path, kind, label, dev));
CREATE INDEX IF NOT EXISTS visit_log_day ON visit_log (day);
