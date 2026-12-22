'use client'

import { useState } from 'react'
import { classCalendarFile, saveNextClass, type NextClass } from '@/app/lib/classSchedule'

/** "When would you like our next class?" The student picks; nothing is suggested. */
export function NextClassPicker({ subjectId, subjectName, teacherName }: { subjectId: string; subjectName: string; teacherName: string }) {
  const [value, setValue] = useState('')
  const [booked, setBooked] = useState<NextClass | null>(null)
  const [past, setPast] = useState(false)

  function book() {
    const at = new Date(value).getTime()
    if (!at || at < Date.now()) {
      setPast(true)
      return
    }
    const c = { subjectId, teacherName, at }
    saveNextClass(c)
    setBooked(c)
    setPast(false)
  }

  return (
    <div className="vc-book">
      <p className="text-[14px] font-semibold text-ink">When would you like the next class?</p>
      <div>
        <input type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} aria-label="Date and time of the next class" />
        <button type="button" onClick={book} disabled={!value} className="vc-send press">Set</button>
      </div>
      {past && <p className="mt-2 text-[12.5px] text-wrong">Pick a time that is still ahead.</p>}
      {booked && (
        <p className="mt-2 text-[12.5px] text-ink">
          Set. It is on your Today page.{' '}
          <a
            className="font-semibold text-primary"
            href={`data:text/calendar;charset=utf-8,${encodeURIComponent(classCalendarFile(booked, subjectName))}`}
            download="ewin-class.ics"
          >
            Add to my calendar
          </a>
        </p>
      )}
    </div>
  )
}
