-- 10 Dec 2026: Laura's voice is made when Twilio fetches it, so the call never waits on ElevenLabs.
ALTER TABLE tts_cache ADD COLUMN text TEXT;
