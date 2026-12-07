# City cache backend for the Sankey explorer

A Cloudflare Worker + KV store that builds the explorer's city database as people search.

- A city that is not built into the page is generated once (Gemini `gemini-3-flash-preview`, about 15 s, server-side), saved in KV and served to everyone.
- A saved city is served from cache for 365 days (`MAX_AGE_DAYS`). The first search after that regenerates it; the previous version is kept under `history:<key>:v<n>`.
- If regeneration fails, the old version keeps being served (`stale: true`).
- Fresh generations are limited to 10 per IP per hour. Cache hits are unlimited.
- Every generated city is AI-modelled, not published statistics; the sanitizer appends that note to `sourceLine`.

## Endpoints

| Request | Returns |
|---|---|
| `GET /city?q=Chicago, IL` | `{ city, generatedAt, version, cached }` |
| `GET /cities` | `{ cities: [{ key, cityName, generatedAt, version }] }` |
| `GET /history?q=Chicago, IL` | `{ versions: [{ version, generatedAt }] }` |

## Deploy (needs Muda's Cloudflare login and a Gemini key)

```bash
cd explorer/worker
npx wrangler login                       # Muda signs in to Cloudflare (free plan is enough)
npx wrangler kv namespace create CITIES  # paste the printed id into wrangler.toml
npx wrangler secret put GEMINI_API_KEY   # paste the key from Google AI Studio
npx wrangler deploy                      # prints https://tuanmuda-city-cache.<account>.workers.dev
curl "https://tuanmuda-city-cache.<account>.workers.dev/city?q=Chicago,%20IL"
```

The live Worker is at `https://tuanmuda-city-cache.tuanmuda.workers.dev`. `build_explorer.py` sets `const CACHE_URL` in `explorer/index.html` to that URL.

## Prompt and sanitizer

`src/city-schema.js` is generated from `explorer/index.html` (prompt, response schema, post-processing and sanitizer copied verbatim), so cached cities and cities generated with a visitor's own key have the same shape. The Worker returns the already-sanitised dataset; the page sanitises it again.

Model fallback chain: the Worker tries `GEMINI_MODEL` (gemini-3-flash-preview), then `GEMINI_FALLBACK_MODELS` (gemini-3.5-flash, gemini-3.1-flash-lite, gemini-3.5-flash-lite, then the retired-for-new-keys gemini-2.5-flash and 2.5-flash-lite, which just 404 and are skipped; checked 7 Dec 2026: this key gets 200 on 3.5-flash, 3.1-flash-lite, 3.5-flash-lite and 404 on both 2.5 models). Quota is per model, so a 429 (or 5xx/404) moves straight to the next one. The record stores which model generated it (`model`). If every model returns 429 the Worker answers 503 `{ error: "Gemini quota exhausted on every model ...", quotaExhausted: true, tried: [...] }`. The page's own-key path uses the same chain. Tests: `node worker/fallback-test.mjs`, `node tools/test_gemini_fallback.mjs` (no key needed).

Model note: `gemini-2.5-flash` returns 404 for new keys (retired); `gemini-flash-latest` works but took about 150 s; `gemini-3-flash-preview` took about 15 s. If Google retires the preview, change `GEMINI_MODEL` in `wrangler.toml`.

## Ethnic colour palette

Group colours are forced to the canonical palette in `explorer/ethnic-palette.json` during sanitize (`applyEthnicPalette`). Chinese is always crimson `#B0182F`, Malay green, Indian purple (with Tamil, North Indian and Pakistani/Bangladeshi sub-shades), non-Malay Bumiputera indigo (with Indigenous-family earthy sub-shades), and so on, whether the colour came from a built-in city, a saved city file, the Worker, or a visitor's own Gemini key. A copy of the same file lives at `/workspace/maps/house-style/ethnic-palette.json` for future maps.

Until the Worker is deployed, a city generated in the browser (the visitor's own Gemini key, or the Worker once it is on) is also saved in `localStorage` under `tm_saved_cities`. Those cities reload instantly on this device, appear in the Saved cities chips marked “saved on this device”, and are listed on the city index with a “Send to public index” download. The 365-day refresh still applies.

### Europe as one steel-slate family, Jewish split, flag colours (v5 palette)

- Europeans are split by linguistic family the way India is split (parent family colour + a sub-shade per language/nationality): Germanic, Nordic, Romance, Slavic (West / East / South), Baltic, Finno-Ugric, Celtic, Greek (Hellenic), Albanian. Turkish/Turkic and Kurdish are their own colours outside the European families. Generic `White / European` blue is now only used for undivided or mixed-European groups (e.g. "White (British, Irish & European)").
- Greek moved from Mediterranean to Hellenic, Sicilian / Southern Italian moved to Romance > Italian. Mediterranean now means Maghreb / North African and Maltese.
- Jewish has two sub-shades: White Jewish (Ashkenazi) and Non-White Jewish (Mizrahi, Sephardi of color, Ethiopian Jewish...). Plain "Jewish" keeps the parent colour.
- `nativeMajority` in `ethnic-palette.json` is a scoped nation-state rule: in Denmark and Germany the largest group, if it is the native group, takes the national flag colour (Danish red `#C8102E`, German red `#DD0000`). If that colour is within deltaE 14 of another group in the same city it falls back to the next `altColors` entry. Other cities are untouched.
- `europeScope` in `ethnic-palette.json`: inside a European city (matched on the city name / region label; US-state and Canadian-province names are excluded) a generic White group and any EU / Western expat group take the European family base (steel-slate `#273B63`), so all White Europeans in Europe share one steel-slate family. Outside Europe `White` stays navy `#0C4A6E`.
- After editing `ethnic-palette.json` run `python3 explorer/tools/sync_palette.py` to re-embed it in `index.html` and `worker/src/city-schema.js` (`--check` verifies they match).
- Tests: `node explorer/tools/test_ethnic_palette.mjs`.

## Page search order

built-in city → this backend → (backend unreachable) the visitor's own Gemini key, if they saved one.
Generated cities show "Generated <date> · modelled by AI, refreshes after 365 days". A "Saved cities" chip row is filled from `/cities`.

## Local smoke test

`GEMINI_API_KEY=... node smoke-test.mjs` (run in this folder; in-memory KV, key read from the environment, never printed). Tested 6 Dec 2026 with Penang, Malaysia: generated in about 14 s, all four share columns sum to 100.0, second request served from cache.

## Static saved-cities layer (works without Cloudflare)

Until this Worker is deployed, already-generated cities live in the repo at `explorer/cities/`:

- `explorer/cities/index.json` — the public index (name, slug, generatedAt, refreshAfter, model, status)
- `explorer/cities/<slug>.json` — the sanitized dataset
- `explorer/cities/index.html` — a searchable list of every city already done
- `explorer/tools/add_city.mjs` — generate a city and add it to that folder (`GEMINI_API_KEY=… node explorer/tools/add_city.mjs "City, Country"`). If the slug already exists, the old file is copied to `explorer/cities/history/<slug>-vN.json`.

The explorer's lookup order is: built-in city → this static list (by normalised name or slug) → this Worker's `/city` (when `CACHE_URL` is set) → the visitor's own Gemini key.

The page merges this Worker's `GET /cities` with the static `index.json`, de-duplicated by slug, to fill the "Saved cities" chips and the city index. A deployed Worker does not replace the static list; it adds cities that have been generated since the last repo update.
