import { test } from 'node:test'
import assert from 'node:assert/strict'
import { openUpTo, passMark, testFor } from '../app/lib/topicGate.ts'
import type { PastQuestion } from '../app/lib/questions.ts'

const topics = ['a', 'b', 'c', 'd']
const none = new Set<string>()

test('only the first topic is open to a new student', () => {
  assert.equal(openUpTo(topics, none, none, 0), 0)
})

test('a solid topic opens the next one, and never past the end', () => {
  assert.equal(openUpTo(topics, new Set(['a']), none, 0), 1)
  assert.equal(openUpTo(topics, new Set(['d']), none, 0), 3)
})

test('topics already begun or passed stay open', () => {
  assert.equal(openUpTo(topics, none, new Set(['c']), 0), 2)
  assert.equal(openUpTo(topics, none, none, 3), 3)
})

test('the jump test covers every skipped topic and needs 4 in 5', () => {
  const bank = topics.map((topic) => ({ id: topic, topic }) as PastQuestion)
  assert.deepEqual(testFor(topics, 2, bank).map((q) => q.id), ['a', 'b'])
  assert.equal(passMark(5), 4)
  assert.equal(passMark(1), 1)
})
