import { test } from 'node:test'
import assert from 'node:assert/strict'
import { demoPaymentsAllowed } from '../app/lib/payments.ts'

test('a deployed build never hands out pretend payments', () => {
  const before = process.env.NODE_ENV
  Object.assign(process.env, { NODE_ENV: 'production' })
  assert.equal(demoPaymentsAllowed(), false)
  Object.assign(process.env, { NODE_ENV: 'development' })
  assert.equal(demoPaymentsAllowed(), true)
  Object.assign(process.env, { NODE_ENV: before })
})
