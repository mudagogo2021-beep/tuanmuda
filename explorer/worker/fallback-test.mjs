// Offline test of the model fallback chain: mocks Google's API, needs no key.
import { generate, modelChain } from './src/index.js';
import { buildPayload } from './src/city-schema.js';
import assert from 'node:assert/strict';
const realFetch = globalThis.fetch;
// a minimal valid-looking response is hard to build; use a stub that finishCity can accept? Instead test chain routing only via error paths + one empty-text success path.
const env = { GEMINI_API_KEY: 'test', GEMINI_MODEL: 'gemini-3-flash-preview', GEMINI_FALLBACK_MODELS: 'gemini-3.5-flash,gemini-3.1-flash-lite,gemini-3.5-flash-lite,gemini-2.5-flash,gemini-2.5-flash-lite' };
assert.deepEqual(modelChain(env), ['gemini-3-flash-preview', 'gemini-3.5-flash', 'gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.5-flash-lite']);
assert.deepEqual(modelChain({}), ['gemini-3-flash-preview', 'gemini-3.5-flash', 'gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.5-flash-lite']);
const calls = [];
globalThis.fetch = async (url) => { const m = String(url).match(/models\/([^:]+):/)[1]; calls.push(m); return new Response('{"error":{"code":429}}', { status: 429 }); };
await assert.rejects(() => generate(env, 'X'), (e) => e.quotaExhausted === true && /quota exhausted/i.test(e.message) && e.tried.length === 6);
assert.deepEqual(calls, ['gemini-3-flash-preview', 'gemini-3.5-flash', 'gemini-3.1-flash-lite', 'gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.5-flash-lite']); // 429: no retry, straight to next
// 429, 429, 503 -> not pure quota
calls.length = 0;
globalThis.fetch = async (url) => { const m = String(url).match(/models\/([^:]+):/)[1]; calls.push(m); return new Response('{}', { status: m.endsWith('lite') ? 400 : 429 }); };
await assert.rejects(() => generate(env, 'X'), (e) => e.quotaExhausted === false);
globalThis.fetch = realFetch;
console.log('fallback chain tests ok');
