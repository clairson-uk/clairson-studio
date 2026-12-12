// Visit logger for the website and Laura Studio (Isreal, 12 Dec 2026, 14:49 and 14:50: "a logger on the site that logs what
// customers do, without invading privacy... where they turn back, what they're most interested in"; "one for Laura Studio as
// well... where they're stuck, where they stopped, what they use the most").
//
// Privacy by design:
// - No cookies, nothing stored on the visitor's device, no IP address kept, no fingerprint, no ID that links one visit to another.
// - Only counts are kept, per day: "the pricing section was seen 41 times", never "this person did A then B".
// - Free text is never logged: only fixed labels (section names, button words, job names), cut short.
// - Counts are deleted after 13 months.

const KINDS = new Set(["view", "ref", "sec", "scroll", "click", "time", "exit", "step", "job", "done", "stuck", "leave", "use"]);
const clean = (s, n) => String(s || "").replace(/[\u0000-\u001f<>]/g, "").replace(/\s+/g, " ").trim().slice(0, n);
const looksPersonal = (s) => /@|\d{6,}|https?:\/\/[^ ]*\?|\b\d{3,}[ -]?\d{3,}\b/.test(s);

export async function handleLog(request, env, ctx, h, json) {
  if (!env.DB) return json({ ok: false }, 503, h);
  if (env.LIMITER) { const { success } = await env.LIMITER.limit({ key: "log:" + (request.headers.get("CF-Connecting-IP") || "x") }); if (!success) return json({ ok: false }, 429, h); }
  let b; try { b = JSON.parse((await request.text()).slice(0, 8000)); } catch (e) { return json({ ok: false }, 400, h); }
  const area = b.a === "studio" ? "studio" : "site";
  const path = clean(String(b.p || "/").split("?")[0].split("#")[0], 80) || "/";
  const dev = b.d === "m" ? "m" : "d";
  const ev = Array.isArray(b.ev) ? b.ev.slice(0, 40) : [];
  const day = new Date().toISOString().slice(0, 10);
  const rows = [];
  for (const e of ev) {
    if (!Array.isArray(e)) continue;
    const kind = String(e[0] || ""), label = clean(e[1], 60);
    if (!KINDS.has(kind) || looksPersonal(label)) continue;
    rows.push(env.DB.prepare("INSERT INTO visit_log (day, area, path, kind, label, dev, n) VALUES (?, ?, ?, ?, ?, ?, 1) ON CONFLICT(day, area, path, kind, label, dev) DO UPDATE SET n = n + 1").bind(day, area, path, kind, label, dev));
  }
  if (rows.length) ctx.waitUntil(env.DB.batch(rows).catch((e) => console.log("visit log failed", String(e && e.message || e).slice(0, 120))));
  return json({ ok: true }, 200, h);
}

// The weekly summary for Isreal: plain lists, no charts needed.
export async function visitReport(env, days = 7) {
  if (!env.DB) return "";
  const since = new Date(Date.now() - days * 864e5).toISOString().slice(0, 10);
  const q = async (sql, ...a) => ((await env.DB.prepare(sql).bind(...a).all().catch(() => ({ results: [] }))).results || []);
  const top = (r) => r.map((x) => `- ${x.label || x.path}: ${x.n}`).join("\n") || "- nothing yet";
  const sum = async (area, kind, by = "label", lim = 8) => q(`SELECT ${by} AS label, SUM(n) AS n FROM visit_log WHERE day >= ? AND area = ? AND kind = ? GROUP BY ${by} ORDER BY n DESC LIMIT ${lim}`, since, area, kind);
  const dev = await q("SELECT dev, SUM(n) AS n FROM visit_log WHERE day >= ? AND kind = 'view' GROUP BY dev", since);
  const phone = (dev.find((x) => x.dev === "m") || {}).n || 0, all = dev.reduce((a, x) => a + (x.n || 0), 0);
  const out = [];
  out.push(`WEBSITE (last ${days} days)`, `Page views: ${all} (${all ? Math.round((phone / all) * 100) : 0}% on phones)`);
  out.push("", "Most viewed pages:", top(await sum("site", "view", "path")));
  out.push("", "Where visitors came from:", top(await sum("site", "ref")));
  out.push("", "Sections people actually saw:", top(await sum("site", "sec", "label", 10)));
  out.push("", "How far down they got (home page):", top(await q("SELECT label, SUM(n) AS n FROM visit_log WHERE day >= ? AND area = 'site' AND kind = 'scroll' AND path = '/' GROUP BY label ORDER BY label", since)));
  out.push("", "Last section before they left:", top(await sum("site", "exit")));
  out.push("", "Most clicked:", top(await sum("site", "click", "label", 10)));
  out.push("", "Time on page:", top(await sum("site", "time")));
  out.push("", `LAURA STUDIO (last ${days} days)`, "Setup steps reached (where people stop):", top(await sum("studio", "step", "label", 14)));
  out.push("", "Jobs started:", top(await sum("studio", "job", "label", 12)));
  out.push("", "Jobs finished:", top(await sum("studio", "done", "label", 12)));
  out.push("", "Where people got stuck (errors, limits, failed sign-ins):", top(await sum("studio", "stuck", "label", 10)));
  out.push("", "Last thing they did before leaving:", top(await sum("studio", "leave", "label", 10)));
  out.push("", "Most used buttons in the studio:", top(await sum("studio", "use", "label", 12)));
  out.push("", "Counts only: no cookies, no IP addresses, nothing that identifies a person.");
  return out.join("\n");
}

export async function visitTidy(env) {
  if (!env.DB) return;
  const cut = new Date(Date.now() - 396 * 864e5).toISOString().slice(0, 10);
  await env.DB.prepare("DELETE FROM visit_log WHERE day < ?").bind(cut).run().catch(() => {});
}
