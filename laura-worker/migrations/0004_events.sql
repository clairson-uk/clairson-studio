-- Daily counts only (no personal data): chat opens, first questions, button taps, booking-link clicks, AI usage, alerts sent.
CREATE TABLE IF NOT EXISTS events (day TEXT NOT NULL, kind TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (day, kind));
