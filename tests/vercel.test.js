import test from 'node:test'
import assert from 'node:assert/strict'
import api, { config } from '../api/scan.js'

const URL = 'https://example.test/api/scan'
const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]).toString('base64')
const post = (body) => new Request(URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })

// Calls the Vercel function with a test key, and with Gemini replaced by `gemini`.
async function call(request, { key, gemini }) {
  const before = { key: process.env.GEMINI_API_KEY, fetch: globalThis.fetch }
  if (key) process.env.GEMINI_API_KEY = key
  else delete process.env.GEMINI_API_KEY
  if (gemini) globalThis.fetch = gemini
  try {
    const res = await api.fetch(request)
    const text = await res.text()
    assert.ok(!text.includes('secret-key'), 'key must never reach the browser')
    return { status: res.status, type: res.headers.get('content-type'), body: JSON.parse(text) }
  } finally {
    globalThis.fetch = before.fetch
    if (before.key === undefined) delete process.env.GEMINI_API_KEY
    else process.env.GEMINI_API_KEY = before.key
  }
}

test('Vercel: says whether the key is set', async () => {
  assert.deepEqual((await call(new Request(URL), { key: 'secret-key' })).body, { live: true })
  assert.deepEqual((await call(new Request(URL), {})).body, { live: false })
})

test('Vercel: sends the photo to Gemini and returns the result', async () => {
  let sent
  const result = { is_food: true, food_type: 'Daal', servings: 20, servings_low: 15, servings_high: 25, tags: [], spoilage: false }
  const r = await call(post(JSON.stringify({ image: JPEG })), {
    key: 'secret-key',
    gemini: async (_, init) => {
      sent = init
      return new Response(JSON.stringify({ steps: [{ type: 'model_output', content: [{ type: 'text', text: JSON.stringify(result) }] }] }))
    },
  })
  assert.equal(r.status, 200)
  assert.equal(r.type, 'application/json')
  assert.equal(r.body.foodType, 'Daal')
  assert.equal(sent.headers['x-goog-api-key'], 'secret-key')
  assert.equal(JSON.parse(sent.body).input[1].data, JPEG)
})

test('Vercel: fails clearly', async () => {
  assert.deepEqual((await call(post(JSON.stringify({ image: JPEG })), {})).body, { error: 'no_key' })
  assert.equal((await call(post('{'), { key: 'secret-key' })).status, 400)
  assert.equal((await call(new Request(URL, { method: 'POST', headers: { 'Content-Type': 'application/json' } }), { key: 'secret-key' })).status, 400)
  assert.equal((await call(post(JSON.stringify({ image: 'a'.repeat(4_200_000) })), { key: 'secret-key' })).status, 413)
})

test('Vercel: is allowed to run longer than the browser waits', () => assert.ok(config.maxDuration > 25))
