/** The next class a student booked, kept on the device. */

export type NextClass = { subjectId: string; teacherName: string; at: number }

const KEY = 'ewin-next-class-v1'
const LASTS_MS = 30 * 60 * 1000

export function loadNextClass(now = Date.now()): NextClass | null {
  try {
    const c = JSON.parse(localStorage.getItem(KEY) || 'null') as NextClass | null
    return c && c.at + LASTS_MS > now ? c : null
  } catch {
    return null
  }
}

export function saveNextClass(c: NextClass) {
  localStorage.setItem(KEY, JSON.stringify(c))
}

/** A calendar file, so the phone's own calendar does the reminding. */
export function classCalendarFile(c: NextClass, subjectName: string): string {
  const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, '')
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EWIN//Class//EN',
    'BEGIN:VEVENT',
    `UID:${c.at}-${c.subjectId}@ewin.academy`,
    `DTSTAMP:${stamp(Date.now())}`,
    `DTSTART:${stamp(c.at)}`,
    `DTEND:${stamp(c.at + LASTS_MS)}`,
    `SUMMARY:${subjectName} class with ${c.teacherName}`,
    `URL:https://ewin.academy/call/${c.subjectId}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT10M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Class starts in 10 minutes',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
}
