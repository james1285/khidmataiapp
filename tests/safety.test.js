import test from 'node:test'
import assert from 'node:assert/strict'
import { HOUR, SAMPLES, VOICE, priorityOf, roadKm, pickHub, safeHoursOf, safetyOf, venueById, createDonation, seedDonations, enrich } from '../src/data.js'

const now = Date.UTC(2026, 11, 24, 18)
const food = (hoursAgo, storage = 'room', extra = {}) => ({ preppedAt: now - hoursAgo * HOUR, storage, spoiled: false, ...extra })
const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} is not ${b}`)

test('storage sets the safe window', () => {
  near(safeHoursOf(food(2.6), now), 1.4)
  near(safeHoursOf(food(2.6, 'hot'), now), 3.4)
  near(safeHoursOf(food(2.6, 'fridge'), now), 21.4)
  assert.equal(safeHoursOf(food(9), now), 0)
})

test('unknown cooking time or spoilage means zero safe hours', () => {
  assert.equal(safeHoursOf(food(0, 'room', { preppedAt: null }), now), 0)
  assert.equal(safeHoursOf(food(0, 'fridge', { spoiled: true }), now), 0)
})

test('food at half an hour or less never goes to people', () => {
  assert.equal(safetyOf(0.5).route, 'ANIMAL_FEED_COMPOST')
  assert.equal(safetyOf(0.51).route, 'HUMAN_WELFARE')
})

test('a cooking time in the future cannot add safe hours', () => near(safeHoursOf(food(-3), now), 4))

test('the wedding biryani sample scores 84', () => {
  const s = SAMPLES[0], venue = venueById(s.venueId)
  const hours = safeHoursOf(food(s.preppedHoursAgo, s.storage), now)
  const hub = pickHub(venue, s.servings, seedDonations(now))
  assert.equal(priorityOf({ hours, servings: s.servings, km: roadKm(venue, hub) }).score, 84)
})

test('every sample is still safe for people when loaded', () => {
  for (const s of [...SAMPLES, VOICE.fill]) assert.equal(safetyOf(safeHoursOf(food(s.preppedHoursAgo, s.storage), now)).route, 'HUMAN_WELFARE')
})

test('a donation that expires while waiting is rerouted', () => {
  const form = { ...food(3), donorType: 'Home', name: '', areaId: 'saddar', address: 'x', phone: '', foodType: 'Rice', servings: 20, tags: [], art: 'biryani', photo: null }
  const d = createDonation(form, [], now)
  assert.equal(enrich(d, now, [d]).compost, false)
  assert.equal(enrich(d, now + 0.6 * HOUR, [d]).compost, true)
})
