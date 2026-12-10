// Laura's spoken voice, shared by every call (10 Dec 2026, Isreal: "I want Laura to be smarter").
// The phone voice read "Clairson" as "Classen", so every spoken line goes through speakable() first.
// Emails and saved text keep the real spelling: this only changes what is said out loud.
export const VOICE = "alice"; // trial-safe basic voice; switch to Polly.Amy-Neural after upgrading Twilio
export const LANG = "en-GB";

const esc = (s) => String(s || "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c]));

export function speakable(t) {
  return String(t || "")
    .replace(/\bclairson\.co\.uk\b/gi, "clare son dot co dot uk")
    .replace(/\bclairson\.uk@gmail\.com\b/gi, "clare son dot uk at gmail dot com")
    .replace(/\bClairson's\b/gi, "Clare-son's")
    .replace(/\bClairson\b/gi, "Clare-son")
    .replace(/£\s?(\d[\d,]*)(\.\d\d)?/g, (_, a, p) => `${a} pounds${p && p !== ".00" ? " " + p.slice(1) : ""}`)
    .replace(/say stop if you want (it|them) held\.?/gi, "If you want it held back, just say stop.")
    .replace(/\bTikTok\b/g, "Tik Tok")
    .replace(/\s*[–—]\s*/g, ", ")
    .replace(/\s*\/\s*/g, " or ")
    .replace(/[*#_`]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export const say = (t) => `<Say voice="${VOICE}" language="${LANG}">${esc(speakable(t))}</Say>`;
