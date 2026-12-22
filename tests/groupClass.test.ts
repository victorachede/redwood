import { test } from 'node:test'
import assert from 'node:assert/strict'
import { classReducer, freshClass, questionCount, type Action, type ClassState } from '../app/lib/groupClass.ts'

const plan = { lines: 2, questions: 7, answers: ['A', 'B', 'C', 'D', 'A', 'B', 'C'] }
const run = (actions: Action[], from: ClassState = freshClass) => actions.reduce((s, a) => classReducer(s, a, plan), from)
const two: Action = { type: 'roster', students: [{ id: 'a', name: 'Ada', device: 'd1' }, { id: 'b', name: 'Bola', device: 'd2' }] }

test('will not start an empty class', () => {
  assert.equal(run([{ type: 'start' }]).phase, 'lobby')
})

test('teaches, then asks each student in turn and only takes their answer', () => {
  let s = run([two, { type: 'start' }, { type: 'next' }, { type: 'next' }])
  assert.equal(s.phase, 'ask')
  assert.equal(s.turnId, 'a')
  assert.equal(run([{ type: 'answer', device: 'd2', letter: 'A' }], s).phase, 'ask')
  s = run([{ type: 'answer', device: 'd1', letter: 'A' }], s)
  assert.equal(s.students[0].score, 1)
  s = run([{ type: 'next' }], s)
  assert.equal(s.turnId, 'b')
})

test('keeps scores when someone joins, and moves on when the asked student leaves', () => {
  let s = run([two, { type: 'start' }, { type: 'next' }, { type: 'next' }, { type: 'answer', device: 'd1', letter: 'A' }])
  s = run([{ type: 'roster', students: [{ id: 'a', name: 'Ada', device: 'd1' }, { id: 'c', name: 'Chi', device: 'd3' }] }, { type: 'next' }], s)
  assert.equal(s.students[0].score, 1)
  assert.equal(s.turnId, 'c')
  s = run([{ type: 'roster', students: [{ id: 'a', name: 'Ada', device: 'd1' }] }], s)
  assert.equal(s.turnId, 'a')
})

test('ends with a recap, and the question count follows the group', () => {
  assert.equal(questionCount(1, 7), 5)
  assert.equal(questionCount(3, 7), 6)
  assert.equal(questionCount(9, 7), 7)
  let s = run([two, { type: 'start' }, { type: 'next' }, { type: 'next' }])
  for (let i = 0; i < 5; i++) s = run([{ type: 'next' }], s)
  assert.equal(s.phase, 'recap')
})
