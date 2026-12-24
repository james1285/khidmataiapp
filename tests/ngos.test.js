import test from 'node:test'
import assert from 'node:assert/strict'
import { AREAS, HUBS, SEND_METHODS, areaNear, createDonation, rankHubs, donorPlace, mapLink, nearbyNgos, pickHub, telLink } from '../src/data.js'
import { PAGES } from '../src/pagesText.js'

const area = (id) => AREAS.find((a) => a.id === id)

test('every NGO can be called and found', () => {
  assert.equal(new Set(HUBS.map((h) => h.id)).size, HUBS.length)
  for (const h of HUBS) {
    assert.match(telLink(h.phone), /^tel:021\d{8,9}$/, h.id)
    assert.ok(h.name && h.address && h.area)
    assert.ok(areaNear(h), `${h.id} is not in Karachi`)
    assert.ok(mapLink(h).startsWith('https://www.google.com/maps/search/?api=1&query='))
  }
})

test('NGOs are listed nearest first', () => {
  const order = (id) => nearbyNgos(area(id)).map((x) => x.site.id)
  assert.equal(order('johar')[0], 'jdc-johar')
  assert.equal(order('lyari')[0], 'edhi-head')
  const kms = nearbyNgos(area('malir')).map((x) => x.km)
  assert.deepEqual(kms, [...kms].sort((a, b) => a - b))
  assert.ok(nearbyNgos(null).every((x) => x.km === null))
})

test('a position gives the right area, and none outside Karachi', () => {
  assert.equal(areaNear({ lat: 24.9135, lng: 67.1275 }).id, 'johar')
  assert.equal(areaNear({ lat: 31.5204, lng: 74.3587 }), null)
  assert.equal(areaNear({ lat: 25.396, lng: 68.3578 }), null)
})

test('a shared position is used instead of the centre of the area', () => {
  const form = { donorType: 'Home', name: '', areaId: 'pechs' }
  const spot = { lat: 24.8716, lng: 67.0785 }
  assert.deepEqual([donorPlace({ ...form, spot }).lat, donorPlace({ ...form, spot: null }).lat], [24.8716, 24.868])
  assert.equal(pickHub(donorPlace({ ...form, spot }), 10, []).id, 'saylani-tipu')
})

test('a full NGO is skipped for the next nearest', () => {
  const from = area('johar')
  const full = [{ id: 'x', hubId: 'jdc-johar', servings: 300 }]
  assert.notEqual(pickHub(from, 10, full).id, 'jdc-johar')
  const ranked = rankHubs(from, 10, full)
  assert.equal(ranked.length, HUBS.length)
  assert.deepEqual([ranked.at(-1).site.id, ranked.at(-1).fits], ['jdc-johar', false])
})

test('the NGO the donor chose is kept, else the nearest one is used', () => {
  const now = Date.UTC(2026, 11, 25)
  const form = { donorType: 'Home', name: '', areaId: 'johar', address: 'x', phone: '', foodType: 'Daal', servings: 5, tags: [], preppedAt: now, storage: 'room' }
  assert.equal(createDonation({ ...form, hubId: 'edhi-head' }, [], now).hubId, 'edhi-head')
  assert.equal(createDonation({ ...form, hubId: null }, [], now).hubId, 'jdc-johar')
})

test('every way to send food is explained, and ride apps open safe links', () => {
  assert.deepEqual(SEND_METHODS.map((m) => m.id), ['bykea', 'indrive', 'yango', 'ngo', 'self'])
  for (const { id, url } of SEND_METHODS) {
    if (url) assert.equal(new URL(url).protocol, 'https:')
    for (const p of [PAGES.en, PAGES.ur]) assert.equal(p.send.methods[id].length, 3)
  }
})
