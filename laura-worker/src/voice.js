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

// Quick: only saves the line. The audio is made when Twilio asks for it (serveAudio), so replies stay fast.
async function ttsKey(env, text) {
  const key = await sha(LAURA_VOICE_ID + "|v2|" + text); // v2: calmer phone voice, 11 Dec 2026
  await env.DB.prepare("INSERT OR IGNORE INTO tts_cache (key, audio, chars, created, text) VALUES (?, ?, ?, ?, ?)").bind(key, new Uint8Array(0), text.length, new Date().toISOString(), text).run();
  return key;
}

const COACH = "\u0001coach:";
const COACH_T = "\u0001coachT:";
const THEO_VOICE_ID = "JBFqnCBsd6RMkjVDRZzb"; // ElevenLabs premade warm British male, used as "Theo" (Isreal, 11 Dec 2026)
// Cheap backup voice (Isreal, 12 Dec 2026, 20:47: "bring the most efficient options first"): Deepgram Aura-2 on
// Cloudflare Workers AI, about $0.03 per 1,000 characters against ElevenLabs' far higher rate. Used when ElevenLabs
// refuses or fails. "pandora" is meant to be a British female voice: check it by ear on a real call.
async function deepgramAudio(env, key, text) {
  if (!env.AI) throw new Error("no AI binding");
  const out = await env.AI.run("@cf/deepgram/aura-2-en", { text: String(text).replace(/!/g, ".").slice(0, 1900), speaker: env.BACKUP_VOICE || "pandora", encoding: "mp3" });
  let audio;
  if (out instanceof ReadableStream) audio = new Uint8Array(await new Response(out).arrayBuffer());
  else if (out && out.audio) audio = Uint8Array.from(atob(out.audio), (c) => c.charCodeAt(0));
  else if (out instanceof ArrayBuffer || ArrayBuffer.isView(out)) audio = new Uint8Array(out.buffer || out);
  if (!audio || audio.length < 500) throw new Error("deepgram empty");
  await env.DB.prepare("UPDATE tts_cache SET audio = ? WHERE key = ?").bind(audio, key).run();
  return audio;
}

async function makeAudio(env, key, text) {
  // Filming coach lines (Isreal, 11 Dec 2026: "make it very clear and very smooth"): the higher quality model and full
  // quality audio. Phone calls keep the fast model, because there speed matters most.
  const theo = text.startsWith(COACH_T); if (theo) text = COACH + text.slice(COACH_T.length);
  const coach = text.startsWith(COACH); if (coach) text = text.slice(COACH.length);
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${theo ? THEO_VOICE_ID : LAURA_VOICE_ID}?output_format=${coach ? "mp3_44100_128" : "mp3_22050_32"}`, {
    method: "POST", signal: AbortSignal.timeout(15000),
    headers: { "xi-api-key": env.ELEVENLABS_API_KEY, "content-type": "application/json", accept: "audio/mpeg" },
    body: JSON.stringify(coach
      ? { text, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.6, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true, speed: 0.97 } }
      : { text: text.replace(/!/g, "."), model_id: "eleven_flash_v2_5", voice_settings: { stability: 0.72, similarity_boost: 0.75, style: 0, speed: 0.95 } }), // calmer phone voice (Isreal, 11 Dec 2026, 16:22: "too hyper... chill, calm, more professional")
  });
  if (!r.ok) {
    // Voice account refused (401 bad key or out of characters, 402, 429): stop using it for 30 minutes so calls fall
    // back to the basic Twilio voice instead of Twilio saying "application error" (Isreal, 12 Dec 2026, 20:29).
    if ([401, 402, 403, 429].includes(r.status)) await env.DB.prepare("INSERT OR REPLACE INTO tts_cache (key, audio, chars, created, text) VALUES ('down', ?, 0, ?, ?)").bind(new Uint8Array(0), new Date().toISOString(), "tts " + r.status).run().catch(() => {});
    if (!theo && !coach) return deepgramAudio(env, key, text);
    throw new Error("tts " + r.status);
  }
  const audio = new Uint8Array(await r.arrayBuffer());
  await env.DB.prepare("UPDATE tts_cache SET audio = ? WHERE key = ?").bind(audio, key).run();
  return audio;
}

// Make a line's audio ahead of time (calls: while the filler plays), so Twilio finds it ready.
export async function warmVoice(env, t) {
  if (!env.ELEVENLABS_API_KEY || !env.DB) return;
  const text = speakable(String(t || ""));
  if (!text) return;
  const key = await ttsKey(env, text);
  const row = await env.DB.prepare("SELECT length(audio) AS n FROM tts_cache WHERE key = ?").bind(key).first().catch(() => null);
  if (!row || !row.n) await makeAudio(env, key, text);
}

export async function lauraVoice(env, origin, res) {
  if (!env.ELEVENLABS_API_KEY || !env.DB || !(res instanceof Response)) return res;
  if (!(res.headers.get("content-type") || "").includes("xml")) return res;
  const down = await env.DB.prepare("SELECT created FROM tts_cache WHERE key = 'down'").first().catch(() => null);
  let xml = await res.text();
  if (down && Date.now() - Date.parse(down.created) < 30 * 60e3) {
    // ElevenLabs refused lately: make each line with the cheap Deepgram voice now, and keep the basic Twilio voice for
    // any line that isn't ready within 4 seconds, so a call never hears "application error".
    const found = [...xml.matchAll(/<Say voice="[^"]*" language="[^"]*">([\s\S]*?)<\/Say>/g)];
    const keys = await Promise.all(found.map(async (m) => {
      try {
        const text = unesc(m[1]), key = await ttsKey(env, "\u0001dg:" + text); // own cache key, so Laura's real voice returns once ElevenLabs is back
        const row = await env.DB.prepare("SELECT length(audio) AS n FROM tts_cache WHERE key = ?").bind(key).first().catch(() => null);
        if (row && row.n) return key;
        return await Promise.race([deepgramAudio(env, key, text).then(() => key), new Promise((r) => setTimeout(() => r(null), 4000))]);
      } catch (e) { return null; }
    }));
    found.forEach((m, i) => { if (keys[i]) xml = xml.replace(m[0], `<Play>${origin}/twilio/audio/${keys[i]}.mp3</Play>`); });
    return new Response(xml, { status: res.status, headers: { "content-type": "text/xml" } });
  }
  const found = [...xml.matchAll(/<Say voice="[^"]*" language="[^"]*">([\s\S]*?)<\/Say>/g)];
  const keys = await Promise.all(found.map((m) => ttsKey(env, unesc(m[1])).catch(() => null)));
  found.forEach((m, i) => { if (keys[i]) xml = xml.replace(m[0], `<Play>${origin}/twilio/audio/${keys[i]}.mp3</Play>`); });
  return new Response(xml, { status: res.status, headers: { "content-type": "text/xml" } });
}

export async function serveAudio(env, path) {
  const key = (path.match(/^\/twilio\/audio\/([0-9a-f]{32})\.mp3$/) || [])[1];
  if (!key || !env.DB) return new Response("not found", { status: 404 });
  const row = await env.DB.prepare("SELECT audio, text FROM tts_cache WHERE key = ?").bind(key).first().catch(() => null);
  if (!row) return new Response("not found", { status: 404 });
  let audio = new Uint8Array(row.audio || []);
  if (!audio.length) { try { audio = await makeAudio(env, key, row.text || ""); } catch (e) { console.log("tts failed", String(e)); return new Response("tts failed", { status: 502 }); } }
  return new Response(audio, { headers: { "content-type": "audio/mpeg", "cache-control": "public, max-age=86400" } });
}

// Laura Studio filming coach: one spoken line -> a cached audio link in Laura's own voice.
export async function coachVoice(request, env) {
  const H = { "content-type": "application/json", "access-control-allow-origin": request.headers.get("origin") || "*" };
  const out = (o, st = 200) => new Response(JSON.stringify(o), { status: st, headers: H });
  const origin = request.headers.get("origin") || "";
  if (!/^https:\/\/(www\.)?clairson\.co\.uk$|^http:\/\/localhost(:\d+)?$/.test(origin)) return out({ error: "no" }, 403);
  if (!env.ELEVENLABS_API_KEY || !env.DB) return out({ error: "off" }, 503);
  let b = {}; try { b = await request.json(); } catch (e) { }
  const text = speakable(String(b.text || "")).replace(/\s+/g, " ").trim().slice(0, 320);
  if (!text) return out({ error: "empty" }, 400);
  const day = new Date().toISOString().slice(0, 10), ip = (request.headers.get("cf-connecting-ip") || "x").slice(0, 45);
  const n = async (w) => ((await env.DB.prepare("SELECT n FROM usage WHERE day = ? AND who = ?").bind(day, w).first().catch(() => null)) || {}).n || 0;
  if ((await n("coach:" + ip)) >= 200 || (await n("coach:all")) >= 3000) return out({ error: "limit" }, 429);
  const key = await ttsKey(env, (b.voice === "theo" ? COACH_T : COACH) + text);
  for (const w of ["coach:" + ip, "coach:all"]) await env.DB.prepare("INSERT INTO usage (day, who, n) VALUES (?, ?, 1) ON CONFLICT(day, who) DO UPDATE SET n = n + 1").bind(day, w).run().catch(() => {});
  return out({ url: new URL(request.url).origin + "/twilio/audio/" + key + ".mp3" });
}
