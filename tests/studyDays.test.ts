import { test } from 'node:test'
import assert from 'node:assert/strict'
import { heatmap, studiedDays } from '../app/lib/studyDays.ts'

test('only days that can be proved are filled in', () => {
  const days = studiedDays({ '2026-12-20': 5 }, [Date.parse('2026-12-28T10:00:00Z')], { count: 3, last: '2027-01-01' })
  assert.deepEqual(days, { '2026-12-28': 1, '2027-01-01': 1, '2026-12-31': 1, '2026-12-30': 1, '2026-12-20': 5 })
})

test('weeks run Monday to Sunday and end with this one', () => {
  const grid = heatmap({ '2027-01-01': 2, '2026-12-28': 4 }, '2027-01-01', 3)
  assert.equal(grid.length, 3)
  assert.equal(grid[0][0].key, '2026-12-14')
  assert.equal(grid[2][0].level, 3)
  assert.deepEqual([grid[2][4].isToday, grid[2][4].level], [true, 2])
  assert.deepEqual(grid[2].slice(5).map((d) => d.future), [true, true])
})
