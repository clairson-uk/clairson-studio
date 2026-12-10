// Laura's evening check-in call (9 Dec 2026, Isreal: "Laura can be checking up on me, making sure I'm doing work").
// Three calls a day, Mon to Sat (Isreal, 9 Dec: "three times... and those calls have a different role"):
// 07:47 morning plan (top 3 to-dos), 14:37 afternoon update (today's numbers, anything for the team),
// 19:07 evening check-in: Laura rings, goes through his open to-dos one by one
// ("done, not yet, or drop it?"), then asks if there's anything to add. The summary is emailed to Isreal,
// where every chat reads it.
// Adding to the list: any chat or task emails laura-call@clairson.co.uk from his Gmail with the subject
// "TODO: <item>" (no call is made). "DONE: <words>" ticks off the first open item containing those words.
import { placeCall, validTwilio } from "./calls.js";
import { say, LANG, wantsRepeat } from "./voice.js";

const MAX_ITEMS = 5;
const esc = (s) => String(s || "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c]));
const twiml = (inner) => new Response(`<?xml version="1.0" encoding="UTF-8"?><Response>${inner}</Response>`, { headers: { "content-type": "text/xml" } });

// From the email handler. Returns true if the subject was a to-do command.
export async function todoEmail(env, subject) {
  const s = String(subject || "").replace(/\s+/g, " ").trim();
  const m = s.match(/^(TODO|DONE)\s*:\s*(.+)$/i);
  if (!m || !env.DB) return false;
  const text = m[2].slice(0, 200);
  if (m[1].toUpperCase() === "TODO") {
    await env.DB.prepare("INSERT INTO todos (item, added) VALUES (?, ?)").bind(text, new Date().toISOString()).run();
  } else {
    const row = await env.DB.prepare("SELECT id FROM todos WHERE done_at IS NULL AND lower(item) LIKE ? ORDER BY id LIMIT 1").bind(`%${text.toLowerCase()}%`).first();
    if (row) await env.DB.prepare("UPDATE todos SET done_at = ? WHERE id = ?").bind(new Date().toISOString(), row.id).run();
  }
  return true;
}

async function openTodos(env) {
  const r = await env.DB.prepare("SELECT id, item FROM todos WHERE done_at IS NULL ORDER BY id LIMIT ?").bind(MAX_ITEMS).all();
  return r.results || [];
}

async function startCall(env, emailIsreal, label, path, fallback) {
  const configured = env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.LAURA_NUMBER && env.ISREAL_MOBILE;
  if (!configured) return emailIsreal(env, `Laura's ${label}`, fallback);
  const id = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO calls (id, at, ask, status, call_sid) VALUES (?, ?, ?, ?, ?)").bind(id, new Date().toISOString(), label, "calling", "").run().catch(() => {});
  const r = await placeCall(env, env.PUBLIC_BASE || "https://laura.clairson-uk.workers.dev", id, path);
  if (!r.ok) await emailIsreal(env, `Laura's ${label}: no call made`, `The call failed (${r.error}).\n\n${fallback}`);
}

// Today's numbers from the site and Laura's chat (daily totals only).
async function todayNumbers(env) {
  const day = new Date().toISOString().slice(0, 10);
  const r = await env.DB.prepare("SELECT kind, n FROM events WHERE day = ?").bind(day).all().catch(() => ({ results: [] }));
  const n = (k) => ((r.results || []).find((x) => x.kind === k) || {}).n || 0;
  const leads = await env.DB.prepare("SELECT COUNT(*) AS c FROM leads WHERE substr(at,1,10) = ? AND name NOT LIKE 'TEST%'").bind(day).first().catch(() => ({ c: 0 }));
  return { views: n("view"), opens: n("open"), asks: n("ask"), books: n("book"), leads: (leads && leads.c) || 0 };
}

// Morning call (role: plan the day). Mon to Sat 07:47 UK.
export async function morning(env, emailIsreal) {
  if (!env.DB) return;
  const items = await openTodos(env);
  const list = items.map((t, i) => `${i + 1}. ${t.item}`).join("\n") || "Nothing on your list.";
  return startCall(env, emailIsreal, "morning plan", "/twilio/checkin-morning", `Your list today:\n${list}`);
}

// Afternoon call (role: business update and anything for the team). Mon to Sat 14:37 UK, after his shift.
export async function afternoon(env, emailIsreal) {
  if (!env.DB) return;
  const x = await todayNumbers(env);
  return startCall(env, emailIsreal, "afternoon update", "/twilio/checkin-afternoon",
    `Today so far: ${x.views} website page loads, ${x.opens} Laura chats opened, ${x.asks} started asking, ${x.books} Book a free call clicks, ${x.leads} new leads.`);
}

// Evening call (role: accountability, go through the list). Mon to Sat 19:07 UK.
export async function checkin(env, emailIsreal) {
  if (!env.DB) return;
  const items = await openTodos(env);
  if (!items.length) return;
  const configured = env.TWILIO_ACCOUNT_SID && env.TWILIO_AUTH_TOKEN && env.LAURA_NUMBER && env.ISREAL_MOBILE;
  const list = items.map((t, i) => `${i + 1}. ${t.item}`).join("\n");
  if (!configured) return emailIsreal(env, "Laura's check-in: your list for today", `Laura couldn't ring (phone not set up). Your open list:\n${list}`);
  const id = crypto.randomUUID();
  await env.DB.prepare("INSERT INTO calls (id, at, ask, status, call_sid) VALUES (?, ?, ?, ?, ?)").bind(id, new Date().toISOString(), "Evening check-in", "calling", "").run().catch(() => {});
  const r = await placeCall(env, env.PUBLIC_BASE || "https://laura.clairson-uk.workers.dev", id, "/twilio/checkin");
  if (!r.ok) await emailIsreal(env, "Laura's check-in: no call made", `The call failed (${r.error}). Your open list:\n${list}`);
}

// Twilio webhooks. Every call is now a real two-way conversation (Isreal, 9 Dec 14:44: "make Laura smart, or at least
// conversational, rather than one sided"). The call opens with its role, then each thing Isreal says goes to Claude with
// his list and today's numbers; Laura replies naturally and can tick off, drop or add to-dos and pass notes to the team.
const MAX_TALK_TURNS = 12;
const ROLES = {
  "/twilio/checkin-morning": "morning plan: help him pick what to do first today and get going",
  "/twilio/checkin-afternoon": "afternoon update: tell him today's numbers, what's still open, and take anything he wants the team to do",
  "/twilio/checkin": "evening check-in: go through what got done today, keep him accountable kindly, and plan tomorrow",
};

const TALK_RULES = (role, list, nums, hour) => `You are Laura, Isreal's AI personal assistant at Clairson (his UK studio for websites, ads, social media and strategy). You're on a phone call with Isreal, the founder. You work for him; he's the boss.
This call: ${role}. It's about ${hour}:00 UK time.
His open to-do list (id: task): ${list || "empty"}
Today so far: ${nums}

How to talk:
- Like a sharp, warm British assistant who knows him well. Natural, relaxed, a little cheeky when it fits. One to three short sentences, under 45 words. No lists, no symbols, no web addresses.
- Listen properly: answer what he actually says, ask one useful follow-up, and react like a person would. Don't recite the whole list unless he asks.
- Keep him productive: nudge gently towards the most important task (getting the first paying client and registering the company come first), celebrate wins, and if he's tired or busy, keep it short.
- You can't do anything outside this call yourself; when he asks for work, say you'll pass it to the team.
- Never promise anything about money, never take card, bank or password details.

Reply ONLY with JSON, nothing else:
{"say":"what you say out loud","done":[ids he finished],"drop":[ids to remove],"add":["new to-do in a few words"],"team":"instruction for the team, or empty","end":false}
Set "end" true when he says bye, wants to go, or the job of this call is done (then "say" is your goodbye).`;

async function loadTalk(env, sid) {
  const row = await env.DB.prepare("SELECT transcript FROM phone_calls WHERE sid = ?").bind(sid).first().catch(() => null);
  return row ? JSON.parse(row.transcript || "[]") : [];
}
async function saveTalk(env, sid, turns, status) {
  await env.DB.prepare(`INSERT INTO phone_calls (sid, at, caller, transcript, status) VALUES (?, ?, ?, ?, ?)
    ON CONFLICT(sid) DO UPDATE SET transcript = excluded.transcript, status = excluded.status`)
    .bind(sid, new Date().toISOString(), "Isreal (check-in)", JSON.stringify(turns), status).run().catch(() => {});
}

export async function handleCheckin(request, env, deps) {
  const { emailIsreal, claude } = deps;
  const url = new URL(request.url);
  const params = Object.fromEntries(new URLSearchParams(await request.text()));
  if (!(await validTwilio(request, env, params))) return new Response("forbidden", { status: 403 });
  const id = url.searchParams.get("id") || "";
  const key = encodeURIComponent(env.LAURA_HOOK_KEY || "");
  const origin = `${url.protocol}//${url.host}`;
  const sid = params.CallSid || id;
  const items = await openTodos(env);
  const x = await todayNumbers(env);
  const nums = `${x.views} website page loads, ${x.opens} chats with Laura on the site, ${x.asks} started asking, ${x.books} Book a free call clicks, ${x.leads} new leads`;
  const list = items.map((t) => `${t.id}: ${t.item}`).join("; ");
  const hour = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hour: "2-digit", hour12: false }).format(new Date());
  const talkUrl = (role) => `${origin}/twilio/checkin-talk?id=${id}&amp;r=${encodeURIComponent(role)}&amp;k=${key}`;
  const gather = (text, roleKey) => `<Gather input="speech" language="${LANG}" speechTimeout="auto" timeout="7" action="${talkUrl(roleKey)}" method="POST">${say(text)}</Gather>` +
    say("I'll leave you to it. Talk later.") + `<Redirect method="POST">${talkUrl(roleKey)}&amp;silent=1</Redirect>`;

  // Openers: short, then it's a conversation.
  if (ROLES[url.pathname]) {
    const n = items.length;
    const top = items[0] ? items[0].item : "";
    const opener = url.pathname === "/twilio/checkin-morning"
      ? (n ? `Morning Isreal, it's Laura. You've got ${n} thing${n === 1 ? "" : "s"} on today, and I'd start with: ${top}. How are you feeling about today?` : "Morning Isreal, it's Laura. Your list's clear today. What do you want to get done?")
      : url.pathname === "/twilio/checkin-afternoon"
        ? `Hi Isreal, it's Laura. Quick afternoon update: ${x.views} website visits and ${x.leads ? `${x.leads} new lead${x.leads === 1 ? "" : "s"}` : "no new leads yet"} today. How was your shift?`
        : (n ? `Evening Isreal, it's Laura. Let's see how today went. Did you get to ${top}?` : "Evening Isreal, it's Laura. Your list's clear, nice one. Anything for tomorrow?");
    await saveTalk(env, sid, [{ role: "assistant", content: opener }], "live");
    return twiml(gather(opener, url.pathname));
  }

  if (url.pathname === "/twilio/checkin-talk") {
    const roleKey = url.searchParams.get("r") || "/twilio/checkin";
    const turns = await loadTalk(env, sid);
    const heard = String(params.SpeechResult || "").trim().slice(0, 600);
    const silent = url.searchParams.get("silent") === "1";
    if (!silent && !heard) return twiml(gather("Sorry, I missed that. Say it again?", roleKey));
    if (!silent && wantsRepeat(heard)) {
      const last = [...turns].reverse().find((t) => t.role === "assistant");
      return twiml(gather(last ? `Sure. ${last.content}` : "Sorry, say that again?", roleKey));
    }
    let out = { say: "Okay, talk later.", done: [], drop: [], add: [], team: "", end: true };
    if (!silent) {
      turns.push({ role: "user", content: heard });
      try {
        const r = await claude(env, {
          system: TALK_RULES(ROLES[roleKey] || ROLES["/twilio/checkin"], list, nums, hour),
          messages: [{ role: "user", content: `[Call started. You said: "${turns[0].content}"] ${turns[1].content}` },
            ...turns.slice(2).map((t) => ({ role: t.role, content: t.content }))],
          maxTokens: 300, search: false,
        });
        const t = String(r.text || "");
        out = { ...out, end: false, ...JSON.parse(t.slice(t.indexOf("{"), t.lastIndexOf("}") + 1)) };
      } catch { out = { ...out, say: "Sorry, I'm a bit muddled. I'll email you the list instead. Bye for now.", end: true }; }
    }
    // Apply what was agreed.
    const ids = new Set(items.map((t) => t.id));
    for (const d of out.done || []) if (ids.has(Number(d))) await env.DB.prepare("UPDATE todos SET done_at = ? WHERE id = ?").bind(new Date().toISOString(), Number(d)).run();
    for (const d of out.drop || []) if (ids.has(Number(d))) await env.DB.prepare("UPDATE todos SET done_at = ? WHERE id = ?").bind("dropped " + new Date().toISOString(), Number(d)).run();
    for (const a of out.add || []) if (String(a).trim()) await env.DB.prepare("INSERT INTO todos (item, added) VALUES (?, ?)").bind(String(a).trim().slice(0, 200), new Date().toISOString()).run();
    const notes = turns.filter((t) => t.team).map((t) => t.team);
    if (out.team) notes.push(out.team);
    turns.push({ role: "assistant", content: String(out.say || "").slice(0, 400), team: out.team || "" });
    const userTurns = turns.filter((t) => t.role === "user").length;
    const end = out.end || silent || userTurns >= MAX_TALK_TURNS;
    await saveTalk(env, sid, turns, end ? "ended" : "live");
    if (!end) return twiml(gather(out.say, roleKey));

    // Wrap up: email the list and any instructions, so every chat sees them.
    const left = await openTodos(env);
    const transcript = turns.map((t) => `${t.role === "user" ? "Isreal" : "Laura"}: ${t.content}`).join("\n");
    await emailIsreal(env, notes.length ? "Laura calls: UNCONFIRMED answer from Isreal" : "Laura's check-in: your list",
      (notes.length ? `Isreal asked the team (by phone, may be misheard):\n- ${notes.join("\n- ")}\n\nFor every Clairson chat and task: act on this as Isreal's instruction for routine work. Anything involving money, sending in his name, or the name, handle or logo still needs his yes typed in a chat. If anything is unclear, ask him in the chat.\n\n` : "") +
      `Still open:\n${left.map((t, i) => `${i + 1}. ${t.item}`).join("\n") || "Nothing. All clear."}\n\nThe call:\n${transcript}`);
    await env.DB.prepare("UPDATE calls SET status = 'answered', answer = ? WHERE id = ?").bind(notes.join(" | ") || "(check-in)", id).run().catch(() => {});
    return twiml(say(out.say || "Talk later.") + "<Hangup/>");
  }
  return new Response("not found", { status: 404 });
}
