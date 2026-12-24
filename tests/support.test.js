import test from 'node:test'
import assert from 'node:assert/strict'
import { SUPPORT_PHONE, supportLinks } from '../src/support.js'

test('a Pakistani mobile number works however it is written', () => {
  const links = { call: 'tel:+923001234567', whatsapp: 'https://wa.me/923001234567' }
  for (const phone of ['0300 1234567', '0300-1234567', '+92 300 1234567', '00923001234567']) assert.deepEqual(supportLinks(phone), links)
})

test('a missing or wrong number gives no links', () => {
  for (const phone of ['', '12345', '0300 12345']) assert.equal(supportLinks(phone), null)
})

test('the support number is either empty or usable', () => {
  assert.ok(SUPPORT_PHONE === '' || supportLinks(SUPPORT_PHONE))
})
