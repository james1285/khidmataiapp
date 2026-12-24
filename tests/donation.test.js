import test from 'node:test'
import assert from 'node:assert/strict'
import { AREAS, HUBS, COMPOST_SITES, DONOR_TYPES, HOUR, createDonation, donorPlace, enrich, mealsByDonor, safeHoursOf, safetyOf, toggleFood } from '../src/data.js'
import { COOKED, TEXT, foodNames } from '../src/text.js'
import { PAGES } from '../src/pagesText.js'

const now = Date.UTC(2026, 11, 25, 12)
const home = { donorType: 'Home', name: '', areaId: 'johar', address: 'Near the park', phone: '' }
const form = { ...home, foodType: 'Biryani', servings: 5, tags: [], art: 'biryani', photo: null, preppedAt: now - HOUR, storage: 'room', spoiled: false }

test('a home donation from any area gets a hub and an OTP', () => {
  for (const area of AREAS) {
    const d = createDonation({ ...form, areaId: area.id }, [], now)
    const e = enrich(d, now, [d])
    assert.match(d.otp, /^\d{4}$/)
    assert.ok(HUBS.includes(e.hub))
    assert.ok(e.km > 0 && e.km < 40, `${area.name}: ${e.km} km`)
    assert.ok(COMPOST_SITES.includes(enrich(d, now + 9 * HOUR, [d]).hub))
  }
})

test('a home donor name never reaches the dashboard', () => {
  const venue = donorPlace({ ...home, name: 'Private Person' })
  const rows = mealsByDonor([{ venue, meals: 5, compost: false }, { venue: donorPlace({ ...home, areaId: 'saddar' }), meals: 7, compost: false }])
  assert.ok(!JSON.stringify(rows).includes('Private Person'))
  assert.equal(rows.find((r) => r.venue.name === 'Home donors').meals, 12)
})

test('a returning business is counted under the same donor', () => {
  const venue = donorPlace({ donorType: 'Banquet Hall', name: ' Noor Mahal Banquet ', areaId: 'north-nazimabad' })
  assert.equal(venue.id, 'noor')
})

test('older food is never treated as safer', () => {
  const route = (hours, storage) => safetyOf(safeHoursOf({ preppedAt: now - hours * HOUR, storage, spoiled: false }, now)).route
  assert.equal(route(1, 'room'), 'HUMAN_WELFARE')
  assert.equal(route(4, 'room'), 'ANIMAL_FEED_COMPOST')
  assert.equal(route(24, 'fridge'), 'ANIMAL_FEED_COMPOST')
  assert.deepEqual([...COOKED], [...COOKED].sort((a, b) => a - b))
})

test('several foods can be chosen and removed', () => {
  const two = toggleFood(toggleFood('', 'Biryani'), 'Daal')
  assert.equal(two, 'Biryani, Daal')
  assert.equal(toggleFood(two, 'Biryani'), 'Daal')
  assert.equal(toggleFood('Haleem, ', 'Daal'), 'Haleem, Daal')
  assert.equal(foodNames(TEXT.ur, 'Biryani, Haleem'), 'بریانی، Haleem')
})

test('Urdu has every text that English has', () => {
  const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? keys(v, `${p}${k}.`) : [`${p}${k}:${typeof v}`])).sort()
  assert.deepEqual(keys(TEXT.ur), keys(TEXT.en))
  assert.deepEqual(keys(PAGES.ur), keys(PAGES.en))
  for (const t of [TEXT.en, TEXT.ur]) {
    for (const type of DONOR_TYPES) assert.ok(t.types[type])
    for (const h of COOKED) assert.ok(t.cooked[h])
  }
})
