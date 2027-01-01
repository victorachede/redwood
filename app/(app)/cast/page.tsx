'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Check, Phone } from '@/components/icons'
import { Portrait } from '@/components/cast/Portrait'
import { useCharacterVoice } from '@/components/cast/useCharacterVoice'
import {
  CAST,
  MOMENTS,
  chooseTeacher,
  teacherFor,
  type CastGroup,
  type Character,
  type Moment,
} from '@/app/lib/cast'
import { getSubject } from '@/app/lib/subjects'
import '@/components/screens.css'
import { Ink } from '@/components/Ink'
import '@/components/pick.css'
import '@/components/last.css'

/**
 * Meet the cast, and pick who teaches you.
 *
 * Opened from Me, or from the start of a voice call with ?subject=<id>, in
 * which case choosing a teacher sets who takes that subject's calls and the
 * page offers a way straight back to the call.
 */

const FILTERS: { id: CastGroup; label: string }[] = [
  { id: 'teacher', label: 'Teachers' },
  { id: 'coach', label: 'Coaches' },
  { id: 'mate', label: 'Classmates' },
]

export default function CastPage() {
  const [subjectId, setSubjectId] = useState<string | null>(null)
  const [selected, setSelected] = useState<Character>(CAST[0])
  const [moment, setMoment] = useState<Moment>('hello')
  const [filter, setFilter] = useState<CastGroup>('teacher')
  // Bumped when a choice is saved, so the 'teaches your calls' state re-reads storage.
  const [saved, setSaved] = useState(0)
  const [mounted, setMounted] = useState(false)
  const voice = useCharacterVoice()

  useEffect(() => {
    // The subject comes from the URL and the current choice from storage,
    // both only readable in the browser.
    const s = new URLSearchParams(window.location.search).get('subject')
    const subject = s && getSubject(s) ? s : null
    /* eslint-disable react-hooks/set-state-in-effect */
    setMounted(true)
    setSubjectId(subject)
    if (subject) {
      setSelected(teacherFor(subject))
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  const subjectName = subjectId ? getSubject(subjectId)?.name : undefined
  // Which subject choosing this character would set: the one we came from,
  // or the teacher's own subject.
  const target = selected.group === 'teacher' ? (subjectId ?? selected.subject ?? null) : null
  const targetName = target ? getSubject(target)?.name : undefined
  // Storage is only read after mount, so the server and first client render agree.
  const isChosen = mounted && saved >= 0 && target ? teacherFor(target).id === selected.id : false

  function pick(c: Character) {
    setSelected(c)
    setMoment('hello')
    voice.say(c, c.lines.hello)
  }

  function play(m: Moment) {
    setMoment(m)
    voice.say(selected, selected.lines[m])
  }

  function choose() {
    if (!target) return
    chooseTeacher(target, selected.id)
    setSaved((n) => n + 1)
  }

  const line = selected.lines[moment].split(' ')
  const list = CAST.filter((c) => c.group === filter)

  return (
    <main className="cs">
      <div className="cs-in">
        <div className="lz-bar">
          <Link href={subjectId ? `/call/${subjectId}` : '/settings'} className="pk-back press" aria-label="Back">
            <Ink name="back" />
          </Link>
        </div>
        <h1 className="lz-h">
          Pick your <em>teacher.</em>
        </h1>
        {subjectName && <p className="lz-sub">Who teaches {subjectName}?</p>}
        <div className="cs-tabs" role="group" aria-label="Show">
          {FILTERS.map((f) => (
            <button key={f.id} type="button" onClick={() => setFilter(f.id)} aria-pressed={filter === f.id}>
              {f.label}
            </button>
          ))}
        </div>

        <ul className="cs-faces">
          {list.map((c) => (
            <li key={c.id}>
              <button type="button" onClick={() => pick(c)} aria-pressed={selected.id === c.id} aria-label={c.name} className="press">
                <Portrait character={c} className="cs-face" />
              </button>
            </li>
          ))}
        </ul>

        <section aria-label={`${selected.name}, ${selected.role}`}>
          <p className="cs-bubble" aria-live="polite">
            {line.map((w, i) => (
              <span key={i} className={!voice.talking || i < voice.shown ? 'cs-on' : undefined}>
                {w}{' '}
              </span>
            ))}
          </p>
          <div className="cs-spot">
            <Portrait character={selected} talking={voice.talking} className="cs-stage" />
          </div>
          <div className="cs-name">
            <h2>{selected.name}</h2>
            <p>
              {selected.role} · {selected.traits.join(', ').toLowerCase()}
            </p>
          </div>

          <div className="cs-moments" role="group" aria-label="Hear them">
            {MOMENTS.map((m) => (
              <button key={m.id} type="button" onClick={() => play(m.id)} aria-pressed={moment === m.id} className="press">
                {m.label}
              </button>
            ))}
          </div>

          {target && targetName && (
            <>
              {isChosen ? (
                <p className="cs-go cs-done">
                  <Check className="h-4 w-4" />
                  Your {targetName} teacher
                </p>
              ) : (
                <button type="button" onClick={choose} className="cs-go press">
                  Choose {selected.name}
                </button>
              )}
              {subjectId && isChosen && (
                <Link href={`/call/${subjectId}`} className="cs-go press">
                  <Phone className="h-4 w-4" />
                  Back to the call
                </Link>
              )}
            </>
          )}
        </section>

        <p className="cs-note">Every character is a voice of EWIN, an AI tutor, and will say so if you ask.</p>
      </div>
    </main>
  )
}
