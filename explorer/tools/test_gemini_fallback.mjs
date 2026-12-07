// Extracts fetchGeminiWithFallback from explorer/index.html and tests it with a mocked fetch.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const a = html.indexOf('const GEMINI_MODEL_CHAIN');
const b = html.indexOf('async function generateCityViaGemini');
assert(a > 0 && b > a);
const src = html.slice(a, b);
const mk = new Function('fetch', src + '; return { fetchGeminiWithFallback, GEMINI_MODEL_CHAIN };');
const run = async (statusFor) => {
  const calls = [];
  const f = async (url) => { const m = url.match(/models\/([^:]+):/)[1]; calls.push(m); const s = statusFor(m); return { ok: s === 200, status: s }; };
  const { fetchGeminiWithFallback } = mk(f);
  try { const r = await fetchGeminiWithFallback('K', {}); return { calls, model: r.model }; } catch (e) { return { calls, err: e }; }
};
let r = await run((m) => m === 'gemini-3-flash-preview' ? 429 : 200);
assert.equal(r.model, 'gemini-3.5-flash'); assert.deepEqual(r.calls, ['gemini-3-flash-preview', 'gemini-3.5-flash']);
r = await run((m) => m === 'gemini-2.5-flash-lite' ? 200 : 429);
assert.equal(r.model, 'gemini-2.5-flash-lite');
r = await run(() => 429);
assert.equal(r.err.quotaExhausted, true); assert.equal(r.err.message, 'QUOTA_EXHAUSTED'); assert.equal(r.err.tried.length, 6);
r = await run((m) => m.startsWith('gemini-2.5') ? 404 : 429);
assert.equal(r.err.quotaExhausted, true);
r = await run(() => 403);
assert.equal(r.err.message, 'API_KEY_REQUIRED');
console.log('page fallback tests ok');
