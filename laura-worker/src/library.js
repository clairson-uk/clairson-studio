// Clairson's shared library (11 Dec 2026, Isreal: "any business that asks a question on our website, we research
// that business and the top competitors, so we have it in the library that we can pass to Laura Studio, automatically").
// What it keeps: public findings about who is doing well in a trade and town, with the links the searches returned.
// What it never keeps: who asked. Entries are filed by trade and town, not by visitor or by the asking business's name.

const TRADES = [
  ["barber", /barber/], ["hair-salon", /hair|salon|stylist/], ["beauty", /beaut|nail|lash|brow|aesthetic|spa\b|makeup|make-up/], ["plumber", /plumb|heating|boiler|gas\b/],
  ["electrician", /electric/], ["roofer", /roof/], ["builder", /build|extension|construction|bricklay|plaster/], ["windows", /window|glaz|conservator/],
  ["cleaner", /clean/], ["garage", /garage|mechanic|mot\b|car repair|tyre/], ["cafe", /\bcaf|coffee|baker|tea room/], ["restaurant", /restaurant|takeaway|pizza|kitchen|pub\b|bar\b|food/],
  ["gardener", /garden|landscap|tree surgeon|fenc/], ["decorator", /paint|decorat/], ["fitness", /gym|personal train|fitness|yoga|pilates/], ["physio", /physio|osteo|chiro|massage/],
  ["estate-agent", /estate agent|letting/], ["dog", /dog|pet|groom/], ["tattoo", /tattoo|pierc/], ["photographer", /photo|video(?:graph)/], ["florist", /flor|flower/],
  ["accountant", /account|bookkeep/], ["driving", /driving instruct|driving school/], ["shop", /shop|store|boutique|retail/], ["solar", /solar|ev charg|heat pump/], ["locksmith", /locksmith/],
];
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
export function libKeys(trade, town) {
  const t = norm(trade);
  const hit = TRADES.find(([, re]) => re.test(t));
  const tradeKey = hit ? hit[0] : t.split(" ").slice(0, 2).join("-");
  const townKey = norm(String(town || "").split(",")[0]).replace(/ /g, "-");
  return { tradeKey: tradeKey.slice(0, 40), townKey: townKey.slice(0, 40) };
}

export async function libSave(env, { trade, town }, kind, body, links = []) {
  try {
    const { tradeKey, townKey } = libKeys(trade, town);
    const text = typeof body === "string" ? body : JSON.stringify(body);
    if (!env.DB || !tradeKey || !text || text.length < 200) return;
    await env.DB.prepare("INSERT INTO pro_library (trade_key, town_key, trade, town, kind, body, links, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
      .bind(tradeKey, townKey || "uk", String(trade || "").slice(0, 120), String(town || "").split(",")[0].slice(0, 80), kind, text.slice(0, 7000), links.filter(Boolean).slice(0, 30).join("\n").slice(0, 3000), new Date().toISOString()).run();
    // Keep the newest 6 per trade and town.
    await env.DB.prepare("DELETE FROM pro_library WHERE trade_key = ? AND town_key = ? AND id NOT IN (SELECT id FROM pro_library WHERE trade_key = ? AND town_key = ? ORDER BY id DESC LIMIT 6)")
      .bind(tradeKey, townKey || "uk", tradeKey, townKey || "uk").run();
  } catch (e) { console.log("library save failed", String(e && e.message || e).slice(0, 120)); }
}

// The freshest thing we know for this trade: same town first, then the same trade anywhere. Returns a prompt block or "".
export async function libFor(env, { trade, town }, days = 30) {
  try {
    const { tradeKey, townKey } = libKeys(trade, town);
    if (!env.DB || !tradeKey) return "";
    const since = new Date(Date.now() - days * 864e5).toISOString();
    const q = (sql, ...a) => env.DB.prepare(sql).bind(...a).first();
    const local = townKey ? await q("SELECT town, body, links, at FROM pro_library WHERE trade_key = ? AND town_key = ? AND at >= ? ORDER BY id DESC LIMIT 1", tradeKey, townKey, since) : null;
    const wide = local ? null : await q("SELECT town, body, links, at FROM pro_library WHERE trade_key = ? AND at >= ? ORDER BY id DESC LIMIT 1", tradeKey, since);
    const r = local || wide;
    if (!r) return "";
    return `<clairson_library trade="${tradeKey}" town="${String(r.town).replace(/"/g, "")}" found="${String(r.at).slice(0, 10)}" same_town="${local ? "yes" : "no"}">\nWhat Clairson has already found about who is doing well in this trade. Use it for real examples and ideas to adapt. Give a link only if it appears below, never name a business as a bad example, and if same_town is no, say the examples are from elsewhere.\n${String(r.body).slice(0, 4500)}${r.links ? "\nLinks the searches returned:\n" + String(r.links).slice(0, 1500) : ""}\n</clairson_library>\n\n`;
  } catch (e) { return ""; }
}

export async function libHas(env, trade, town, days = 14) {
  const { tradeKey, townKey } = libKeys(trade, town);
  if (!env.DB || !tradeKey) return true;
  const since = new Date(Date.now() - days * 864e5).toISOString();
  const r = await env.DB.prepare("SELECT id FROM pro_library WHERE trade_key = ? AND town_key = ? AND at >= ? LIMIT 1").bind(tradeKey, townKey || "uk", since).first().catch(() => null);
  return Boolean(r);
}

// One research run for a trade and town: who is doing well, where, and what can be adapted.
export async function libResearch(env, { claude }, trade, town) {
  const r = await claude(env, {
    system: "You research local business marketing for Clairson, a UK studio. Search the web and report only what the searches return. Never invent a business, a link or a number. Never run a business down. British English. No em dashes or en dashes. Plain text, no markdown symbols.",
    messages: [{ role: "user", content: `Trade: ${trade}\nTown: ${town || "UK"}\n\nFind who is doing well online in this trade: first businesses in or near the town, then well-followed UK ones in the same trade. Look for their public social pages (TikTok, Instagram, Facebook, YouTube) and websites. List up to 6 you actually found. For each, exactly these lines:\nWho: the business and where they are\nLink: the full link from your search\nDoing: the kind of posts or videos shown, one or two lines\nNumbers: followers, likes or views only if the page or result states them, else "not shown"\nAdapt: how another business in this trade could do its own version, with a first line to say\n\nThen:\nPattern: what the strongest ones have in common\nFormats: 3 video formats that suit this trade, each in one line\nSearch for: 3 exact phrases to type into TikTok or Instagram to see good examples` }],
    maxTokens: 2600, search: true, searches: 5,
  });
  const body = String(r.text || "").replace(/\s*[–—]\s*/g, ", ").replace(/\*\*/g, "").trim();
  if (!/Who:/i.test(body)) return false;
  const links = [...new Set([...(r.sources || []).map((x) => x.url), ...(r.found || [])])];
  // Only keep "Link:" lines that the searches really returned.
  const safe = body.split("\n").map((l) => {
    const m = l.match(/^Link:\s*(https?:\/\/\S+)/i);
    if (!m) return l;
    const u = m[1].replace(/[).,]+$/, "");
    return links.some((s) => s.split("?")[0].replace(/\/$/, "") === u.split("?")[0].replace(/\/$/, "") || u.startsWith(s) || s.startsWith(u)) ? l : "Link: not kept (could not be confirmed)";
  }).join("\n");
  await libSave(env, { trade, town }, "research", safe, links);
  return true;
}

// Each morning: take the trades and towns from yesterday's website chats and research the ones the library lacks.
// rows: [{ business, place }] as written by the daily conversation summary. At most `max` research runs a day.
export async function libFromChats(env, { claude }, rows, max = 3) {
  const seen = new Set(), out = [];
  for (const c of rows || []) {
    const trade = String(c.business || "").trim(), town = String(c.place || "").trim();
    if (!trade || /^(unknown|not (?:given|said|stated|known)|n\/a|none)/i.test(trade)) continue;
    const { tradeKey, townKey } = libKeys(trade, town);
    const k = tradeKey + "|" + townKey;
    if (!tradeKey || seen.has(k)) continue;
    seen.add(k);
    if (out.length >= max) break;
    if (await libHas(env, trade, /^(unknown|not )/i.test(town) ? "" : town)) continue;
    try { if (await libResearch(env, { claude }, trade.slice(0, 120), /^(unknown|not )/i.test(town) ? "" : town.slice(0, 80))) out.push(`${tradeKey} in ${townKey || "the UK"}`); }
    catch (e) { console.log("library research failed", String(e && e.message || e).slice(0, 120)); }
  }
  return out;
}

// Real example videos from YouTube Shorts (Isreal's yes, 11 Dec 2026). Uses YouTube's own Data API with the key in
// the YOUTUBE_KEY secret. No key, or any error: returns nothing and Laura carries on without it. Results are kept
// for 7 days per trade so we stay well inside the free daily allowance.
const yt = (path, params) => "https://www.googleapis.com/youtube/v3/" + path + "?" + new URLSearchParams(params).toString();
export async function ytExamples(env, trade) {
  try {
    if (!env.YOUTUBE_KEY || !env.DB) return { block: "", links: [] };
    const { tradeKey } = libKeys(trade, "");
    if (!tradeKey) return { block: "", links: [] };
    const since = new Date(Date.now() - 7 * 864e5).toISOString();
    let row = await env.DB.prepare("SELECT body, links, at FROM pro_library WHERE trade_key = ? AND town_key = 'youtube' AND at >= ? ORDER BY id DESC LIMIT 1").bind(tradeKey, since).first();
    if (!row) {
      const word = tradeKey.replace(/-/g, " ");
      const s = await fetch(yt("search", { part: "snippet", type: "video", videoDuration: "short", maxResults: "12", order: "viewCount", regionCode: "GB", relevanceLanguage: "en", safeSearch: "strict", publishedAfter: new Date(Date.now() - 365 * 864e5).toISOString(), q: word + " shorts", key: env.YOUTUBE_KEY }));
      if (!s.ok) { console.log("youtube search failed", s.status); return { block: "", links: [] }; }
      const ids = ((await s.json()).items || []).map((i) => i.id && i.id.videoId).filter(Boolean);
      if (!ids.length) return { block: "", links: [] };
      const v = await fetch(yt("videos", { part: "snippet,statistics", id: ids.join(","), key: env.YOUTUBE_KEY }));
      if (!v.ok) { console.log("youtube videos failed", v.status); return { block: "", links: [] }; }
      const vids = ((await v.json()).items || []).map((i) => ({ link: "https://www.youtube.com/shorts/" + i.id, title: String((i.snippet && i.snippet.title) || "").slice(0, 110), channel: String((i.snippet && i.snippet.channelTitle) || "").slice(0, 60), views: Number((i.statistics && i.statistics.viewCount) || 0), date: String((i.snippet && i.snippet.publishedAt) || "").slice(0, 10) }))
        .filter((x) => x.title && x.views > 0).sort((a, b) => b.views - a.views).slice(0, 8);
      if (!vids.length) return { block: "", links: [] };
      const body = vids.map((x) => `- "${x.title}" by ${x.channel}: ${x.views.toLocaleString("en-GB")} views (posted ${x.date}) ${x.link}`).join("\n");
      const at = new Date().toISOString();
      await env.DB.prepare("INSERT INTO pro_library (trade_key, town_key, trade, town, kind, body, links, at) VALUES (?, 'youtube', ?, 'YouTube', 'youtube', ?, ?, ?)").bind(tradeKey, word, body, vids.map((x) => x.link).join("\n"), at).run();
      row = { body, links: vids.map((x) => x.link).join("\n"), at };
    }
    return {
      block: `<real_videos source="YouTube Shorts" looked_up="${String(row.at).slice(0, 10)}">\nReal short videos in this trade, with their view counts on the day we looked. For each video or post you write, pick the one closest in shape and add a line "Watch one like it:" with its title, views and link, then one line on what to copy from it and one on what to change to make it theirs. Use only these links. If none fits, say so and give search words instead. View counts are what YouTube showed that day, not a promise.\n${row.body}\n</real_videos>\n\n`,
      links: String(row.links || "").split("\n").filter(Boolean),
    };
  } catch (e) { console.log("youtube examples failed", String(e && e.message || e).slice(0, 120)); return { block: "", links: [] }; }
}
