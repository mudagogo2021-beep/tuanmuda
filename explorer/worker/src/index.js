// Tuan Muda city cache: a searched city is generated once with Gemini, saved for
// everyone, served from cache for MAX_AGE_DAYS (365), then regenerated on the next
// search; earlier versions are kept under history keys.
//   GET /city?q=<name>    -> { city, generatedAt, version, cached }
//   GET /cities           -> { cities: [{ key, cityName, generatedAt, version }] }
//   GET /history?q=<name> -> { versions: [{ version, generatedAt }] }
import { buildPayload, finishCity } from "./city-schema.js";

const DAY = 86400000;
const normKey = (q) =>
  String(q || "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, "-").slice(0, 80);

function cors(env) {
  return {
    "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN || "*",
    "Access-Control-Allow-Methods": "GET, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin",
  };
}
const json = (env, body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json", ...cors(env), ...extra } });

// Light per-IP limit on fresh generations: 10 per hour (cache hits are not limited).
async function allowGeneration(env, ip) {
  const k = `rl:${ip}:${Math.floor(Date.now() / 3600000)}`;
  const n = Number((await env.CITIES.get(k)) || 0);
  if (n >= 10) return false;
  await env.CITIES.put(k, String(n + 1), { expirationTtl: 3700 });
  return true;
}

export async function generate(env, q) {
  const model = env.GEMINI_MODEL || "gemini-3-flash-preview";
  const payload = buildPayload(q.slice(0, 80)); // prompt + response schema copied from the page
  let lastErr;
  for (let attempt = 0, delay = 1000; attempt < 3; attempt++, delay *= 2) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
      body: JSON.stringify(payload),
    });
    if (r.ok) {
      const data = await r.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error("empty model response");
      return finishCity(JSON.parse(text)); // same post-processing + sanitizer as the page
    }
    lastErr = new Error(`gemini ${r.status}`);
    if ([400, 401, 403].includes(r.status)) break;
    await new Promise((res) => setTimeout(res, delay));
  }
  throw lastErr;
}


async function resolveKey(env, key, maxHops = 4) {
  const seen = new Set();
  let k = key;
  for (let i = 0; i < maxHops && k && !seen.has(k); i++) {
    seen.add(k);
    const rec = await env.CITIES.get(`city:${k}`, "json");
    if (!rec) return k;
    if (rec.aliasOf && rec.aliasOf !== k) { k = rec.aliasOf; continue; }
    return k;
  }
  return key;
}

async function resolveCity(env, key) {
  const seen = new Set();
  let k = key;
  let aliasOf = null;
  for (let i = 0; i < 4 && k && !seen.has(k); i++) {
    seen.add(k);
    const rec = await env.CITIES.get(`city:${k}`, "json");
    if (!rec) return { rec: null, aliasOf };
    if (rec.aliasOf && rec.aliasOf !== k) {
      aliasOf = rec.aliasOf;
      k = rec.aliasOf;
      continue;
    }
    return { rec, aliasOf };
  }
  return { rec: null, aliasOf };
}

export default {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: cors(env) });
    if (req.method !== "GET") return json(env, { error: "GET only" }, 405);
    const url = new URL(req.url);

    if (url.pathname === "/cities") {
      const idx = JSON.parse((await env.CITIES.get("index")) || "{}");
      const cities = Object.entries(idx)
        .filter(([, v]) => !v || !v.aliasOf)
        .map(([key, v]) => ({ key, ...v }))
        .sort((a, b) => a.cityName.localeCompare(b.cityName));
      return json(env, { cities }, 200, { "Cache-Control": "public, max-age=300" });
    }

    const q = (url.searchParams.get("q") || "").trim();
    const key = normKey(q);
    if (!key) return json(env, { error: "missing q" }, 400);

    if (url.pathname === "/history") {
      const resolvedKey = await resolveKey(env, key);
      const meta = JSON.parse((await env.CITIES.get(`meta:${resolvedKey || key}`)) || '{"versions":[]}');
      return json(env, meta);
    }
    if (url.pathname !== "/city") return json(env, { error: "not found" }, 404);

    const maxAge = Number(env.MAX_AGE_DAYS || 365) * DAY;
    const { rec: cur, aliasOf } = await resolveCity(env, key);
    if (cur && Date.now() - Date.parse(cur.generatedAt) < maxAge) {
      const extra = aliasOf ? { aliasOf, query: q } : { cached: true };
      return json(env, { ...cur, cached: true, ...extra });
    }
    if (!env.GEMINI_API_KEY) return cur ? json(env, { ...cur, cached: true, stale: true }) : json(env, { error: "generator not configured" }, 503);
    const ip = req.headers.get("CF-Connecting-IP") || "anon";
    if (!(await allowGeneration(env, ip))) return json(env, { error: "rate limited, try later" }, 429);

    let city;
    try { city = await generate(env, q); }
    catch (err) {
      if (cur) return json(env, { ...cur, cached: true, stale: true }); // keep serving the old one
      return json(env, { error: `generation failed: ${err.message}` }, 502);
    }

    const meta = JSON.parse((await env.CITIES.get(`meta:${key}`)) || '{"versions":[]}');
    if (cur) await env.CITIES.put(`history:${key}:v${cur.version}`, JSON.stringify(cur)); // keep old version
    const version = (cur?.version || 0) + 1;
    const rec = { city, generatedAt: new Date().toISOString(), version, query: q };
    await env.CITIES.put(`city:${key}`, JSON.stringify(rec));
    meta.versions.push({ version, generatedAt: rec.generatedAt });
    await env.CITIES.put(`meta:${key}`, JSON.stringify(meta));
    const idx = JSON.parse((await env.CITIES.get("index")) || "{}");
    idx[key] = { cityName: city.cityName, generatedAt: rec.generatedAt, version };
    await env.CITIES.put("index", JSON.stringify(idx));
    return json(env, { ...rec, cached: false });
  },
};
