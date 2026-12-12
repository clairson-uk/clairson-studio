// Laura rings Isreal (Twilio). Added 6 Dec 2026.
// How a call starts: any Clairson chat or task emails laura-call@clairson.co.uk FROM clairson.uk@gmail.com
// (Cloudflare Email Routing sends that address to this Worker). Subject = what Laura says (max 300 characters).
// Only mail from Isreal's own Gmail that passes Gmail's DKIM check can start a call. Max 20 calls a day (was 10 until 10 Dec 2026).
// No quiet hours (Isreal, 9 Dec 2026, 22:50: "remove" them, Laura can ring any time). Was 21:30 to 07:30 UK.
// On the call Laura reads the message, asks what to do, listens, reads his answer back and asks "yes or no".
// A confirmed answer is saved (table calls) and emailed to Isreal ("Laura calls: ..."), where every chat reads it.
// Money, sending in his name, the name, handle or logo still need his yes typed in a chat: the email says so.
// Secrets (Cloudflare only): TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, LAURA_NUMBER, ISREAL_MOBILE.

import { todoEmail } from "./checkin.js";
import { say, LANG, wantsRepeat, warmVoice } from "./voice.js";

const OWNER = "clairson.uk@gmail.com";
const MAX_CALLS_PER_DAY = 20; // Isreal, 10 Dec 2026 16:45: "increase it to 20"

const esc = (s) => String(s || "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c]));
const twiml = (inner) => new Response(`<?xml version="1.0" encoding="UTF-8"?><Response>${inner}</Response>`, { headers: { "content-type": "text/xml" } });

function ukHour() {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
  const h = Number(parts.find((p) => p.type === "hour").value), m = Number(parts.find((p) => p.type === "minute").value);
  return h + m / 60;
}
const quietHours = () => false; // off since 9 Dec 2026, Isreal's call

function base(request) { const u = new URL(request.url); return `${u.protocol}//${u.host}`; }

// Twilio request signature: HMAC-SHA1 (auth token) of the full URL + sorted POST params, base64.
export async function validTwilio(request, env, params) {
  // A private key in Laura's own webhook links (secret LAURA_HOOK_KEY) is enough on its own.
  const k = new URL(request.url).searchParams.get("k") || "";
  if (env.LAURA_HOOK_KEY && k.length > 20 && k === env.LAURA_HOOK_KEY) return true;
  const sig = request.headers.get("X-Twilio-Signature") || "";
  if (!sig || !env.TWILIO_AUTH_TOKEN) return false;
  let data = request.url;
  for (const k of Object.keys(params).sort()) data += k + params[k];
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.TWILIO_AUTH_TOKEN), { name: "HMAC", hash: "SHA-1" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  const expect = btoa(String.fromCharCode(...new Uint8Array(mac)));
  if (expect.length !== sig.length) return false;
  let diff = 0; for (let i = 0; i < expect.length; i++) diff |= expect.charCodeAt(i) ^ sig.charCodeAt(i);
  return diff === 0;
}

function callTwiml(origin, id, message, key) {
  return `${say("Hi Isreal, it's Laura.")}${say(message)}` +
    `<Gather input="speech" language="${LANG}" speechTimeout="auto" timeout="6" action="${origin}/twilio/answer?id=${id}&amp;k=${key}" method="POST">` +
    `${say("What do you want me to do? Just say it, or hang up if it's fine.")}</Gather>` +
    say("No problem, it's in your email too. Bye.");
}

// Trial accounts refuse inline Twiml and extra options, so Twilio fetches the script from /twilio/say.
export async function placeCall(env, origin, id, path = "/twilio/say") {
  const form = new URLSearchParams({ To: env.ISREAL_MOBILE, From: env.LAURA_NUMBER, Url: `${origin}${path}?id=${id}&k=${encodeURIComponent(env.LAURA_HOOK_KEY || "")}` });
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/Calls.json`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded", authorization: "Basic " + btoa(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`) },
    body: form,
  });
  const out = await res.json().catch(() => ({}));
  if (res.ok) await wireInbound(env).catch(() => {}); // keep Laura's number answering callers (safe to repeat)
  return { ok: res.ok, sid: out.sid || "", error: res.ok ? "" : String(out.message || res.status).slice(0, 160) };
}

// Ask Laura to ring Isreal. Used by the email trigger (any chat or task) and by the website chat itself.
// Returns the status: "calling" or "emailed" (with the reason in the email).
export async function requestCall(env, text, emailIsreal) {
  text = String(text || "").replace(/\s+/g, " ").trim().slice(0, 300);
  if (!text) return "skipped";
  const configured = env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.LAURA_NUMBER && env.ISREAL_MOBILE;
  const day = new Date().toISOString().slice(0, 10);
  const used = env.DB ? await env.DB.prepare("SELECT COUNT(*) AS n FROM calls WHERE substr(at,1,10) = ? AND status != 'emailed'").bind(day).first().catch(() => ({ n: 0 })) : { n: 0 };
  const id = crypto.randomUUID();
  let status = "calling", note = "", callSid = "";
  if (!configured) { status = "emailed"; note = "Laura's phone isn't set up yet."; }
  else if (quietHours()) { status = "emailed"; note = "Quiet hours (21:30 to 07:30), so no call."; }
  else if ((used && used.n) >= MAX_CALLS_PER_DAY) { status = "emailed"; note = `Already ${MAX_CALLS_PER_DAY} calls today, so no call.`; }
  if (env.DB) await env.DB.prepare("INSERT INTO calls (id, at, ask, status, call_sid) VALUES (?, ?, ?, ?, ?)").bind(id, new Date().toISOString(), text, status, "").run().catch(() => {});
  if (status === "calling") {
    const r = await placeCall(env, env.PUBLIC_BASE || "https://laura.clairson-uk.workers.dev", id);
    if (!r.ok) { status = "emailed"; note = "The call failed: " + r.error; }
    callSid = r.sid;
    if (env.DB) await env.DB.prepare("UPDATE calls SET status = ?, call_sid = ? WHERE id = ?").bind(status, callSid, id).run().catch(() => {});
  }
  if (status === "emailed") await emailIsreal(env, "Laura calls: needs you (no call made)", `${text}\n\n${note}\nReply in any Clairson chat.`);
  return status;
}

// Called from the Worker's email() handler.
export async function handleCallEmail(message, env, ctx, emailIsreal) {
  const to = String(message.to || "").toLowerCase();
  if (!to.startsWith("laura-call@")) { message.setReject("Unknown address"); return; }
  const from = String(message.from || "").toLowerCase();
  const auth = String(message.headers.get("Authentication-Results") || "").toLowerCase();
  const dkimOk = /dkim=pass[^;]*header\.(d|i)=@?gmail\.com/.test(auth);
  if (from !== OWNER || !dkimOk) { console.log("call email refused", from); return; }
  const subject = decodeSubject(message.headers.get("Subject"));
  if (await todoEmail(env, subject)) return;
  // "BRIEF: Studio: filming the agent videos today" keeps Laura's picture of each chat fresh (11 Dec 2026).
  { const m = subject.match(/^BRIEF\s*:\s*(HQ|Studio|Growth|Clients)\s*:\s*(.+)$/i); if (m && env.DB) { await env.DB.prepare("INSERT INTO team_brief (chat, status, at) VALUES (?, ?, ?) ON CONFLICT(chat) DO UPDATE SET status = excluded.status, at = excluded.at").bind(m[1][0].toUpperCase() + m[1].slice(1).toLowerCase(), m[2].slice(0, 600), new Date().toISOString()).run().catch(() => {}); return; } }
  await requestCall(env, subject, emailIsreal);
}

// Gmail encodes subjects with £, ' or emoji as =?UTF-8?Q?...?= or =?UTF-8?B?...?= (10 Dec 2026: Laura read the code aloud).
export function decodeSubject(raw) {
  const s = String(raw || "").replace(/\?=\s+=\?/g, "?==?");
  return s.replace(/=\?([^?]+)\?([QqBb])\?([^?]*)\?=/g, (_, cs, enc, txt) => {
    try {
      let bytes;
      if (enc.toUpperCase() === "B") bytes = Uint8Array.from(atob(txt), (c) => c.charCodeAt(0));
      else {
        const t = txt.replace(/_/g, " "); const out = [];
        for (let i = 0; i < t.length; i++) {
          if (t[i] === "=" && /^[0-9A-Fa-f]{2}$/.test(t.slice(i + 1, i + 3))) { out.push(parseInt(t.slice(i + 1, i + 3), 16)); i += 2; }
          else out.push(t.charCodeAt(i));
        }
        bytes = new Uint8Array(out);
      }
      return new TextDecoder(cs).decode(bytes);
    } catch { return ""; }
  }).replace(/\s+/g, " ").trim();
}

function readJson(t) {
  t = String(t || "");
  try { return JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)); }
  catch { const say = t.replace(/[{}\[\]"]/g, "").trim(); if (say) return { say: say.slice(0, 500), send: [], end: false }; throw new Error("empty"); }
}

// Isreal rings Laura's number (10 Dec 2026: "I should be able to call her"). Callers who aren't Isreal still go to phone.js.
export async function isrealInbound(request, env) {
  const params = Object.fromEntries(new URLSearchParams(await request.text()));
  const norm = (n) => String(n || "").replace(/[^\d]/g, "").replace(/^0/, "44");
  if (!env.ISREAL_MOBILE || norm(params.From) !== norm(env.ISREAL_MOBILE)) return null;
  if (!(await validTwilio(request, env, params))) return null;
  const id = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO calls (id, at, ask, status, call_sid) VALUES (?, ?, ?, ?, ?)").bind(id, new Date().toISOString(), "Isreal rang Laura", "live", params.CallSid || "").run();
  const u = new URL(request.url); const origin = `${u.protocol}//${u.host}`; const key = encodeURIComponent(env.LAURA_HOOK_KEY || "");
  return twiml(`<Gather input="speech" language="${LANG}" speechTimeout="auto" timeout="8" action="${origin}/twilio/answer?id=${id}&amp;k=${key}" method="POST">${say("Hi Isreal, it's Laura. What can I do for you?")}</Gather>` +
    `<Redirect method="POST">${origin}/twilio/answer?id=${id}&amp;k=${key}</Redirect>`);
}

// Twilio webhooks: /twilio/answer (what he said) and /twilio/confirm (yes or no).
const CHATS = "HQ (overall running, website, admin, anything else), Studio (content and social media: videos, posts, captions, replies), Growth (strategy and ads), Clients (clients, onboarding, leads, business set-up)";
const CALL_TALK = (ask, inbound) => `You are Laura, the AI assistant at Clairson (Isreal's UK web, ads and social studio), on a phone call with Isreal, the owner.
${inbound ? "Isreal rang you." : `You rang to tell him: "${ask}"`}
Talk like a real person on the phone: calm, warm, relaxed, British, usually one to three short spoken sentences. No lists, no symbols, no dashes, no markdown, no exclamation marks.
Your manner (Isreal, 11 Dec 2026: "too hyper... chill, calm, still show a bit of emotion, more professional, more casual"): steady and easy-going, like a calm, capable colleague at the end of a good day. Low energy, never bubbly or over-excited. Show feeling lightly and only when it fits (a quiet "that's good news", a sympathetic "that's annoying"). Vary how you start; don't open every turn with a reaction word, and never say "amazing", "awesome", "love that" or "great question".
Listening: he talks in bursts with pauses and "um"s, and the line may cut him off mid-thought. If what he said looks unfinished, just say "Go on" or "Mm, and?" and let him finish. If you only caught part of it, say what you heard in a few words and ask about the missing bit. Never guess a whole job from half a sentence.
The speech-to-text is messy: read for meaning ("Claire son", "Classen" = Clairson; "the code" may be "the call").
You can chat as long as he likes. Never end the call unless he says bye, that's all, or clearly wants to go.
Your main job: take jobs for the team. The team is four Claude chats: ${CHATS}.
When he gives a job, work out which chat it's for (ask if unclear), and get the details a chat needs to just do it: what, by when, anything to avoid. Then read it back in a sentence and ask "shall I send that to <chat>?". Only when he says yes, put it in "send".
Answer his questions honestly from what you know. If you don't know (today's numbers, whether a post went out), say you'll have the chat check and email him, and add that as a job.
Money, sending emails in his name, or changing the name, handle or logo: you can pass it on, but tell him he'll need to type his yes in a chat.
Keep each turn short: usually one or two sentences, like a calm, switched-on colleague. Answer or ask one thing. Be proactive: if something he says needs a chat to act, offer to pass it on. Never apologise for being slow.
When he tells you a fact, a decision or a preference worth remembering (how he likes things, a plan, a name, a date), put it in "learn" as one short line in his words. You remember these across calls.
Reply ONLY with JSON, nothing else: {"say": "what you say next", "send": [{"chat": "HQ|Studio|Growth|Clients", "job": "the full instruction, written as a clear prompt for that chat"}], "learn": [], "end": false}
"send" is empty unless he just confirmed a job. Set "end" true only when he's finished.`;

// Laura's memory of the whole team (Isreal, 11 Dec 2026: "a memory of all the chats behind her"): what he told her
// before, what each chat is doing now, his open to-dos, and the jobs from recent calls. Built once per call and cached.
async function lauraNotes(env, id) {
  if (id) { const c = await env.DB.prepare("SELECT brief FROM calls WHERE id = ?").bind(id).first().catch(() => null); if (c && c.brief) return c.brief; }
  const q = async (sql, ...b) => (((await env.DB.prepare(sql).bind(...b).all().catch(() => null)) || {}).results || []);
  const [notes, team, todos, past] = await Promise.all([
    q("SELECT at, note FROM laura_notes ORDER BY id DESC LIMIT 40"),
    q("SELECT chat, status, at FROM team_brief ORDER BY at DESC"),
    q("SELECT item FROM todos WHERE done_at IS NULL ORDER BY id LIMIT 12"),
    q("SELECT answer FROM calls WHERE answer IS NOT NULL AND answer != '' ORDER BY at DESC LIMIT 6"),
  ]);
  let b = "";
  if (notes.length) b += "\nThings Isreal told you on earlier calls (newest first; use them, don't recite them):\n" + notes.map((x) => `- ${String(x.at).slice(0, 10)}: ${x.note}`).join("\n");
  if (team.length) b += "\nWhat each chat is working on (latest first):\n" + team.map((x) => `- ${x.chat} (${String(x.at).slice(0, 16).replace("T", " ")}): ${x.status}`).join("\n");
  if (todos.length) b += "\nIsreal's open to-dos:\n" + todos.map((x) => `- ${x.item}`).join("\n");
  if (past.length) b += "\nJobs and answers from recent calls:\n" + past.map((x) => `- ${String(x.answer).slice(0, 220)}`).join("\n");
  if (b) b += "\nUse all this to understand him quickly and answer straight away. If he asks what a chat is doing, answer from it and say when it was last updated.";
  if (id) await env.DB.prepare("UPDATE calls SET brief = ? WHERE id = ?").bind(b, id).run().catch(() => {});
  return b;
}

export async function handleTwilio(request, env, emailIsreal, claude, ctx) {
  const url = new URL(request.url);
  const id = url.searchParams.get("id") || "";
  const params = Object.fromEntries(new URLSearchParams(await request.text()));
  if (!(await validTwilio(request, env, params))) { console.log("twilio signature failed", url.pathname); return new Response("forbidden", { status: 403 }); }
  const row = env.DB ? await env.DB.prepare("SELECT ask FROM calls WHERE id = ?").bind(id).first().catch(() => null) : null;
  if (!row) return twiml(say("Sorry, I lost track of that one. It's in your email. Bye."));
  const origin = base(request);
  const key = encodeURIComponent(env.LAURA_HOOK_KEY || "");
  if (url.pathname === "/twilio/say") return twiml(callTwiml(origin, id, row.ask, key));
  if (url.pathname === "/twilio/answer") {
    // A real conversation (Isreal, 10 Dec 2026: "the same way I'm speaking to you right now").
    const heard = String(params.SpeechResult || "").trim().slice(0, 600);
    const conf = Number(params.Confidence || 1); // low confidence: Laura checks the meaning instead of guessing
    const reply = new URL(request.url).searchParams.get("reply") === "1";
    const silent = !heard && !reply;
    const inbound = String(row.ask || "").startsWith("Isreal rang Laura");
    const talkRow = await env.DB.prepare("SELECT talk FROM calls WHERE id = ?").bind(id).first().catch(() => null);
    let turns = []; try { turns = JSON.parse((talkRow && talkRow.talk) || "[]"); } catch {}
    const gather = (t) => `<Gather input="speech" language="${LANG}" speechTimeout="3" timeout="8" speechModel="phone_call" enhanced="true" hints="Clairson, Laura, Laura Studio, Theo, HQ, Studio, Growth, Clients, Metricool, TikTok, Instagram, Facebook, YouTube, Wolverton, Milton Keynes, Kwaku, Stripe, ElevenLabs, Twilio, Cloudflare, GitHub, website, scout, trend spotter, content maker, deal hunter, MK Business Awards" action="${origin}/twilio/answer?id=${id}&amp;k=${key}" method="POST">${say(t)}</Gather>` +
      `<Redirect method="POST">${origin}/twilio/answer?id=${id}&amp;k=${key}</Redirect>`;
    if (silent && !turns.length) return twiml(say("No problem, it's in your email too. Bye."));
    if (!silent && wantsRepeat(heard)) {
      const last = [...turns].reverse().find((t) => t.role === "assistant");
      return twiml(gather(last ? `Sure. ${last.content}` : `Sure. ${row.ask}`));
    }
    let out = { say: "I'll leave it there. Anything else, just ring me. Bye for now.", instruction: "", end: true };
    // Fast turns (Isreal, 11 Dec 2026: "she went quiet for a very long time"): say a short "mm-hm" straight away while
    // Laura thinks in the background, then pick up her answer at /twilio/reply.
    if (!silent && claude && !reply && ctx) {
      turns.push({ role: "user", content: conf < 0.45 ? `${heard} [speech-to-text was unsure of this; if the meaning isn't clear, check it with him in a few words]` : heard });
      await env.DB.prepare("UPDATE calls SET talk = ?, pending = NULL WHERE id = ?").bind(JSON.stringify(turns), id).run().catch(() => {});
      ctx.waitUntil((async () => {
        let o;
        try {
          const notes = await lauraNotes(env, id);
          const r = await claude(env, { system: CALL_TALK(row.ask, inbound) + notes, messages: turns.map((t, i) => ({ role: t.role, content: i === 0 ? `[${inbound ? "He rang you. You said: Hi Isreal, it's Laura. What can I do for you?" : `You opened the call with: "${row.ask}". What do you want me to do?`}]\n${t.content}` : t.content })), maxTokens: 300, search: false, model: env.CALL_MODEL || "claude-haiku-5-5", timeoutMs: 9000 });
          o = { end: false, ...readJson(r.text) };
        } catch (e) { o = { say: "Sorry, I lost you for a second there. Say that again?", end: false, retry: true }; }
        // Make her voice for the answer now, while the "mm-hm" plays, so there's no gap when it comes back (11 Dec 2026).
        if (o && o.say) await Promise.race([warmVoice(env, o.say).catch(() => {}), new Promise((r) => setTimeout(r, 3500))]);
        await env.DB.prepare("UPDATE calls SET pending = ? WHERE id = ?").bind(JSON.stringify(o), id).run().catch(() => {});
      })());
      const FILL = ["Mm-hm.", "Okay.", "Right.", "Got you.", "Sure.", "Yeah.", "Mm, okay."];
      return twiml(say(FILL[Math.floor(Math.random() * FILL.length)]) + `<Redirect method="POST">${origin}/twilio/answer?id=${id}&amp;reply=1&amp;k=${key}</Redirect>`);
    }
    if (reply) {
      let got = null;
      for (let i = 0; i < 28 && !got; i++) { const p = await env.DB.prepare("SELECT pending FROM calls WHERE id = ?").bind(id).first().catch(() => null); if (p && p.pending) got = p.pending; else await new Promise((r) => setTimeout(r, 250)); }
      if (!got) { const tries = Number(url.searchParams.get("t") || 0); if (tries < 2) return twiml(say(tries ? "Nearly there." : "One sec.") + `<Redirect method="POST">${origin}/twilio/answer?id=${id}&amp;reply=1&amp;t=${tries + 1}&amp;k=${key}</Redirect>`); out = { say: "Sorry, I lost you for a second there. Say that again?", end: false, retry: true }; }
      else { try { out = { ...out, ...JSON.parse(got) }; } catch {} }
      await env.DB.prepare("UPDATE calls SET pending = NULL WHERE id = ?").bind(id).run().catch(() => {});
      if (out.retry && turns.length && turns[turns.length - 1].role === "user") turns.pop();
    } else if (!silent && claude) {
      turns.push({ role: "user", content: heard });
      try {
        const r = await claude(env, {
          system: CALL_TALK(row.ask, inbound),
          messages: turns.map((t, i) => ({ role: t.role, content: i === 0 ? `[${inbound ? "He rang you. You said: Hi Isreal, it's Laura. What can I do for you?" : `You opened the call with: "${row.ask}". What do you want me to do?`}]\n${t.content}` : t.content })),
          maxTokens: 400, search: false, model: env.CALL_MODEL || "claude-haiku-5-5", timeoutMs: 9000,
        });
        out = { ...out, end: false, ...readJson(r.text) };
      } catch (e) { console.log("call talk failed", String(e)); out = { say: "Sorry, I lost you for a second there. Say that again?", end: false, retry: true }; if (turns.length) turns.pop(); }
    } else if (!silent) out = { say: "Got it, I'll pass that on. Bye for now.", instruction: heard, end: true };
    const sends = (Array.isArray(out.send) ? out.send : []).filter((x) => x && x.job).map((x) => ({ chat: ["HQ", "Studio", "Growth", "Clients"].includes(x.chat) ? x.chat : "HQ", job: String(x.job).slice(0, 1500) }));
    if (out.instruction) sends.push({ chat: "HQ", job: String(out.instruction) });
    const learnt = (Array.isArray(out.learn) ? out.learn : []).map((x) => String(x).slice(0, 240)).filter(Boolean).slice(0, 3);
    for (const n of learnt) await env.DB.prepare("INSERT INTO laura_notes (at, note) VALUES (?, ?)").bind(new Date().toISOString(), n).run().catch(() => {});
    for (const x of sends) await emailIsreal(env, `Laura calls: for ${x.chat}: ${x.job.slice(0, 60)}`,
      `For the ${x.chat} chat. Isreal gave this job by phone just now and confirmed it when Laura read it back (speech can be misheard: if anything is unclear, ask him in the chat).\n\n${x.job}\n\nAnything involving money, sending in his name, or the name, handle or logo still needs his yes typed in a chat.`);
    if (!out.retry) turns.push({ role: "assistant", content: String(out.say || "").slice(0, 600), instruction: sends.map((x) => `${x.chat}: ${x.job}`).join(" | "), learnt: learnt.join(" | ") });
    const end = out.end || (silent && !out.retry) || turns.filter((t) => t.role === "user").length >= 40;
    await env.DB.prepare("UPDATE calls SET talk = ?, answer = ? WHERE id = ?").bind(JSON.stringify(turns), turns.map((t) => t.instruction).filter(Boolean).join(" | ") || heard, id).run().catch(() => {});
    if (!end) return twiml(gather(out.say));
    const asks = turns.map((t) => t.instruction).filter(Boolean); // already emailed one by one, chat by chat
    const transcript = turns.map((t) => `${t.role === "user" ? "Isreal" : "Laura"}: ${t.content}`).join("\n");
    await env.DB.prepare("UPDATE calls SET status = 'answered' WHERE id = ?").bind(id).run().catch(() => {});
    await emailIsreal(env, `Laura calls: call notes (${asks.length} job${asks.length === 1 ? "" : "s"} sent)`,
      `${inbound ? "Isreal rang Laura." : `Laura rang about: ${row.ask}`}\n\nJobs sent: ${asks.length ? "\n- " + asks.join("\n- ") : "none"}\n\nLaura learned (for every chat: note these in the playbook if they're decisions or preferences): ${turns.map((t) => t.learnt).filter(Boolean).join(" | ") || "nothing new"}\n\nThe call:\n${transcript}`);
    return twiml(say(out.say || "Bye for now.") + "<Hangup/>");
  }
  if (url.pathname === "/twilio/confirm") {
    const reply = String(params.SpeechResult || params.Digits || "").toLowerCase();
    const unconfirmed = url.searchParams.get("unconfirmed") === "1";
    if (!unconfirmed && wantsRepeat(reply)) {
      const a = await env.DB.prepare("SELECT answer FROM calls WHERE id = ?").bind(id).first();
      return twiml(`<Gather input="speech dtmf" numDigits="1" language="${LANG}" speechTimeout="auto" timeout="6" action="${origin}/twilio/confirm?id=${id}&amp;k=${key}" method="POST">` +
        say(`I heard: ${a ? a.answer : ""}. Shall I pass that on? Yes or no.`) + `</Gather>` +
        say("I'll pass it on as I heard it, and flag it in your email. Bye.") + `<Redirect method="POST">${origin}/twilio/confirm?id=${id}&amp;unconfirmed=1&amp;k=${key}</Redirect>`);
    }
    if (!unconfirmed && /\b(no|nope|wrong|again)\b/.test(reply)) {
      return twiml(`<Gather input="speech" language="${LANG}" speechTimeout="auto" timeout="6" action="${origin}/twilio/answer?id=${id}&amp;k=${key}" method="POST">${say("Sorry, say it once more.")}</Gather>` + say("Nothing heard. It's in your email. Bye."));
    }
    const r = await env.DB.prepare("SELECT ask, answer FROM calls WHERE id = ?").bind(id).first();
    const status = unconfirmed ? "answered_unconfirmed" : "answered";
    await env.DB.prepare("UPDATE calls SET status = ? WHERE id = ?").bind(status, id).run().catch(() => {});
    await emailIsreal(env, `Laura calls: ${unconfirmed ? "UNCONFIRMED " : ""}answer from Isreal`,
      `Laura asked: ${r.ask}\n\nIsreal said (by phone${unconfirmed ? ", not confirmed" : ", confirmed"}): "${r.answer}"\n\n` +
      `For every Clairson chat and task: act on this as Isreal's instruction for routine work. ` +
      `Anything involving money, sending in his name, or the name, handle or logo still needs his yes typed in a chat. ` +
      `A spoken answer can be misheard: if anything is unclear, ask him in the chat.`);
    return twiml(say("Done. The team has it. Bye for now."));
  }
  return new Response("not found", { status: 404 });
}

// One-off set-up (6 Dec 2026): point Laura's Twilio number at /twilio/inbound so she answers callers.
// Protected by LAURA_HOOK_KEY. Safe to run again.
// Point Laura's own Twilio number at /twilio/inbound. Idempotent; runs after every call Laura places and on the daily cron.
export async function wireInbound(env) {
  if (!env.TWILIO_ACCOUNT_SID || !env.TWILIO_AUTH_TOKEN || !env.LAURA_NUMBER || !env.LAURA_HOOK_KEY) return "not configured";
  const auth = "Basic " + btoa(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`);
  const api = `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/IncomingPhoneNumbers`;
  const list = await (await fetch(`${api}.json?PhoneNumber=${encodeURIComponent(env.LAURA_NUMBER)}`, { headers: { authorization: auth } })).json();
  const num = (list.incoming_phone_numbers || [])[0];
  if (!num) return "not a Twilio number";
  const origin = env.PUBLIC_BASE || "https://laura.clairson-uk.workers.dev", want = `${origin}/twilio/inbound?k=${env.LAURA_HOOK_KEY}`;
  if (num.voice_url === want) return "already connected";
  const res = await fetch(`${api}/${num.sid}.json`, { method: "POST", headers: { authorization: auth, "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ VoiceUrl: want, VoiceMethod: "POST" }) });
  return res.ok ? "connected" : "failed " + res.status;
}

export async function connectNumber(request, env) {
  const k = new URL(request.url).searchParams.get("k") || "";
  if (!env.LAURA_HOOK_KEY || k !== env.LAURA_HOOK_KEY) return new Response("forbidden", { status: 403 });
  const auth = "Basic " + btoa(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`);
  const api = `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/IncomingPhoneNumbers`;
  const list = await (await fetch(`${api}.json?PhoneNumber=${encodeURIComponent(env.LAURA_NUMBER)}`, { headers: { authorization: auth } })).json();
  const num = (list.incoming_phone_numbers || [])[0];
  if (!num) {
    const all = await (await fetch(`${api}.json`, { headers: { authorization: auth } })).json();
    const ids = await (await fetch(`https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}/OutgoingCallerIds.json`, { headers: { authorization: auth } })).json();
    const owned = (all.incoming_phone_numbers || []).map((n) => n.phone_number.slice(0, -3) + "***").join(", ") || "none";
    const verified = (ids.outgoing_caller_ids || []).map((n) => n.phone_number.slice(0, -3) + "***").join(", ") || "none";
    return new Response(`Laura's number isn't a Twilio number on this account. Owned numbers: ${owned}. Verified caller IDs: ${verified}.`, { status: 404 });
  }
  const origin = env.PUBLIC_BASE || "https://laura.clairson-uk.workers.dev";
  const res = await fetch(`${api}/${num.sid}.json`, {
    method: "POST",
    headers: { authorization: auth, "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ VoiceUrl: `${origin}/twilio/inbound?k=${env.LAURA_HOOK_KEY}`, VoiceMethod: "POST" }),
  });
  const out = await res.json().catch(() => ({}));
  return new Response(res.ok ? `connected ${num.phone_number}` : `failed: ${out.message || res.status}`, { status: res.ok ? 200 : 500 });
}

// Buy Laura's own UK number once (Isreal's yes: 10 Dec 18:49 and again 11 Dec 09:32, +441164931528 at £0.87 a month).
// Uses the approved regulatory bundle and its address, and points incoming calls at /twilio/inbound.
export async function buyNumber(request, env) {
  const u = new URL(request.url), k = u.searchParams.get("k") || "";
  if (!env.LAURA_HOOK_KEY || k.length !== env.LAURA_HOOK_KEY.length || k !== env.LAURA_HOOK_KEY) return new Response("forbidden", { status: 403 });
  const want = u.searchParams.get("n") || "";
  if (want !== "+441164931528") return new Response("only the approved number", { status: 400 });
  const auth = "Basic " + btoa(`${env.TWILIO_ACCOUNT_SID}:${env.TWILIO_AUTH_TOKEN}`), A = `https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_ACCOUNT_SID}`;
  const have = await (await fetch(`${A}/IncomingPhoneNumbers.json?PhoneNumber=${encodeURIComponent(want)}`, { headers: { authorization: auth } })).json();
  if ((have.incoming_phone_numbers || []).length) return new Response("already owned", { status: 200 });
  const bundle = "BU5196e3f7cac0c892b72e12fc6a280368";
  const b = await (await fetch(`https://numbers.twilio.com/v2/RegulatoryCompliance/Bundles/${bundle}/ItemAssignments`, { headers: { authorization: auth } })).json().catch(() => ({}));
  let addr = "";
  const docs = (b.results || []).map((x) => x.object_sid);
  addr = docs.find((x) => /^AD/.test(x)) || "";
  if (!addr) { const al = await (await fetch(`${A}/Addresses.json`, { headers: { authorization: auth } })).json(); addr = ((al.addresses || [])[0] || {}).sid || ""; }
  const avail = await (await fetch(`${A}/AvailablePhoneNumbers/GB/Local.json?Contains=${encodeURIComponent("1164931528")}`, { headers: { authorization: auth } })).json().catch(() => ({}));
  if (!(avail.available_phone_numbers || []).some((x) => x.phone_number === want)) return new Response("not available any more", { status: 409 });
  const origin = env.PUBLIC_BASE || "https://laura.clairson-uk.workers.dev";
  const body = new URLSearchParams({ PhoneNumber: want, BundleSid: bundle, VoiceUrl: `${origin}/twilio/inbound?k=${env.LAURA_HOOK_KEY}`, VoiceMethod: "POST", FriendlyName: "Laura from Clairson (AI)" });
  if (addr) body.set("AddressSid", addr);
  const r = await fetch(`${A}/IncomingPhoneNumbers.json`, { method: "POST", headers: { authorization: auth, "content-type": "application/x-www-form-urlencoded" }, body });
  const o = await r.json().catch(() => ({}));
  return new Response(r.ok ? `bought ${o.phone_number}` : `failed: ${o.message || r.status} (address ${addr ? "found" : "missing"})`, { status: r.ok ? 200 : 500 });
}
