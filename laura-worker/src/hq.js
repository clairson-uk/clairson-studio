// Clairson HQ: a private page for Isreal only (9 Dec 2026). Shows what happens on the site:
// visits and clicks, Laura's chats, leads, calls and his to-dos.
// Sign-in: no password. He asks for a link, it is emailed to the Clairson Gmail (the only address this
// Worker can email), and opening it sets a 7-day cookie on that device. Nothing here is public or indexed.

const COOKIE = "chq";
const SESSION_DAYS = 7;
const LINK_MINUTES = 15;
const enc = new TextEncoder();

const b64u = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const sha = async (t) => b64u(await crypto.subtle.digest("SHA-256", enc.encode(t)));
async function hmac(key, msg) {
  const k = await crypto.subtle.importKey("raw", enc.encode("clairson-hq:" + key), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return b64u(await crypto.subtle.sign("HMAC", k, enc.encode(msg)));
}
const same = (a, b) => {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
};

const HEAD = {
  "content-type": "text/html; charset=utf-8",
  "cache-control": "no-store",
  "x-robots-tag": "noindex, nofollow, noarchive",
  "referrer-policy": "no-referrer",
  "x-frame-options": "DENY",
  "content-security-policy": "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'self'; form-action 'self'; base-uri 'none'",
};
const html = (body, status = 200, extra = {}) => new Response(body, { status, headers: { ...HEAD, ...extra } });
const jsonOut = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json", "cache-control": "no-store", "x-robots-tag": "noindex" } });

const SHELL = (title, inner) => `<!doctype html><html lang="en-GB"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow">
<title>${title}</title><style>
:root{--ink:#0D0F1A;--blue:#1F3CFF;--yellow:#FFD43B;--mist:#F4F5FA;--line:#DDE0EC;--mute:#5B6077}
*{box-sizing:border-box}body{margin:0;font:16px/1.45 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:var(--mist);color:var(--ink)}
header{background:var(--ink);color:#fff;padding:16px 18px;display:flex;justify-content:space-between;align-items:center}
header b{font-size:18px;letter-spacing:.2px}header span{color:var(--yellow)}
main{max-width:980px;margin:0 auto;padding:16px}
.card{background:#fff;border:1px solid var(--line);border-radius:14px;padding:16px;margin:0 0 14px}
h2{font-size:15px;margin:0 0 10px;text-transform:uppercase;letter-spacing:.6px;color:var(--mute)}
.nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}
.num{background:var(--mist);border-radius:10px;padding:10px 12px}.num b{display:block;font-size:26px}.num small{color:var(--mute)}
.row{border-top:1px solid var(--line);padding:10px 0}.row:first-of-type{border-top:0}
.row small{color:var(--mute);display:block}.tag{display:inline-block;border-radius:99px;padding:1px 9px;font-size:12px;font-weight:700;background:var(--mist);margin-left:6px}
.hot{background:var(--yellow)}.empty{color:var(--mute)}
button,.btn{font:inherit;font-weight:700;background:var(--blue);color:#fff;border:0;border-radius:10px;padding:12px 18px;cursor:pointer;text-decoration:none;display:inline-block}
button.ghost{background:transparent;color:#fff;border:1px solid #444a66;padding:7px 12px;font-weight:600}
table{width:100%;border-collapse:collapse;font-size:14px}td,th{text-align:left;padding:6px 8px;border-top:1px solid var(--line)}th{color:var(--mute);font-weight:600;border-top:0}
td.n,th.n{text-align:right}
</style></head><body>${inner}</body></html>`;

const loginPage = (note = "") => SHELL("Clairson HQ", `<header><b>clairs<span>&#9673;</span>n HQ</b></header><main>
<div class="card"><h2>Private</h2><p>This page is for Clairson's owner only.</p>
<form method="post" action="/hq/login"><button type="submit">Email me a sign-in link</button></form>
<p class="empty">${note || "The link goes to the Clairson inbox and works once, for 15 minutes."}</p></div></main>`);

const confirmPage = (t) => SHELL("Clairson HQ", `<header><b>clairs<span>&#9673;</span>n HQ</b></header><main>
<div class="card"><h2>Sign in</h2><p>Tap to open HQ on this device.</p>
<form method="post" action="/hq/in"><input type="hidden" name="t" value="${t.replace(/[^A-Za-z0-9_-]/g, "")}"><button type="submit">Open HQ</button></form></div></main>`);

const DASH = SHELL("Clairson HQ", `<header><b>clairs<span>&#9673;</span>n HQ</b>
<form method="post" action="/hq/out"><button class="ghost" type="submit">Sign out</button></form></header>
<main id="m"><div class="card"><p class="empty">Loading...</p></div></main>
<script>
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const card=(title)=>{const c=el('div','card');c.appendChild(el('h2','',title));return c};
const when=(s)=>{if(!s)return '';const d=new Date(s);return isNaN(d)?String(s):d.toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})};
const LABEL={view:'Page views',start:'Start page visits',open:'Chats opened',ask:'First questions',book:'Book a call clicks',prices:'See prices taps',check:'Business Check taps',pro:'Laura Studio interest',voice:'Voice used'};
fetch('/hq/data',{credentials:'same-origin'}).then(r=>{if(r.status===401){location.reload();throw 0}return r.json()}).then(d=>{
  const m=document.getElementById('m');m.textContent='';
  const sum=(days)=>{const o={};for(const r of d.events){if(days.includes(r.day))o[r.kind]=(o[r.kind]||0)+r.n}return o};
  const today=d.today,all=[...new Set(d.events.map(r=>r.day))].sort().reverse();const last7=all.slice(0,7);
  const t=sum([today]),w=sum(last7);
  let c=card('Today ('+today+')');let g=el('div','nums');
  for(const k of Object.keys(LABEL)){const n=el('div','num');n.appendChild(el('b','',String(t[k]||0)));n.appendChild(el('small','',LABEL[k]));g.appendChild(n)}
  c.appendChild(g);m.appendChild(c);
  c=card('Last 7 days with activity');const tb=el('table');const hr=el('tr');hr.appendChild(el('th','','Day'));
  const kinds=Object.keys(LABEL).filter(k=>w[k]);for(const k of kinds)hr.appendChild(el('th','n',LABEL[k]));tb.appendChild(hr);
  for(const day of last7){const tr=el('tr');tr.appendChild(el('td','',day));const s=sum([day]);for(const k of kinds)tr.appendChild(el('td','n',String(s[k]||0)));tb.appendChild(tr)}
  if(!last7.length)c.appendChild(el('p','empty','Nothing counted yet.'));else c.appendChild(tb);m.appendChild(c);
  const list=(title,rows,draw,none)=>{const c=card(title+' ('+rows.length+')');if(!rows.length)c.appendChild(el('p','empty',none));for(const r of rows){const x=el('div','row');draw(x,r);c.appendChild(x)}m.appendChild(c)};
  list('Your to-dos',d.todos,(x,r)=>{x.appendChild(el('span','',r.item));x.appendChild(el('small','','added '+when(r.added)))},'Nothing open.');
  list('Leads from the website',d.leads,(x,r)=>{x.appendChild(el('b','',r.name||'(no name)'));x.appendChild(el('span','',' '+(r.business||'')));x.appendChild(el('small','',when(r.at)+' | '+(r.email||'')+' | page '+(r.page||'')));if(r.need)x.appendChild(el('div','',r.need))},'No leads yet.');
  list("Laura's chats",d.convos,(x,r)=>{x.appendChild(el('b','',r.business||'Visitor'));if(r.warmth){x.appendChild(el('span','tag'+(String(r.warmth).toLowerCase()==='hot'?' hot':''),r.warmth))}if(r.lead)x.appendChild(el('span','tag','lead'));x.appendChild(el('small','',when(r.last_at)+(r.place?' | '+r.place:'')+' | '+(r.turns||0)+' questions'));if(r.summary)x.appendChild(el('div','',r.summary));if(r.wants)x.appendChild(el('small','','Wants: '+r.wants))},'No chats summarised yet. Chats are summarised each morning.');
  list('What people asked Laura (last 30 days)',d.topics,(x,r)=>{x.appendChild(el('span','',r.topic));x.appendChild(el('span','tag',String(r.n)))},'No questions yet.');
  list("Laura's calls to you",d.calls,(x,r)=>{x.appendChild(el('span','',r.ask));x.appendChild(el('small','',when(r.at)+' | '+r.status));if(r.answer)x.appendChild(el('div','','You said: '+r.answer))},'No calls yet.');
  list('Phone calls from the public',d.phone,(x,r)=>{x.appendChild(el('span','',r.caller||'Unknown number'));x.appendChild(el('small','',when(r.at)+' | '+(r.status||'')))},'None yet. Laura cannot take calls until she has her own number.');
  m.appendChild(el('p','empty','Updated '+when(d.at)+'. Numbers are daily totals with no personal details; leads are only people who chose to send theirs.'));
}).catch(()=>{});
</script>`);

async function authed(request, env) {
  const key = env.LAURA_HOOK_KEY;
  if (!key) return false;
  const m = (request.headers.get("cookie") || "").match(new RegExp("(?:^|;\\s*)" + COOKIE + "=(\\d+)\\.([A-Za-z0-9_-]+)"));
  if (!m) return false;
  if (Number(m[1]) < Date.now()) return false;
  return same(m[2], await hmac(key, m[1]));
}

async function all(env, sql, ...args) {
  try { return (await env.DB.prepare(sql).bind(...args).all()).results || []; } catch { return []; }
}

async function data(env) {
  const day = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
  const [events, leads, convos, topics, calls, phone, todos] = await Promise.all([
    all(env, "SELECT day, kind, n FROM events WHERE day >= ? ORDER BY day DESC", day(30)),
    all(env, "SELECT at, name, email, business, need, page FROM leads ORDER BY id DESC LIMIT 25"),
    all(env, "SELECT last_at, turns, business, place, wants, warmth, summary, lead FROM convos ORDER BY last_at DESC LIMIT 25"),
    all(env, "SELECT topic, COUNT(*) AS n FROM questions WHERE at >= ? GROUP BY topic ORDER BY n DESC", day(30)),
    all(env, "SELECT at, ask, answer, status FROM calls ORDER BY at DESC LIMIT 15"),
    all(env, "SELECT at, caller, status FROM phone_calls ORDER BY at DESC LIMIT 10"),
    all(env, "SELECT item, added FROM todos WHERE done_at IS NULL ORDER BY id"),
  ]);
  return { at: new Date().toISOString(), today: day(0), events, leads, convos, topics, calls, phone, todos };
}

export async function handleHq(request, env, emailIsreal) {
  const url = new URL(request.url);
  const p = url.pathname.replace(/\/+$/, "") || "/hq";
  const key = env.LAURA_HOOK_KEY;
  if (!key || !env.DB) return html(loginPage("HQ isn't set up on this Worker yet."), 503);

  if (request.method === "GET" && p === "/hq") return (await authed(request, env)) ? html(DASH) : html(loginPage());

  if (request.method === "GET" && p === "/hq/data") {
    if (!(await authed(request, env))) return jsonOut({ error: "sign in" }, 401);
    return jsonOut(await data(env));
  }

  if (request.method === "POST" && p === "/hq/login") {
    const now = Date.now();
    const recent = await all(env, "SELECT exp FROM hq_tokens WHERE exp > ? LIMIT 1", now + (LINK_MINUTES - 2) * 60000);
    if (!recent.length) {
      const raw = b64u(crypto.getRandomValues(new Uint8Array(32)));
      try {
        await env.DB.prepare("DELETE FROM hq_tokens WHERE exp < ?").bind(now - 864e5).run();
        await env.DB.prepare("INSERT INTO hq_tokens (h, at, exp, used) VALUES (?, ?, ?, 0)")
          .bind(await sha(raw), new Date().toISOString(), now + LINK_MINUTES * 60000).run();
        await emailIsreal(env, "Clairson HQ: your sign-in link",
          `Open this on the device you want to use. It works once and lasts ${LINK_MINUTES} minutes.\n\n${url.origin}/hq/in?t=${raw}\n\nIf you didn't ask for this, ignore it: nobody can get in without this email.`);
      } catch (e) { console.log("hq login failed", String(e && e.message || e).slice(0, 120)); }
    }
    return html(loginPage("If that was you, the link is in the Clairson inbox now. One link every two minutes."));
  }

  if (p === "/hq/in") {
    if (request.method === "GET") {
      const t = url.searchParams.get("t") || "";
      return t ? html(confirmPage(t)) : html(loginPage());
    }
    if (request.method === "POST") {
      const form = await request.formData().catch(() => null);
      const t = String((form && form.get("t")) || "");
      const h = await sha(t);
      const row = (await all(env, "SELECT exp, used FROM hq_tokens WHERE h = ?", h))[0];
      if (!t || !row || row.used || row.exp < Date.now()) return html(loginPage("That link has expired or was already used. Ask for a new one."), 401);
      await env.DB.prepare("UPDATE hq_tokens SET used = 1 WHERE h = ?").bind(h).run();
      const exp = String(Date.now() + SESSION_DAYS * 864e5);
      const cookie = `${COOKIE}=${exp}.${await hmac(key, exp)}; Path=/hq; Max-Age=${SESSION_DAYS * 86400}; HttpOnly; Secure; SameSite=Lax`;
      return new Response(null, { status: 303, headers: { location: "/hq", "set-cookie": cookie, "cache-control": "no-store" } });
    }
  }

  if (request.method === "POST" && p === "/hq/out") {
    return new Response(null, { status: 303, headers: { location: "/hq", "set-cookie": `${COOKIE}=; Path=/hq; Max-Age=0; HttpOnly; Secure; SameSite=Lax`, "cache-control": "no-store" } });
  }

  return html(loginPage(), 404);
}
