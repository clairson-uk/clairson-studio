// Laura's evening check-in call (9 Dec 2026, Isreal: "Laura can be checking up on me, making sure I'm doing work").
// Three calls a day, Mon to Sat (Isreal, 9 Dec: "three times... and those calls have a different role"):
// 07:47 morning plan (top 3 to-dos), 14:37 afternoon update (today's numbers, anything for the team),
// 19:07 evening check-in: Laura rings, goes through his open to-dos one by one
// ("done, not yet, or drop it?"), then asks if there's anything to add. The summary is emailed to Isreal,
// where every chat reads it.
// Adding to the list: any chat or task emails laura-call@clairson.co.uk from his Gmail with the subject
// "TODO: <item>" (no call is made). "DONE: <words>" ticks off the first open item containing those words.
import { placeCall, validTwilio } from "./calls.js";

const VOICE = "alice";
const LANG = "en-GB";
const MAX_ITEMS = 5;
const esc = (s) => String(s || "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c]));
const say = (t) => `<Say voice="${VOICE}" language="${LANG}">${esc(t)}</Say>`;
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

// Twilio webhooks for the check-in: /twilio/checkin (start), /twilio/checkin-ans (his answer), /twilio/checkin-add (new item).
export async function handleCheckin(request, env, emailIsreal) {
  const url = new URL(request.url);
  const params = Object.fromEntries(new URLSearchParams(await request.text()));
  if (!(await validTwilio(request, env, params))) return new Response("forbidden", { status: 403 });
  const id = url.searchParams.get("id") || "";
  const key = encodeURIComponent(env.LAURA_HOOK_KEY || "");
  const origin = `${url.protocol}//${url.host}`;
  const q = (path, extra = "") => `${origin}${path}?id=${id}&amp;k=${key}${extra}`;
  const items = await openTodos(env);

  const askItem = (i, intro = "") => {
    if (i >= items.length) {
      return twiml(`${intro}<Gather input="speech" language="${LANG}" speechTimeout="auto" timeout="6" action="${q("/twilio/checkin-add")}" method="POST">` +
        say("Anything new you want on your list for tomorrow? Say it now, or just hang up.") + `</Gather>` + say("Okay. Great work today. Bye for now."));
    }
    return twiml(`${intro}<Gather input="speech" language="${LANG}" speechTimeout="auto" timeout="6" hints="done, not yet, drop it" action="${q("/twilio/checkin-ans", `&amp;i=${i}&amp;t=${items[i].id}`)}" method="POST">` +
      say(`${i === 0 ? "First" : "Next"}: ${items[i].item}. Done, not yet, or drop it?`) + `</Gather>` +
      `<Redirect method="POST">${q("/twilio/checkin-ans", `&amp;i=${i}&amp;t=${items[i].id}&amp;silent=1`)}</Redirect>`);
  };

  if (url.pathname === "/twilio/checkin-morning") {
    const top = items.slice(0, 3);
    const intro = top.length
      ? `Morning Isreal, it's Laura. Here's your plan for today. ${top.map((t, i) => `${i + 1}: ${t.item}.`).join(" ")} Start with number one if you can.`
      : "Morning Isreal, it's Laura. Your list is clear today, nice work.";
    return twiml(say(intro) + `<Gather input="speech" language="${LANG}" speechTimeout="auto" timeout="6" action="${q("/twilio/checkin-add")}" method="POST">` +
      say("Anything you want to add for today? Say it now, or just hang up.") + `</Gather>` + say("Have a good one. I'll check in this afternoon."));
  }

  if (url.pathname === "/twilio/checkin-afternoon") {
    const x = await todayNumbers(env);
    const intro = `Hi Isreal, it's Laura with your afternoon update. Today so far: ${x.views} website page loads, ${x.opens} chats with me, ` +
      `${x.leads ? `${x.leads} new lead${x.leads === 1 ? "" : "s"}, check your email` : "no new leads yet"}. ` +
      (items.length ? `You've still got ${items.length} thing${items.length === 1 ? "" : "s"} on your list.` : "Your list is clear.");
    return twiml(say(intro) + `<Gather input="speech" language="${LANG}" speechTimeout="auto" timeout="6" action="${q("/twilio/checkin-note")}" method="POST">` +
      say("Anything you want the team to do? Say it now, or just hang up.") + `</Gather>` + say("Okay. Talk later."));
  }

  if (url.pathname === "/twilio/checkin-note") {
    const heard = String(params.SpeechResult || "").trim().slice(0, 500);
    if (!heard) return twiml(say("Nothing heard. Talk later."));
    await env.DB.prepare("UPDATE calls SET status = 'answered_unconfirmed', answer = ? WHERE id = ?").bind(heard, id).run().catch(() => {});
    await emailIsreal(env, "Laura calls: UNCONFIRMED answer from Isreal",
      `Laura asked (afternoon update): anything you want the team to do?\n\nIsreal said (by phone, not confirmed): "${heard}"\n\n` +
      `For every Clairson chat and task: act on this as Isreal's instruction for routine work. Anything involving money, sending in his name, or the name, handle or logo still needs his yes typed in a chat. A spoken answer can be misheard: if anything is unclear, ask him in the chat.`);
    return twiml(say(`Got it: ${heard}. I've passed it to the team. Talk later.`));
  }

  if (url.pathname === "/twilio/checkin") {
    const n = items.length;
    return askItem(0, say(`Hi Isreal, it's Laura. Quick end of day check-in. You've got ${n} thing${n === 1 ? "" : "s"} on your list.`));
  }

  if (url.pathname === "/twilio/checkin-ans") {
    const tid = Number(url.searchParams.get("t") || 0);
    const heard = String(params.SpeechResult || "").toLowerCase();
    let note;
    if (/\b(done|did it|finished|yes|sorted|complete)/.test(heard)) {
      await env.DB.prepare("UPDATE todos SET done_at = ? WHERE id = ?").bind(new Date().toISOString(), tid).run();
      note = "Nice one.";
    } else if (/\b(drop|delete|remove|cancel|forget)/.test(heard)) {
      await env.DB.prepare("UPDATE todos SET done_at = ? WHERE id = ?").bind("dropped " + new Date().toISOString(), tid).run();
      note = "Dropped.";
    } else {
      await env.DB.prepare("UPDATE todos SET asked = asked + 1 WHERE id = ?").bind(tid).run();
      note = "Okay, it stays on the list.";
    }
    // The list shrinks as items close, so re-read and carry on from the first still-open item after this one.
    const fresh = await openTodos(env);
    const nextIndex = fresh.findIndex((t) => t.id > tid);
    items.length = 0; items.push(...fresh);
    return askItem(nextIndex === -1 ? fresh.length : nextIndex, say(note));
  }

  if (url.pathname === "/twilio/checkin-add") {
    const heard = String(params.SpeechResult || "").trim().slice(0, 200);
    if (heard) await env.DB.prepare("INSERT INTO todos (item, added) VALUES (?, ?)").bind(heard, new Date().toISOString()).run();
    const left = await openTodos(env);
    await env.DB.prepare("UPDATE calls SET status = 'answered', answer = ? WHERE id = ?").bind(heard || "(nothing added)", id).run().catch(() => {});
    await emailIsreal(env, "Laura's check-in: your list",
      `Evening check-in done.${heard ? `\nAdded by phone (may be misheard): "${heard}"` : ""}\n\nStill open:\n` +
      (left.map((t, i) => `${i + 1}. ${t.item}`).join("\n") || "Nothing. All clear.") +
      `\n\nFor every Clairson chat: these are Isreal's own to-dos. To add one, email laura-call@clairson.co.uk from his Gmail with the subject "TODO: ...".`);
    return twiml(say(heard ? `Got it, added: ${heard}. Great work today. Bye for now.` : "Great work today. Bye for now."));
  }
  return new Response("not found", { status: 404 });
}
