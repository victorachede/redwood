import { test } from 'node:test'
import assert from 'node:assert/strict'
import { leagueFor, nextLeague } from '../app/lib/leagues.ts'

test('a league starts exactly at its threshold', () => {
  assert.equal(leagueFor(0).id, 'bronze')
  assert.equal(leagueFor(29).id, 'bronze')
  assert.equal(leagueFor(30).id, 'silver')
  assert.equal(leagueFor(150).id, 'diamond')
})

test('says how far the next league is, and nothing past the top', () => {
  assert.equal(nextLeague(25)?.needed, 5)
  assert.equal(nextLeague(200), null)
})
