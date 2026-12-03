-- Laura's memory. No IP addresses or visitor IDs are stored.
-- questions: what visitors ask (emails and phone numbers removed), kept 12 months, used to make Laura smarter.
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  topic TEXT NOT NULL,
  q TEXT NOT NULL,
  a TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS questions_at ON questions (at);

-- leads: only people who chose to send their details. Also emailed to Clairson.
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  business TEXT,
  need TEXT,
  page TEXT,
  transcript TEXT
);

-- knowledge: notes Laura writes for herself each week from what people asked. Newest row is used.
CREATE TABLE IF NOT EXISTS knowledge (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  at TEXT NOT NULL,
  notes TEXT NOT NULL,
  digest TEXT NOT NULL
);
