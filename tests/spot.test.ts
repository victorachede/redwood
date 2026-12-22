import { test } from 'node:test'
import assert from 'node:assert/strict'
import { SPOTS } from '../app/lib/spot.ts'
import { kemiLine } from '../app/lib/kemi.ts'

test('every mistake points at a real line, and ids are unique', () => {
  for (const s of SPOTS) assert.ok(s.wrong >= 0 && s.wrong < s.steps.length, s.id)
  assert.equal(new Set(SPOTS.map((s) => s.id)).size, SPOTS.length)
})

test('Kemi tells apart a new, safe, at-risk and lapsed flame', () => {
  const today = '2026-12-22'
  assert.match(kemiLine({ count: 3, last: today, today, hasStudied: true }), /3 days running/)
  assert.match(kemiLine({ count: 3, last: '2026-12-21', today, hasStudied: true }), /goes out at midnight/)
  assert.match(kemiLine({ count: 0, last: null, today, hasStudied: true }), /Missed a day/)
  assert.match(kemiLine({ count: 0, last: null, today, hasStudied: false }), /Ten minutes/)
})
