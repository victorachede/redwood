import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calculate } from '../app/lib/calc.ts'

test('does multiplication and division before adding', () => {
  assert.equal(calculate('2+3×4'), 14)
  assert.equal(calculate('10−8÷4'), 8)
})

test('handles roots, percent, decimals and a leading minus', () => {
  assert.equal(calculate('√81+1'), 10)
  assert.equal(calculate('200×15%'), 30)
  assert.equal(calculate('0.1+0.2'), 0.3)
  assert.equal(calculate('−5+2'), -3)
})

test('refuses what is not a finished sum', () => {
  assert.equal(calculate('2+'), null)
  assert.equal(calculate('5÷0'), null)
  assert.equal(calculate('alert(1)'), null)
  assert.equal(calculate(''), null)
})
