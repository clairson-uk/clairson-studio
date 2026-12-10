// Laura rings Isreal (Twilio). Added 6 Dec 2026.
// How a call starts: any Clairson chat or task emails laura-call@clairson.co.uk FROM clairson.uk@gmail.com
// (Cloudflare Email Routing sends that address to this Worker). Subject = what Laura says (max 300 characters).
// Only mail from Isreal's own Gmail that passes Gmail's DKIM check can start a call. Max 10 calls a day.
// No quiet hours (Isreal, 9 Dec 2026, 22:50: "remove" them, Laura can ring any time). Was 21:30 to 07:30 UK.
// On the call Laura reads the message, asks what to do, listens, reads his answer back and asks "yes or no".
// A confirmed answer is saved (table calls) and emailed to Isreal ("Laura calls: ..."), where every chat reads it.
// Money, sending in his name, the name, handle or logo still need his yes typed in a chat: the email says so.
// Secrets (Cloudflare only): TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, LAURA_NUMBER, ISREAL_MOBILE.

import { todoEmail } from "./checkin.js";
import { say, LANG } from "./voice.js";

const OWNER = "clairson.uk@gmail.com";
const MAX_CALLS_PER_DAY = 10;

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

// Twilio webhooks: /twilio/answer (what he said) and /twilio/confirm (yes or no).
export async function handleTwilio(request, env, emailIsreal) {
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
    const heard = String(params.SpeechResult || "").trim().slice(0, 500);
    if (!heard) return twiml(say("I didn't catch that, so I'll leave it in your email. Bye."));
    await env.DB.prepare("UPDATE calls SET answer = ? WHERE id = ?").bind(heard, id).run().catch(() => {});
    return twiml(`<Gather input="speech dtmf" numDigits="1" language="${LANG}" speechTimeout="auto" timeout="6" action="${origin}/twilio/confirm?id=${id}&amp;k=${key}" method="POST">` +
      say(`Got it: ${heard}. Shall I pass that on? Yes or no.`) + `</Gather>` +
      say("I'll pass it on as I heard it, and flag it in your email. Bye.") + `<Redirect method="POST">${origin}/twilio/confirm?id=${id}&amp;unconfirmed=1&amp;k=${key}</Redirect>`);
  }
  if (url.pathname === "/twilio/confirm") {
    const reply = String(params.SpeechResult || params.Digits || "").toLowerCase();
    const unconfirmed = url.searchParams.get("unconfirmed") === "1";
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
