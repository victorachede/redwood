'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { AppHeader } from '@/components/ui/AppHeader'
import { Portrait } from '@/components/cast/Portrait'
import { useCharacterVoice } from '@/components/cast/useCharacterVoice'
import { StreakPop } from '@/components/StreakPop'
import { teacherFor } from '@/app/lib/cast'
import { getSubject } from '@/app/lib/subjects'
import { LESSONS, type Lesson } from '@/app/lib/lessons'
import { touchStreak } from '@/app/lib/progress'
import { SUBJECTS } from '@/app/lib/subjects'
import { TINTS } from '@/components/Poster'
import { SubjectDrawing } from '@/components/SubjectDrawing'
import { Art } from '@/components/Drawings'

const SPEEDS = [0.8, 1, 1.25]

/** Audio lessons: the teacher reads, the line being read is lit. */
export default function ListenPage() {
  const [lesson, setLesson] = useState<Lesson | null>(null)
  const [line, setLine] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [done, setDone] = useState(false)
  const { say, stop, talking } = useCharacterVoice()
  const spoke = useRef(false)
  const teacher = lesson ? teacherFor(lesson.subjectId) : null

  const read = useCallback(
    (l: Lesson, i: number, rate: number) => {
      const t = teacherFor(l.subjectId)
      spoke.current = false
      setLine(i)
      say({ ...t, voice: { ...t.voice, rate: t.voice.rate * rate } }, l.lines[i])
    },
    [say],
  )

  // Move on when a line finishes.
  useEffect(() => {
    if (talking) {
      spoke.current = true
      return
    }
    if (!spoke.current || !playing || !lesson) return
    const t = setTimeout(() => {
      if (line + 1 < lesson.lines.length) read(lesson, line + 1, speed)
      else {
        spoke.current = false
        setPlaying(false)
        setDone(true)
        touchStreak()
      }
    }, 500)
    return () => clearTimeout(t)
  }, [talking, playing, lesson, line, speed, read])

  function open(l: Lesson) {
    stop()
    setLesson(l)
    setDone(false)
    setPlaying(true)
    read(l, 0, speed)
  }

  function toggle() {
    if (!lesson) return
    if (playing) {
      stop()
      spoke.current = false
      setPlaying(false)
    } else {
      setPlaying(true)
      setDone(false)
      read(lesson, done ? 0 : line, speed)
    }
  }

  return (
    <main className="min-h-dvh bg-paper text-ink">
      <AppHeader title="Listen" back="/dashboard" />
      {done && <StreakPop />}
      <div className="mx-auto max-w-2xl px-4 pb-10 pt-5">
        {lesson && teacher && (
          <section className="sticker class-board mb-6" style={{ '--sticker': getSubject(lesson.subjectId)?.accent, background: teacher.bg } as React.CSSProperties}>
            <Portrait character={teacher} talking={talking} className="class-teacher" />
            <p className="class-teacher-name">{lesson.title}</p>
            <ol className="listen-lines">
              {lesson.lines.map((text, i) => (
                <li key={text}>
                  <button type="button" data-on={i === line} onClick={() => { setPlaying(true); setDone(false); read(lesson, i, speed) }}>
                    {text}
                  </button>
                </li>
              ))}
            </ol>
            <div className="listen-bar">
              <button type="button" onClick={toggle} className="class-go press">{playing ? 'Pause' : done ? 'Play again' : 'Play'}</button>
              <button
                type="button"
                className="class-second press"
                onClick={() => {
                  const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]
                  setSpeed(next)
                  if (playing) read(lesson, line, next)
                }}
              >
                {speed}× speed
              </button>
            </div>
          </section>
        )}

        {!lesson && <div className="po-blob mb-5" style={{ background: '#ffefc0' }}><Art name="radio" /></div>}
        <ul className="po-tiles">
          {LESSONS.map((l) => {
            const n = SUBJECTS.findIndex((s) => s.id === l.subjectId)
            return (
              <li key={l.subjectId} className="flex">
                <button type="button" onClick={() => open(l)} className="po-tile press" style={{ background: TINTS[n] }}>
                  <SubjectDrawing n={n} className="po-art" />
                  <b>{l.title}</b>
                  <span>{SUBJECTS[n].name}</span>
                </button>
              </li>
            )
          })}
        </ul>
        <p className="mt-5 text-[12.5px] leading-relaxed text-ink-faint">Read by your phone’s own voice. Keep the screen on while you listen.</p>
      </div>
    </main>
  )
}
