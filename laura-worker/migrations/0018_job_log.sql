-- One row per Laura Pro job: what it cost us in searches and time (11 Dec 2026), so the daily caps are set on real numbers.
CREATE TABLE IF NOT EXISTS job_log (id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL, who TEXT, kind TEXT, searches INTEGER, ms INTEGER, owner INTEGER, chars INTEGER);
CREATE INDEX IF NOT EXISTS job_log_at ON job_log (at);
