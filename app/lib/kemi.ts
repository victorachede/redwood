/**
 * What Coach Kemi says about your flame. Written lines, chosen from the streak
 * itself: no guilt, and no number that isn't real.
 */
export function kemiLine(input: { count: number; last: string | null; today: string; hasStudied: boolean }): string {
  const { count, last, today, hasStudied } = input
  if (count > 0 && last === today) {
    return count === 1
      ? 'Day one is done. Come back tomorrow and it becomes a streak.'
      : `${count} days running. Keep the chain going.`
  }
  if (count > 0) return `Your ${count}-day flame goes out at midnight. One topic keeps it alive.`
  if (hasStudied) return 'Missed a day? Fine. We go again today.'
  return 'Ten minutes today. That is all I am asking.'
}
