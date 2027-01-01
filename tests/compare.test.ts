import { test } from 'node:test'
import assert from 'node:assert/strict'
import { accuracy, bySubject, lagosToday, lastDays, running, type CompareRow } from '../app/lib/compare.ts'

const row = (day: string, subjectId: string, theirs: boolean, correct: number, total: number): CompareRow => ({ day, subjectId, theirs, correct, total })
const rows = [
  row('2027-01-01', 'mathematics', false, 3, 5),
  row('2027-01-02', 'mathematics', true, 4, 5),
  row('2027-01-02', 'physics', false, 2, 5),
]

test('the days run oldest to today, across a year end', () => {
  assert.deepEqual(lastDays('2027-01-01', 3), ['2026-12-30', '2026-12-31', '2027-01-01'])
})

test('a day is counted by the Lagos clock', () => {
  assert.equal(lagosToday(new Date('2026-12-31T23:30:00Z')), '2027-01-01')
})

test('XP builds up day by day for each student', () => {
  const days = lastDays('2027-01-02', 2)
  assert.deepEqual(running(rows, days, false), [30, 50])
  assert.deepEqual(running(rows, days, true), [0, 40])
})

test('subjects and accuracy are split by student', () => {
  assert.deepEqual(bySubject(rows)[0], { subjectId: 'mathematics', mine: 30, theirs: 40 })
  assert.equal(accuracy(rows, false), 50)
  assert.equal(accuracy([], true), null)
})
