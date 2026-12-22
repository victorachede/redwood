/** Weekly leagues, earned on questions answered correctly since Monday. */
export const LEAGUES = [
  { id: 'bronze', name: 'Bronze', min: 0, colour: '#e9a06b', tint: '#f6d3bb' },
  { id: 'silver', name: 'Silver', min: 30, colour: '#b9c4cf', tint: '#dbe3ea' },
  { id: 'gold', name: 'Gold', min: 80, colour: '#f2c14e', tint: '#f8e2a8' },
  { id: 'diamond', name: 'Diamond', min: 150, colour: '#7cc7e8', tint: '#c6e8f6' },
] as const

export type League = (typeof LEAGUES)[number]

export function leagueFor(correct: number): League {
  return [...LEAGUES].reverse().find((l) => correct >= l.min) ?? LEAGUES[0]
}

export function nextLeague(correct: number): { league: League; needed: number } | null {
  const league = LEAGUES.find((l) => l.min > correct)
  return league ? { league, needed: league.min - correct } : null
}
