'use client'

import Link from 'next/link'
import { FormEvent, useCallback, useEffect, useMemo, useState } from 'react'
import { FlipCard } from '@/components/FlipCard'
import { CardsScene } from '@/components/CardsScene'
import '@/components/pick.css'
import '@/components/cards.css'
import { Trash2 } from '@/components/icons'
import { SUBJECTS, getSubject } from '@/app/lib/subjects'
import {
  addCard,
  deleteCard,
  dueCards,
  gradeCard,
  hydrateCardsFromCloud,
  listCards,
  restoreCard,
  subjectIdOf,
  type StudyCard,
} from '@/app/lib/cards'
import { dueLabel, previewLabel, type Grade } from '@/app/lib/cardSchedule'
import { onSync } from '@/app/lib/sync'

/**
 * Study cards: review what is due, and look after the whole deck.
 *
 * Review is a proper session. "Again" sends a card to the back of the
 * sitting instead of losing it until tomorrow, every grade can be undone,
 * each button says when the card would come back, and on a keyboard Space
 * flips and 1 to 4 grade.
 */

const GRADES: { g: Grade; label: string; key: string; tone: string }[] = [
  { g: 1, label: 'Again', key: '1', tone: '#ff9e7d' },
  { g: 3, label: 'Hard', key: '2', tone: '#ffcb45' },
  { g: 4, label: 'Good', key: '3', tone: '#8fc2ff' },
  { g: 5, label: 'Easy', key: '4', tone: '#6fd39b' },
]

const SOURCE: Record<NonNullable<StudyCard['source']>, string> = {
  tutor: 'From a lesson',
  practice: 'From practice',
  work: 'From marked work',
  manual: 'Added by you',
}

type Undo = { before: StudyCard; queue: string[]; done: number; again: number }

function deckOf(c: StudyCard) {
  return subjectIdOf(c.subject) ?? 'other'
}

export default function CardsPage() {
  const [cards, setCards] = useState<StudyCard[]>([])
  const [ready, setReady] = useState(false)
  const [tab, setTab] = useState<'review' | 'all'>('review')
  const [deck, setDeck] = useState<string | null>(null)

  // The review sitting: card ids still to go, and how it is going.
  const [queue, setQueue] = useState<string[]>([])
  const [flipped, setFlipped] = useState(false)
  const [done, setDone] = useState(0)
  const [again, setAgain] = useState(0)
  const [undo, setUndo] = useState<Undo | null>(null)
  // The clock, read when cards load rather than during render.
  const [now, setNow] = useState(0)

  const startSession = useCallback((forDeck: string | null) => {
    setQueue(dueCards().filter((c) => !forDeck || deckOf(c) === forDeck).map((c) => c.id))
    setFlipped(false)
    setDone(0)
    setAgain(0)
    setUndo(null)
  }, [])

  const reload = useCallback(() => {
    setCards(listCards())
    setNow(Date.now())
  }, [])

  useEffect(() => {
    // Cards live in browser storage, which the server render cannot see.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    reload()
    startSession(null)
    setReady(true)
    void hydrateCardsFromCloud()
      .then(reload)
      .catch(() => {})
    return onSync(reload)
  }, [reload, startSession])

  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [cards])
  const current = queue.length ? byId.get(queue[0]) : undefined
  const totalDue = useMemo(() => cards.filter((c) => c.due <= now).length, [cards, now])

  const decks = useMemo(() => {
    const map = new Map<string, { key: string; total: number; due: number }>()
    for (const c of cards) {
      const key = deckOf(c)
      const d = map.get(key) ?? { key, total: 0, due: 0 }
      d.total += 1
      if (c.due <= now) d.due += 1
      map.set(key, d)
    }
    return [...map.values()].sort((a, b) => b.due - a.due || b.total - a.total)
  }, [cards, now])

  const nextDue = useMemo(() => {
    const later = cards.filter((c) => c.due > now).sort((a, b) => a.due - b.due)[0]
    return later?.due
  }, [cards, now])

  const grade = useCallback(
    (g: Grade) => {
      if (!current || !flipped) return
      const res = gradeCard(current.id, g)
      if (!res) return
      setUndo({ before: res.before, queue, done, again })
      const rest = queue.slice(1)
      // Again: back of this sitting, not lost until tomorrow.
      setQueue(g === 1 ? [...rest, current.id] : rest)
      if (g === 1) setAgain((a) => a + 1)
      else setDone((d) => d + 1)
      setFlipped(false)
      reload()
    },
    [current, flipped, queue, done, again, reload],
  )

  const undoLast = useCallback(() => {
    if (!undo) return
    restoreCard(undo.before)
    setQueue(undo.queue)
    setDone(undo.done)
    setAgain(undo.again)
    setFlipped(true)
    setUndo(null)
    reload()
  }, [undo, reload])

  // Keyboard: Space or Enter flips, 1 to 4 grade, U undoes.
  useEffect(() => {
    if (tab !== 'review') return
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, select')) return
      if ((e.key === ' ' || e.key === 'Enter') && current && !t.closest('button')) {
        e.preventDefault()
        setFlipped((f) => !f)
      }
      const g = GRADES.find((x) => x.key === e.key)
      if (g) grade(g.g)
      if (e.key.toLowerCase() === 'u') undoLast()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [tab, current, grade, undoLast])

  function pickDeck(key: string | null) {
    setDeck(key)
    startSession(key)
  }

  const subject = current ? getSubject(deckOf(current)) : undefined

  const title: [string, string] = !ready
    ? ['Your', 'cards.']
    : !cards.length
      ? ['No cards', 'yet.']
      : tab === 'all'
        ? ['Your', 'cards.']
        : current
          ? [String(queue.length), 'to go.']
          : ['All', 'done.']

  return (
    <main className="pk min-h-dvh">
      <div className="pk-in">
        <h1 className="pt-4">
          {title[0]} <em>{title[1]}</em>
        </h1>

        <div className="cd-tabs" role="tablist" aria-label="Cards">
          {(['review', 'all'] as const).map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} onClick={() => setTab(t)}>
              {t === 'review' ? 'Review' : `All cards${ready ? ` (${cards.length})` : ''}`}
            </button>
          ))}
        </div>

        {decks.length > 1 && (
          <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Subject">
            <DeckChip label="All subjects" count={tab === 'review' ? totalDue : cards.length} active={deck === null} onClick={() => pickDeck(null)} />
            {decks.map((d) => {
              const s = getSubject(d.key)
              return (
                <DeckChip
                  key={d.key}
                  label={s?.name ?? 'Other'}
                  count={tab === 'review' ? d.due : d.total}
                  active={deck === d.key}
                  onClick={() => pickDeck(deck === d.key ? null : d.key)}
                />
              )
            })}
          </div>
        )}

        {!ready ? (
          <div className="skeleton mt-5 aspect-[4/5] max-h-[46dvh] w-full rounded-[30px]" />
        ) : tab === 'review' ? (
          <section aria-label="Review">
            {current ? (
              <>
                <FlipCard
                  key={`${current.id}-${done}-${again}`}
                  front={current.front}
                  back={current.back}
                  subject={subject?.name ?? current.subject}
                  note={current.source ? SOURCE[current.source] : undefined}
                  flipped={flipped}
                  onFlip={setFlipped}
                />

                {flipped ? (
                  <div className="cd-grades" role="group" aria-label="How well did you know it?">
                    {GRADES.map(({ g, label, tone }) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => grade(g)}
                        className="press"
                        style={{ background: tone }}
                        aria-label={`${label}, back ${previewLabel(current, g) === '10m' ? 'in 10 minutes' : `in ${previewLabel(current, g)}`}`}
                      >
                        {label}
                        <span className="tnum">{previewLabel(current, g)}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <button type="button" onClick={() => setFlipped(true)} className="pk-go press mt-6">
                    Show answer
                  </button>
                )}
              </>
            ) : (
              <>
                <CardsScene done={cards.length > 0} />
                <p className="pk-sub mt-3">
                  {!cards.length
                    ? 'Save facts from a lesson, or add your own.'
                    : nextDue
                      ? `The next card comes back ${dueLabel(nextDue, now)}.`
                      : 'Nothing else is scheduled.'}
                </p>
                <Link href="/learn/mathematics" className="pk-go press">
                  Start a lesson
                </Link>
                <button type="button" onClick={() => setTab('all')} className="pk-go pk-alt press">
                  {cards.length ? 'Browse your cards' : 'Add a card'}
                </button>
              </>
            )}
            {undo && (
              <button type="button" onClick={undoLast} className="cd-link">
                Undo last
              </button>
            )}
          </section>
        ) : (
          <AllCards cards={cards} deck={deck} now={now} onChange={reload} />
        )}
      </div>
    </main>
  )
}

function DeckChip({ label, count, active, onClick }: { label: string; count: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`press min-h-[44px] shrink-0 rounded-full border-2 border-line px-4 text-[14px] font-bold ${active ? 'bg-primary text-on-primary' : 'bg-surface text-ink'}`}
    >
      {label} <span className="tnum font-normal">{count}</span>
    </button>
  )
}

/** Every card, with search, add and delete. */
function AllCards({ cards, deck, now, onChange }: { cards: StudyCard[]; deck: string | null; now: number; onChange: () => void }) {
  const [q, setQ] = useState('')
  const [adding, setAdding] = useState(false)
  const [front, setFront] = useState('')
  const [back, setBack] = useState('')
  const [subjectId, setSubjectId] = useState(deck && deck !== 'other' ? deck : 'mathematics')
  const [confirm, setConfirm] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const list = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return cards
      .filter((c) => !deck || deckOf(c) === deck)
      .filter((c) => !needle || c.front.toLowerCase().includes(needle) || c.back.toLowerCase().includes(needle))
      .sort((a, b) => a.due - b.due)
  }, [cards, deck, q])

  function save(e: FormEvent) {
    e.preventDefault()
    if (!front.trim() || !back.trim()) return
    addCard({ front, back, subject: getSubject(subjectId)?.name, source: 'manual' })
    setFront('')
    setBack('')
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
    onChange()
  }

  return (
    <section className="cd-all" aria-label="All cards">
      <button type="button" onClick={() => setAdding((a) => !a)} aria-expanded={adding} className="pk-go press">
        {adding ? 'Close' : 'Add a card'}
      </button>

      {adding && (
        <form onSubmit={save}>
          <label className="cd-label">
            Subject
            <select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} className="cd-field">
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </label>
          <label className="cd-label">
            Question
            <textarea value={front} onChange={(e) => setFront(e.target.value)} rows={2} required maxLength={300} placeholder="What happens to a term when it crosses the equals sign?" className="cd-field resize-none" />
          </label>
          <label className="cd-label">
            Answer
            <textarea value={back} onChange={(e) => setBack(e.target.value)} rows={2} required maxLength={300} placeholder="Its sign flips: + becomes −, and − becomes +." className="cd-field resize-none" />
          </label>
          <button type="submit" className="pk-go pk-work press">Save card</button>
          {saved && <p role="status" className="mt-2 text-center text-[14px] font-bold text-correct">Saved. It&rsquo;s due for review now.</p>}
        </form>
      )}

      {cards.length > 0 && (
        <label className="mt-5 block">
          <span className="sr-only">Search cards</span>
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your cards" className="cd-field" />
        </label>
      )}

      {list.length === 0 ? (
        <p className="pk-sub mt-6 text-center">{q ? 'No cards match that search.' : cards.length ? 'No cards in this subject yet.' : 'Nothing here yet.'}</p>
      ) : (
        <ul className="cd-list">
          {list.map((c) => {
            const s = getSubject(deckOf(c))
            return (
              <li key={c.id}>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{c.front}</p>
                  <p className="mt-0.5 line-clamp-2 text-ink-muted">{c.back}</p>
                  <p className="mt-1 text-[12px] text-ink-muted">
                    {s?.name ?? c.subject ?? 'Other'} · {c.due <= now ? <span className="font-bold text-primary">due now</span> : `back ${dueLabel(c.due, now)}`}
                    {c.source ? ` · ${SOURCE[c.source]}` : ''}
                  </p>
                </div>
                {confirm === c.id ? (
                  <span className="flex shrink-0 items-start gap-1">
                    <button type="button" onClick={() => { deleteCard(c.id); setConfirm(null); onChange() }} className="press min-h-[44px] rounded-full bg-wrong px-3 text-[13px] font-bold text-on-primary">Delete</button>
                    <button type="button" onClick={() => setConfirm(null)} className="press min-h-[44px] px-2 text-[13px] font-bold">Keep</button>
                  </span>
                ) : (
                  <button type="button" onClick={() => setConfirm(c.id)} aria-label={`Delete card: ${c.front}`} className="press h-11 w-11 shrink-0">
                    <Trash2 className="mx-auto h-5 w-5" />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
