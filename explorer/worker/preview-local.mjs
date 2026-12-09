// Run the Worker's preview=1 path locally against the real Gemini API (key from the env, never printed).
// In-memory KV only: nothing in Cloudflare KV is read or written.
import w from './src/index.js';
import { writeFileSync } from 'node:fs';
const ops = []; const KV = { get: async (k) => { ops.push('get ' + k); return null; }, put: async (k) => { ops.push('put ' + k); } };
const env = { CITIES: KV, GEMINI_API_KEY: process.env.GEMINI_API_KEY, GEMINI_MODEL: 'gemini-3-flash-preview',
  GEMINI_FALLBACK_MODELS: 'gemini-3.5-flash,gemini-3.1-flash-lite,gemini-3.5-flash-lite,gemini-2.5-flash,gemini-2.5-flash-lite', MAX_AGE_DAYS: '365' };
const q = process.argv[2] || 'Jakarta', out = process.argv[3];
const t0 = Date.now();
const r = await w.fetch(new Request('https://w/city?q=' + encodeURIComponent(q) + '&preview=1&refresh=1', { headers: { 'CF-Connecting-IP': 'box' } }), env);
const body = await r.json();
console.log('status', r.status, 'ms', Date.now() - t0, 'model', body.model, 'kvOps', ops.length, body.error ? 'error ' + body.error : '');
if (r.status === 200 && out) writeFileSync(out, JSON.stringify(body, null, 1));
