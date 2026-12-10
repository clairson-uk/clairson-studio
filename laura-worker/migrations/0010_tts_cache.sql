-- Laura's ElevenLabs voice on calls (10 Dec 2026): spoken lines cached as mp3 so Twilio can <Play> them.
CREATE TABLE IF NOT EXISTS tts_cache (key TEXT PRIMARY KEY, audio BLOB NOT NULL, chars INTEGER, created TEXT);
ALTER TABLE calls ADD COLUMN talk TEXT;
