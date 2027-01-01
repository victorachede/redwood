'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { useCharacterVoice } from '@/components/cast/useCharacterVoice'
import { StreakPop } from '@/components/StreakPop'
import { teacherFor } from '@/app/lib/cast'
import { LESSONS, type Lesson } from '@/app/lib/lessons'
import { touchStreak } from '@/app/lib/progress'
import { SUBJECTS } from '@/app/lib/subjects'
import { SubjectDrawing } from '@/components/SubjectDrawing'
import { Headphones } from '@/components/ListenArt'
import { Squiggle } from '@/components/Wave'
import { Ink } from '@/components/Ink'
import { Cassette } from '@/components/Cassette'
import '@/components/listen.css'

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
    <main className="ls">
      {done && <StreakPop />}
      <div className="ls-in">
        <h1>
          Just <em>listen.</em>
        </h1>

        {lesson && teacher ? (
          <section className="ls-player" aria-label={lesson.title}>
            <Cassette on={playing && talking} />
            <h2>
              {teacher.name} · {lesson.title}
            </h2>

            {/* Like song words: the line before, the line now, the line next. */}
            <div className="ls-lyrics" aria-live="polite">
              {[line - 1, line, line + 1].map((i) =>
                lesson.lines[i] ? (
                  <button key={i} type="button" className={i === line ? 'ls-now' : 'ls-off'} onClick={() => { setPlaying(true); setDone(false); read(lesson, i, speed) }}>
                    {lesson.lines[i]}
                  </button>
                ) : null,
              )}
            </div>
            <Squiggle on={playing && talking} wide />
            <p className="ls-count">
              {line + 1} of {lesson.lines.length}
            </p>

            <div className="ls-controls">
              <button
                type="button"
                className="ls-side press"
                onClick={() => {
                  const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]
                  setSpeed(next)
                  if (playing) read(lesson, line, next)
                }}
              >
                {speed}×
              </button>
              <button type="button" onClick={toggle} className="ls-main press" aria-label={playing ? 'Pause' : done ? 'Play again' : 'Play'}>
                <Ink name={playing ? 'pause' : 'play'} size={38} />
              </button>
              <button type="button" className="ls-side press" onClick={() => { stop(); setPlaying(false); setLesson(null) }}>
                All
              </button>
            </div>
          </section>
        ) : (
          <>
            <Headphones />
            <ul className="ls-list">
              {LESSONS.map((l) => {
                const n = SUBJECTS.findIndex((s) => s.id === l.subjectId)
                return (
                  <li key={l.subjectId}>
                    <button type="button" onClick={() => open(l)} className="press">
                      <SubjectDrawing n={n} className="ls-pic" />
                      <span>
                        <b>{l.title}</b>
                        <small>{SUBJECTS[n].name}</small>
                      </span>
                      <i>
                        <Ink name="play" size={24} />
                      </i>
                    </button>
                  </li>
                )
              })}
            </ul>
          </>
        )}
        <p className="ls-foot">Read by your phone’s own voice. Keep the screen on while you listen.</p>
      </div>
    </main>
  )
}
