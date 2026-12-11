-- Clairson's shared library (11 Dec 2026): what we have found out about who is doing well in each trade and town.
-- Filled automatically when an owner asks the crew to scout, and each morning from yesterday's website chats.
-- Kept by trade and town only: never a visitor's name, email or the name of the business that asked.
CREATE TABLE IF NOT EXISTS pro_library (id INTEGER PRIMARY KEY AUTOINCREMENT, trade_key TEXT NOT NULL, town_key TEXT NOT NULL, trade TEXT NOT NULL, town TEXT NOT NULL, kind TEXT NOT NULL, body TEXT NOT NULL, links TEXT NOT NULL DEFAULT '', at TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS pro_library_key ON pro_library (trade_key, town_key, id);
