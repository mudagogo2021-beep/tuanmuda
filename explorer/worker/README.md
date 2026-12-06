# City cache backend for the Sankey explorer

A Cloudflare Worker + KV store that builds the explorer's city database as people search.

- A city that is not built into the page is generated once (Gemini, server-side), saved in KV and served to everyone.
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

Then set `CITY_BACKEND_URL` at the top of `explorer/index.html` to the printed URL and push.

## Keep the prompt in sync

`src/city-schema.js` must hold the same Gemini prompt and sanitizer as `explorer/index.html`, so cached cities and cities generated with a visitor's own key have the same shape.

## Page search order

built-in city → this backend → (backend unreachable) the visitor's own Gemini key, if they saved one.
Generated cities show "Generated <date> · modelled by AI, refreshes after 365 days". A "Saved cities" chip row is filled from `/cities`.
