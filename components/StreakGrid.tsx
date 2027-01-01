import '@/components/streak-grid.css'
import type { Day } from '@/app/lib/studyDays'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const month = (day: Day) => Number(day.key.slice(5, 7)) - 1

/** Study days as a contribution graph, in flame orange. */
export function StreakGrid({ weeks }: { weeks: Day[][] }) {
  const studied = weeks.flat().filter((d) => d.count > 0).length
  return (
    <div className="td-grid-days" role="img" aria-label={`${studied} days studied in the last ${weeks.length} weeks`}>
      {weeks.map((week, i) => (
        <div key={week[0].key} className="td-col">
          {/* Name a month over the column where it starts. */}
          <span>{i > 0 && month(week[0]) !== month(weeks[i - 1][0]) ? MONTHS[month(week[0])] : ''}</span>
          {week.map((d) => (
            <i key={d.key} data-level={d.level} data-today={d.isToday || undefined} data-future={d.future || undefined} />
          ))}
        </div>
      ))}
    </div>
  )
}
