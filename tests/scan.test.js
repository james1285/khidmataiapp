import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { scanHandler, cleanResult } from '../server/scan.js'

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3, 4]).toString('base64')
const GOOD = {
  is_food: true, food_type: 'Chicken Biryani', servings: 120, servings_low: 90, servings_high: 150,
  tags: ['Mild Spice'], spoilage: false,
}
const reply = (body, status = 200) => async () => new Response(JSON.stringify(body), { status })
const answer = (result) => ({ steps: [{ type: 'thought' }, { type: 'model_output', content: [{ type: 'text', text: JSON.stringify(result) }] }] })

// Runs the real handler on a real port, with Gemini replaced by `fetchImpl`.
async function call({ key = 'secret-key', fetchImpl = reply(answer(GOOD)), timeoutMs, staggerMs, ...init } = {}) {
  const server = createServer(scanHandler({ key, fetchImpl, timeoutMs, staggerMs }))
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  try {
    const res = await fetch(`http://127.0.0.1:${server.address().port}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: init.method === 'GET' ? undefined : JSON.stringify({ image: JPEG }), ...init,
    })
    const text = await res.text()
    assert.ok(!text.includes('secret-key'), 'key must never reach the browser')
    return { status: res.status, body: JSON.parse(text) }
  } finally {
    server.closeAllConnections()
    server.close()
  }
}

test('returns a clean result and sends Gemini the right request', async () => {
  let sent
  const { status, body } = await call({ fetchImpl: async (url, init) => { sent = { url, ...init }; return reply(answer(GOOD))() } })
  assert.equal(status, 200)
  assert.deepEqual(body, {
    isFood: true, foodType: 'Chicken Biryani', servings: 120, servingsLow: 90, servingsHigh: 150,
    tags: ['Mild Spice'], spoilage: false,
  })
  assert.equal(sent.headers['x-goog-api-key'], 'secret-key')
  assert.ok(!sent.url.includes('secret-key'))
  const request = JSON.parse(sent.body)
  assert.equal(request.store, false)
  assert.equal(request.input[1].data, JPEG)
})

test('GET reports whether AI is connected', async () => {
  assert.deepEqual((await call({ method: 'GET', headers: {} })).body, { live: true })
  assert.deepEqual((await call({ method: 'GET', headers: {}, key: '' })).body, { live: false })
})

const failures = [
  ['no key', { key: '' }, 503, 'no_key'],
  ['not JSON type', { headers: { 'Content-Type': 'text/plain' } }, 415, 'bad_type'],
  ['broken JSON', { body: '{' }, 400, 'bad_image'],
  ['null body', { body: 'null' }, 400, 'bad_image'],
  ['not a JPEG', { body: JSON.stringify({ image: 'aGVsbG8=' }) }, 400, 'bad_image'],
  ['too large', { body: JSON.stringify({ image: 'a'.repeat(4_200_000) }) }, 413, 'too_large'],
  ['wrong method', { method: 'PUT' }, 405, 'bad_method'],
  ['refused key', { fetchImpl: reply({ error: { message: 'API key not valid' } }, 400) }, 502, 'bad_key'],
  ['quota', { fetchImpl: reply({}, 429) }, 429, 'quota'],
  ['Gemini down', { fetchImpl: reply({}, 500) }, 502, 'ai_failed'],
  ['no internet', { fetchImpl: async () => { throw new TypeError('fetch failed') } }, 502, 'ai_failed'],
  ['unusable answer', { fetchImpl: reply({ steps: [] }) }, 502, 'ai_failed'],
  ['timeout', { timeoutMs: 30, fetchImpl: (_, { signal }) => new Promise((_, no) => {
    const alive = setTimeout(() => {}, 5000)
    signal.addEventListener('abort', () => { clearTimeout(alive); no(signal.reason) })
  }) }, 504, 'timeout'],
]
for (const [name, options, status, error] of failures) {
  test(`fails clearly: ${name}`, async () => assert.deepEqual(await call(options), { status, body: { error } }))
}

for (const status of [503, 429]) {
  test(`a backup model answers when the main one returns ${status}`, async () => {
    const models = []
    const r = await call({ fetchImpl: async (_, init) => {
      models.push(JSON.parse(init.body).model)
      return models.length === 1 ? reply({}, status)() : reply(answer(GOOD))()
    } })
    assert.equal(r.status, 200)
    assert.deepEqual(models, ['gemini-flash-lite-latest', 'gemini-3.5-flash-lite'])
  })
}

test('a slow model does not hold up the scan, and is cancelled', async () => {
  let calls = 0, cancelled = false
  const r = await call({ staggerMs: 20, fetchImpl: (_, { signal }) => {
    if (++calls > 1) return reply(answer(GOOD))()
    return new Promise((_, no) => {
      const alive = setTimeout(() => {}, 5000)
      signal.addEventListener('abort', () => { cancelled = true; clearTimeout(alive); no(signal.reason) })
    })
  } })
  assert.equal(r.status, 200)
  assert.equal(calls, 2)
  assert.ok(cancelled)
})

test('a quick answer uses only one request', async () => {
  let calls = 0
  await call({ staggerMs: 20, fetchImpl: async () => { calls++; return reply(answer(GOOD))() } })
  await new Promise((r) => setTimeout(r, 60))
  assert.equal(calls, 1)
})

test('a refused key is not tried twice', async () => {
  let calls = 0
  await call({ fetchImpl: async () => { calls++; return reply({}, 403)() } })
  assert.equal(calls, 1)
})

test('AI can never claim Halal, invent tags or give extreme servings', () => {
  const r = cleanResult({ ...GOOD, tags: ['Halal', 'Organic', 'Vegetarian', 'Vegetarian'], servings: 99999, servings_low: -5, servings_high: 1e9, food_type: 'x'.repeat(500) })
  assert.deepEqual(r.tags, ['Vegetarian'])
  assert.deepEqual([r.servingsLow, r.servings, r.servingsHigh], [1, 2000, 2000])
  assert.equal(r.foodType.length, 60)
})

test('a photo without food fills in nothing', () => {
  assert.deepEqual(cleanResult({ ...GOOD, is_food: false }), { isFood: false })
})

test('answers missing key facts are rejected', () => {
  for (const bad of [null, {}, { ...GOOD, servings: 'many' }, { ...GOOD, food_type: '' }, { ...GOOD, spoilage: undefined }])
    assert.throws(() => cleanResult(bad))
})
