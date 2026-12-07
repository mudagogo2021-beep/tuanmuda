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

// Fallback chain: primary model first, then env.GEMINI_FALLBACK_MODELS (comma list).
export function modelChain(env) {
  const primary = env.GEMINI_MODEL || "gemini-3-flash-preview";
  const rest = String(env.GEMINI_FALLBACK_MODELS || "gemini-3.5-flash,gemini-3.1-flash-lite,gemini-3.5-flash-lite,gemini-2.5-flash,gemini-2.5-flash-lite")
    .split(",").map((m) => m.trim()).filter(Boolean);
  return [...new Set([primary, ...rest])];
}

// Statuses that mean "this model is out of quota / overloaded / gone": try the next one.
const FALL_THROUGH = new Set([429, 500, 502, 503, 504, 404]);

export async function generate(env, q) {
  const payload = buildPayload(q.slice(0, 80)); // prompt + response schema copied from the page
  const tried = [];
  let quota = 0, gone = 0; // gone = model retired/unavailable for this key (404)
  for (const model of modelChain(env)) {
    let status = 0, detail = "";
    for (let attempt = 0, delay = 1000; attempt < 2; attempt++, delay *= 2) {
      const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": env.GEMINI_API_KEY },
        body: JSON.stringify(payload),
      });
      status = r.status;
      if (r.ok) {
        try {
          const data = await r.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (!text) throw new Error("empty model response");
          const city = finishCity(JSON.parse(text)); // same post-processing + sanitizer as the page
          return { city, model };
        } catch (e) { status = 0; detail = e.message; break; } // bad output: try the next model
      }
      if (status === 429) break; // quota is per model: do not wait, move on
      if (!FALL_THROUGH.has(status)) break;
      if (attempt === 0) await new Promise((res) => setTimeout(res, delay));
    }
    tried.push(`${model}:${status || detail}`);
    if (status === 429) quota++;
    else if (status === 404) gone++;
  }
  const err = new Error(
    quota > 0 && quota + gone === tried.length
      ? `Gemini quota exhausted on every model in the chain (${tried.join(", ")}). Try again after the daily quota resets.`
      : `generation failed on every model (${tried.join(", ")})`
  );
  err.quotaExhausted = quota > 0 && quota + gone === tried.length;
  err.tried = tried;
  throw err;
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

    let city, model;
    try { ({ city, model } = await generate(env, q)); }
    catch (err) {
      if (cur) return json(env, { ...cur, cached: true, stale: true }); // keep serving the old one
      return json(env, { error: err.quotaExhausted ? err.message : `generation failed: ${err.message}`, quotaExhausted: !!err.quotaExhausted, tried: err.tried || [] }, err.quotaExhausted ? 503 : 502);
    }

    const meta = JSON.parse((await env.CITIES.get(`meta:${key}`)) || '{"versions":[]}');
    if (cur) await env.CITIES.put(`history:${key}:v${cur.version}`, JSON.stringify(cur)); // keep old version
    const version = (cur?.version || 0) + 1;
    const rec = { city, generatedAt: new Date().toISOString(), version, query: q, model };
    await env.CITIES.put(`city:${key}`, JSON.stringify(rec));
    meta.versions.push({ version, generatedAt: rec.generatedAt });
    await env.CITIES.put(`meta:${key}`, JSON.stringify(meta));
    const idx = JSON.parse((await env.CITIES.get("index")) || "{}");
    idx[key] = { cityName: city.cityName, generatedAt: rec.generatedAt, version };
    await env.CITIES.put("index", JSON.stringify(idx));
    return json(env, { ...rec, cached: false });
  },
};
