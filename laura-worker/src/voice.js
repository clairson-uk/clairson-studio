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

// "Repeat that" and friends (Isreal, 10 Dec 2026: "when I say repeat what you said, make her repeat herself").
export const wantsRepeat = (t) => /^\s*(please\s+)?(repeat|say (that|it) again|what did you say|come again|pardon|sorry\??\s*$|can you repeat|again\??\s*$|you said something)/i.test(String(t || "")) ||
  /\b(repeat (that|yourself|it|what you said)|say that again|didn'?t (catch|hear) (that|you))\b/i.test(String(t || ""));

// Laura's own ElevenLabs voice on calls to Isreal (10 Dec 2026, his ask). Every <Say> in the reply is turned into
// <Play> of her cloned voice, cached in D1. If ElevenLabs fails or is slow, the basic Twilio voice is kept.
const LAURA_VOICE_ID = "SnHJyukE3G7l6pFYOAX7"; // "Laura from Clairson (AI)"
const unesc = (s) => s.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");

async function sha(t) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(d)].map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

async function ttsKey(env, text) {
  const key = await sha(LAURA_VOICE_ID + "|v1|" + text);
  const hit = await env.DB.prepare("SELECT 1 FROM tts_cache WHERE key = ?").bind(key).first().catch(() => null);
  if (hit) return key;
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 6000);
  try {
    const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${LAURA_VOICE_ID}?output_format=mp3_22050_32`, {
      method: "POST", signal: ctl.signal,
      headers: { "xi-api-key": env.ELEVENLABS_API_KEY, "content-type": "application/json", accept: "audio/mpeg" },
      body: JSON.stringify({ text, model_id: "eleven_flash_v2_5", voice_settings: { stability: 0.5, similarity_boost: 0.75 } }),
    });
    if (!r.ok) { console.log("tts failed", r.status); return null; }
    const audio = new Uint8Array(await r.arrayBuffer());
    await env.DB.prepare("INSERT OR REPLACE INTO tts_cache (key, audio, chars, created) VALUES (?, ?, ?, ?)").bind(key, audio, text.length, new Date().toISOString()).run();
    return key;
  } catch (e) { console.log("tts error", String(e)); return null; } finally { clearTimeout(timer); }
}

export async function lauraVoice(env, origin, res) {
  if (!env.ELEVENLABS_API_KEY || !env.DB || !(res instanceof Response)) return res;
  if (!(res.headers.get("content-type") || "").includes("xml")) return res;
  let xml = await res.text();
  const found = [...xml.matchAll(/<Say voice="[^"]*" language="[^"]*">([\s\S]*?)<\/Say>/g)];
  const keys = await Promise.all(found.map((m) => ttsKey(env, unesc(m[1])).catch(() => null)));
  found.forEach((m, i) => { if (keys[i]) xml = xml.replace(m[0], `<Play>${origin}/twilio/audio/${keys[i]}.mp3</Play>`); });
  return new Response(xml, { status: res.status, headers: { "content-type": "text/xml" } });
}

export async function serveAudio(env, path) {
  const key = (path.match(/^\/twilio\/audio\/([0-9a-f]{32})\.mp3$/) || [])[1];
  if (!key || !env.DB) return new Response("not found", { status: 404 });
  const row = await env.DB.prepare("SELECT audio FROM tts_cache WHERE key = ?").bind(key).first().catch(() => null);
  if (!row) return new Response("not found", { status: 404 });
  return new Response(new Uint8Array(row.audio), { headers: { "content-type": "audio/mpeg", "cache-control": "public, max-age=86400" } });
}
