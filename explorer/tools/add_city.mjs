#!/usr/bin/env node
// Generate one city with the Worker's prompt, schema and sanitizer, write
// explorer/cities/<slug>.json, and update explorer/cities/index.json.
// Usage:  GEMINI_API_KEY=… node explorer/tools/add_city.mjs "Penang, Malaysia"
// Never pass or print the key. If a file for that slug already exists, it is
// copied to explorer/cities/history/<slug>-vN.json before being replaced.
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPayload, finishCity, applyEthnicPalette } from '../worker/src/city-schema.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIR = join(ROOT, 'cities');
const HISTORY = join(DIR, 'history');
const MODEL = process.env.GEMINI_MODEL || 'gemini-3-flash-preview';
const key = process.env.GEMINI_API_KEY;
if (!key) {
  console.error('Set GEMINI_API_KEY in the environment. Do not pass it as an argument.');
  process.exit(1);
}
const query = process.argv.slice(2).join(' ').trim();
if (!query) {
  console.error('Usage: node explorer/tools/add_city.mjs "City, Country"');
  process.exit(1);
}

const normKey = (q) =>
  String(q || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ').trim().replace(/\s+/g, '-').slice(0, 80);
const add365 = (iso) => new Date(Date.parse(iso) + 365 * 86400000).toISOString();

async function generate(q) {
  const payload = buildPayload(q.slice(0, 80));
  let lastErr;
  for (let attempt = 0, delay = 1000; attempt < 3; attempt++, delay *= 2) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(payload),
    });
    if (r.ok) {
      const data = await r.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!text) throw new Error('empty model response');
      return finishCity(JSON.parse(text));
    }
    lastErr = new Error(`gemini ${r.status}`);
    if ([400, 401, 403].includes(r.status)) break;
    await new Promise((res) => setTimeout(res, delay));
  }
  throw lastErr;
}

const city = applyEthnicPalette(await generate(query));
const slug = city.slug || normKey(city.cityName);
const generatedAt = new Date().toISOString();
mkdirSync(HISTORY, { recursive: true });
const dest = join(DIR, `${slug}.json`);
const indexPath = join(DIR, 'index.json');
const index = existsSync(indexPath) ? JSON.parse(readFileSync(indexPath, 'utf8')) : { cities: [] };
index.cities = index.cities || [];
const prev = index.cities.find((c) => c.slug === slug);
if (existsSync(dest)) {
  const ver = (prev && prev.version) || 1;
  copyFileSync(dest, join(HISTORY, `${slug}-v${ver}.json`));
}
writeFileSync(dest, JSON.stringify(city, null, 2) + '\n');
const rec = {
  cityName: city.cityName,
  slug,
  generatedAt,
  refreshAfter: add365(generatedAt),
  model: MODEL,
  status: 'AI-modelled',
  version: ((prev && prev.version) || 0) + 1,
};
index.cities = index.cities.filter((c) => c.slug !== slug);
index.cities.push(rec);
index.cities.sort((a, b) => a.cityName.localeCompare(b.cityName));
index.updated = generatedAt;
writeFileSync(indexPath, JSON.stringify(index, null, 2) + '\n');
const groups = (city.groups || []).length;
console.log(`Wrote cities/${slug}.json (${groups} groups, v${rec.version}). Refresh after ${rec.refreshAfter.slice(0, 10)}.`);
for (const g of city.groups || []) console.log(`  ${g.paletteId || '?'}  ${g.color}  ${g.name}`);

// Optional: render a preview PNG into explorer/cities/img/<slug>.png after adding a city.
// Run separately if this file is generated on a machine with Playwright:
//   python3 explorer/tools/render_city_png.py <slug>
