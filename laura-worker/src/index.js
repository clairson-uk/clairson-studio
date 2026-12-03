// Laura: Clairson's live AI guide. A small Cloudflare Worker that sits between the website chat and the AI.
// The AI key lives only in Cloudflare as the secret ANTHROPIC_API_KEY. Chats are not stored or logged.
import { SYSTEM } from "./prompt.js";

const MAX_TURNS = 24;       // messages kept per conversation
const MAX_CHARS = 1500;     // per visitor message
const API = "https://api.anthropic.com/v1/messages";

function cors(origin, env) {
  const allowed = (env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim());
  const ok = allowed.includes(origin);
  return {
    "Access-Control-Allow-Origin": ok ? origin : allowed[0] || "",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

const json = (body, status, headers) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...headers } });

function clean(messages) {
  if (!Array.isArray(messages) || !messages.length) return null;
  const out = messages.slice(-MAX_TURNS).map((m) => ({
    role: m && m.role === "assistant" ? "assistant" : "user",
    content: String((m && m.content) || "").slice(0, m && m.role === "assistant" ? 4000 : MAX_CHARS).trim(),
  })).filter((m) => m.content);
  while (out.length && out[0].role !== "user") out.shift();
  if (!out.length || out[out.length - 1].role !== "user") return null;
  // roles must alternate
  for (let i = 1; i < out.length; i++) if (out[i].role === out[i - 1].role) return null;
  return out;
}

async function askClaude(env, messages) {
  const body = {
    model: env.MODEL || "claude-sonnet-5-5",
    max_tokens: 900,
    system: SYSTEM,
    messages,
    tools: [{
      type: "web_search_20250305",
      name: "web_search",
      max_uses: 2,
      user_location: { type: "approximate", country: "GB", timezone: "Europe/London" },
    }],
  };
  let convo = messages, data;
  for (let round = 0; round < 3; round++) {
    const r = await fetch(API, {
      method: "POST",
      headers: { "content-type": "application/json", "x-api-key": env.ANTHROPIC_API_KEY, "anthropic-version": "2023-06-01" },
      body: JSON.stringify({ ...body, messages: convo }),
    });
    if (!r.ok) {
      const status = r.status;
      throw Object.assign(new Error("upstream " + status), { status });
    }
    data = await r.json();
    if (data.stop_reason !== "pause_turn") break;
    convo = [...messages, { role: "assistant", content: data.content }];
  }
  let reply = "";
  const sources = [];
  for (const b of data.content || []) {
    if (b.type !== "text") continue;
    reply += b.text;
    for (const c of b.citations || []) {
      if (c.url && !sources.some((s) => s.url === c.url)) sources.push({ url: c.url, title: c.title || c.url });
    }
  }
  return { reply: reply.trim(), sources: sources.slice(0, 5) };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const h = cors(request.headers.get("Origin") || "", env);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: h });

    if (url.pathname === "/health") return json({ ok: Boolean(env.ANTHROPIC_API_KEY) }, 200, h);

    if (url.pathname !== "/chat" || request.method !== "POST") return json({ error: "not found" }, 404, h);

    const origin = request.headers.get("Origin") || "";
    if (!(env.ALLOWED_ORIGINS || "").split(",").map((s) => s.trim()).includes(origin)) return json({ error: "forbidden" }, 403, h);
    if (!env.ANTHROPIC_API_KEY) return json({ error: "Laura isn't switched on yet." }, 503, h);

    const ip = request.headers.get("CF-Connecting-IP") || "unknown";
    if (env.LIMITER) {
      const { success } = await env.LIMITER.limit({ key: ip });
      if (!success) return json({ error: "You're sending messages quickly. Give it a minute and try again." }, 429, h);
    }

    let payload;
    try { payload = await request.json(); } catch { return json({ error: "bad request" }, 400, h); }
    const messages = clean(payload && payload.messages);
    if (!messages) return json({ error: "bad request" }, 400, h);

    try {
      const out = await askClaude(env, messages);
      if (!out.reply) return json({ error: "Sorry, I lost my train of thought. Could you ask that again?" }, 502, h);
      return json(out, 200, h);
    } catch (e) {
      // No visitor text in logs: status only.
      console.log("laura upstream error", e.status || "");
      const busy = e.status === 429 || e.status === 529;
      return json({ error: busy ? "I'm very busy right now. Try again in a minute." : "Something went wrong on my side. Try again, or email clairson.uk@gmail.com." }, 502, h);
    }
  },
};
